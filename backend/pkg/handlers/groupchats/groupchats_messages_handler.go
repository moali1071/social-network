package groupchats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupchatsMessagesHandler(w http.ResponseWriter, r *http.Request) {
	params := r.URL.Query()
	groupId := r.PathValue("groupId")
	limit := params.Get("limit")
	offset := params.Get("offset")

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
	FROM Chats
	LEFT JOIN Users ON Users.id = Chats.senderId
	WHERE Chats.groupId = ?
	ORDER BY Chats.updatedAt DESC
	LIMIT ? OFFSET ?;`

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

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"messages": json.RawMessage(messagesJson),
	})
}