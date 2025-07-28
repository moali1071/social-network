package notifications

import (
	"fmt"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"social-network/pkg/ws"
)

type NotificationBody struct {
	ReceiverId int `json:"receiverId"`
	Type string `json:"type"`
	ChatId int `json:"chatId"`
	FollowsId int `json:"followsId"`
	CommentId int `json:"commentId"`
	GroupRequestId int `json:"groupRequestId"`
	GroupEventId int `json:"groupEventId"`
	ReactionId int `json:"reactionId"`
	IsRead bool `json:"isRead"`
}

func NotificationCreateHandler(notif NotificationBody) {
	var query string
	switch notif.Type {
	case "chat":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, chatId) VALUES (?, ?, ?, %d)`, notif.ChatId)
	case "follow_accepted", "follow_pending":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, followsId) VALUES (?, ?, ?, %d)`, notif.FollowsId)
	case "comment":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, commentId) VALUES (?, ?, ?, %d)`, notif.CommentId)
	case "group_request_accepted", "group_request_pending", "group_invite_accepted", "group_invite_pending":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, groupRequestId) VALUES (?, ?, ?, %d)`, notif.GroupRequestId)
	case "reaction":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, reactionId) VALUES (?, ?, ?, %d)`, notif.ReactionId)
	case "group_event":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, groupEventId) VALUES (?, ?, ?, %d)`, notif.GroupEventId)
	}

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("NotificationCreateHandler", "Error preparing query: %v", err)
		return
	}

	_, err = stmt.Exec(notif.ReceiverId, notif.Type, notif.IsRead)
	if err != nil {
		utils.LogInfo("NotificationCreateHandler", "Error executing query: %v", err)
		return
	}

	var msgType string
	switch notif.Type {
	case "follow_pending", "group_request_pending", "group_invite_pending":
		msgType = "NEW_REQUEST"
	default:
		msgType = "NEW_NOTIFICATION"
	}
		
	err = ws.SendWSMessage(msgType, map[string]any{
		"receiverId": float64(notif.ReceiverId),
		"type": msgType,
	})
	if err != nil {
		utils.LogInfo("NotificationCreateHandler", "Error sending WebSocket message: %v", err)
		return
	}
}
