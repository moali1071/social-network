package chats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func GroupchatsMessagesHandler(w http.ResponseWriter, r *http.Request) {
	params := r.URL.Query()
	groupId := r.PathValue("groupId")

	limit, err := strconv.Atoi(params.Get("limit"))
	if err != nil || limit <= 0 {
		limit = 20
	}

	offset, err := strconv.Atoi(params.Get("offset"))
	if err != nil || offset < 0 {
		offset = 0
	}

	query := `SELECT json_group_array(
	json_object(
		'id', Chats.id,
		'senderId', Chats.senderId,
		'groupId', Chats.groupId,
		'message', Chats.message,
		'attachments', Chats.attachments,
		'isRead', Chats.isRead,
		'createdAt', Chats.createdAt,
		'updatedAt', Chats.updatedAt,
		'sender', json_object(
			'id', Users.id,
			'name', Users.firstName || ' ' || Users.lastName,
			'nickname', Users.nickname,
			'profilePicture', COALESCE(Users.profilePicture, '')
		)
	)
	) AS messages
	FROM (
	SELECT *
	FROM Chats
	WHERE Chats.groupId = ?
	ORDER BY Chats.updatedAt DESC
	LIMIT ? OFFSET ?
	) AS Chats
	LEFT JOIN Users ON Users.id = Chats.senderId;`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupchatsMessagesHandler", err.Error())
		return
	}

	var messagesJson string
	err = stmt.QueryRow(groupId, limit, offset).Scan(&messagesJson)
	if err != nil || messagesJson == "" {
		messagesJson = "[]" // Ensure empty array when no data
	}

	var messages json.RawMessage
	if err := json.Unmarshal([]byte(messagesJson), &messages); err != nil {
		http.Error(w, "Invalid JSON data", http.StatusInternalServerError)
		utils.LogInfo("GroupchatsMessagesHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"messages": messages,
	})
}
