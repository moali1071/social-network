package ws

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	chat_utils "social-network/pkg/utils/chats"
	"sync"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin:     func(r *http.Request) bool { return true },
}

type Message struct {
	Type string         `json:"type"`
	Data map[string]any `json:"data"`
}

var (
	onlineUsersMap = make(map[int]*websocket.Conn)
	msgChan        = make(chan Message) // this is not being used anywhere btw..
	mu             sync.Mutex
)

func SessionHandler(sessionId string) (int, error) {
	sessionsQuery := "SELECT userId FROM sessions WHERE id = ?"

	sessionStmt, sessionErr := sqlite.GetDB().Prepare(sessionsQuery)
	if sessionErr != nil {
		return 0, sessionErr
	}

	var userId int

	sessionRowErr := sessionStmt.QueryRow(sessionId).Scan(&userId)

	if sessionRowErr != nil {
		return 0, sessionRowErr
	}

	return userId, nil
}

func WsHandler(w http.ResponseWriter, r *http.Request) {
	sessionId := r.URL.Query().Get("sessionId")

	if sessionId == "" {
		utils.LogInfo("WS", "Session ID is empty")
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	userId, err := SessionHandler(sessionId)
	if err != nil {
		utils.LogInfo("WS", "Failed to authenticate session: %v", err)
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		utils.LogInfo("WS", "Failed to upgrade connection: %v", err)
		return
	}
	defer func() {
		UpdateUserStatus(userId, false)
		conn.Close()
		mu.Lock()
		delete(onlineUsersMap, userId)
		utils.LogInfo("WS", "Client disconnected. Updated map: %v", onlineUsersMap)
		mu.Unlock()
	}()

	utils.LogInfo("WS", "Client successfully connected.")

	mu.Lock()
	onlineUsersMap[userId] = conn
	utils.LogInfo("WS", "Client connected. Updated map: %v", onlineUsersMap)
	mu.Unlock()

	Reader(conn)
}

func Reader(conn *websocket.Conn) {
	for {
		_, p, err := conn.ReadMessage()
		if err != nil {
			utils.LogInfo("WS", "Read error: %v", err)
			return
		}

		var msg Message
		err = json.Unmarshal(p, &msg)
		if err != nil {
			utils.LogInfo("WS", "Error unmarshalling JSON: %v", err)
			return
		}

		switch msg.Type {
		case "USER_STATUS":
			UpdateUserStatus(int(msg.Data["userId"].(float64)), msg.Data["online"].(bool))
			utils.LogInfo("WS", "Received user status: %v", msg)
		case "CHAT_MESSAGE_READ":
			chat_utils.MarkChatMessageRead(msg.Data)
			utils.LogInfo("WS", "Received chat message read: %v", msg)
			err := SendWSMessage(msg.Type, msg.Data)
			if err != nil {
				utils.LogInfo("WS", "Error sending message: %v", err)
			}
		case "CHAT_MESSAGE":
			chat_utils.StoreChatMessage(msg.Data)
			err := SendWSMessage(msg.Type, msg.Data)
			if err != nil {
				utils.LogInfo("WS", "Error sending message: %v", err)
			}
		case "GROUP_CHAT":
			groupId := int(msg.Data["groupId"].(float64))
			chat_utils.StoreChatMessage(msg.Data)
			groupMembersIds, err := chat_utils.GetGroupMembers(groupId)
			if err != nil {
				utils.LogInfo("WS", "Error getting group members: %v", err)
				return
			}
			err = SendWSMessageToGroup(msg.Type, msg.Data, groupMembersIds)
			if err != nil {
				utils.LogInfo("WS", "Error sending group message: %v", err)
			}

		default:
			utils.LogInfo("WS", "Unknown message type: %v", msg)
		}
	}

}

func UpdateUserStatus(userId int, online bool) {
	data := make(map[string]interface{})
	data["userId"] = userId
	data["online"] = online
	if err := SendWSMessageToAll("USER_STATUS", data); err != nil {
		utils.LogInfo("WS", "Error sending message: %v", err)
	}
}

func SendWSMessage(msgType string, msgData map[string]any) error {
	message := Message{
		Type: msgType,
		Data: msgData,
	}

	var receiverId int
	switch msgData["receiverId"].(type) {
	case int:
		receiverId = msgData["receiverId"].(int)
	default:
		// Convert float64 to int
		receiverId = int(msgData["receiverId"].(float64))
	}

	receiverConn := onlineUsersMap[receiverId]
	if receiverConn == nil {
		return nil
	}

	msg, err := json.Marshal(message)
	if err != nil {
		return err
	}

	return receiverConn.WriteMessage(websocket.TextMessage, msg)
}

func SendWSMessageToAll(msgType string, msgData map[string]any) error {
	message := Message{
		Type: msgType,
		Data: msgData,
	}

	msg, err := json.Marshal(message)
	if err != nil {
		return err
	}

	mu.Lock()
	for _, conn := range onlineUsersMap {
		if err := conn.WriteMessage(websocket.TextMessage, msg); err != nil {
			utils.LogInfo("WS", "Error sending message: %v", err)
		}
	}
	mu.Unlock()
	return nil
}

func SendWSMessageToGroup(msgType string, msgData map[string]any, userIds []int) error {
	message := Message{
		Type: msgType,
		Data: msgData,
	}

	msg, err := json.Marshal(message)
	if err != nil {
		return err
	}

	mu.Lock()
	defer mu.Unlock()

	for _, userId := range userIds {
		if conn, ok := onlineUsersMap[userId]; ok {
			if err := conn.WriteMessage(websocket.TextMessage, msg); err != nil {
				utils.LogInfo("WS", "Error sending group message to user %d: %v", userId, err)
			}
		}
	}

	return nil
}
