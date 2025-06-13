package notifications

import (
	"encoding/json"
	"fmt"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type NotificationBody struct {
	ReceiverId int `json:"receiverId"`
	Type string `json:"type"`
	ChatId int `json:"chatId"`
	FollowsId int `json:"followsId"`
	PostId int `json:"postId"`
	CommentId int `json:"commentId"`
	GroupEventId int `json:"groupEventId"`
	GroupEventUserId int `json:"groupEventUserId"`
	ReactionId int `json:"reactionId"`
	IsRead bool `json:"isRead"`
}

func NotificationCreateHandler(w http.ResponseWriter, r *http.Request) {
	var body NotificationBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("NotificationCreateHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	var query string
	switch body.Type {
	case "chat":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, chatId) VALUES (?, ?, ?, %d)`, body.ChatId)
	case "follows":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, followsId) VALUES (?, ?, ?, %d)`, body.FollowsId)
	case "comment":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, commentId) VALUES (?, ?, ?, %d)`, body.CommentId)
	case "groupEvent":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, groupEventId) VALUES (?, ?, ?, %d)`, body.GroupEventId)
	case "reaction":
		query = fmt.Sprintf(`INSERT INTO Notifications (receiverId, type, isRead, reactionId) VALUES (?, ?, ?, %d)`, body.ReactionId)
	}

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("NotificationCreateHandler", "Error preparing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	_, err = stmt.Exec(body.ReceiverId, body.Type, body.IsRead)
	if err != nil {
		utils.LogInfo("NotificationCreateHandler", "Error executing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
