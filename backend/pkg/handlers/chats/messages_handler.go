package chats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func MessagesHandler(w http.ResponseWriter, r *http.Request) {
	params := r.URL.Query()
	userId := params.Get("user")
	chatId := params.Get("chat")
	limit := params.Get("limit")
	offset := params.Get("offset")

	query := `SELECT json_group_array(
	json_object(
		'id', id,
		'senderId', senderId,
		'receiverId', receiverId,
		'groupId', groupId,
		'message', message,
		'attachments', attachments,
		'isRead', isRead,
		'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', createdAt, 'utc'),
		'updatedAt', strftime('%Y-%m-%dT%H:%M:%SZ', updatedAt, 'utc'),
		'sender', json_object(
		'id', senderId,
		'name', SFN || ' ' || SLN,
		'nickname', SNN,
		'profilePicture', SPP
		),
		'receiver', json_object(
		'id', receiverId,
		'name', RFN || ' ' || RLN,
		'nickname', RNN,
		'profilePicture', RPP
		)
	)
	) AS messages
	FROM (
	SELECT c.*,
	u.id AS SID, u.firstName AS SFN, u.lastName AS SLN, u.nickname AS SNN, u.profilePicture AS SPP, 
	u2.id AS RID, u2.firstName AS RFN, u2.lastName AS RLN, u2.nickname AS RNN, u2.profilePicture AS RPP
	FROM Chats c
	LEFT JOIN Users u ON u.id = c.senderId
	LEFT JOIN Users u2 ON u2.id = c.receiverId
	WHERE (c.senderId = ? AND c.receiverId = ?)
		OR (c.senderId = ? AND c.receiverId = ?)
	ORDER BY c.updatedAt DESC
	LIMIT ? OFFSET ?
	);`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("MessagesHandler", err.Error())
		return
	}

	var messagesJson string
	err = stmt.QueryRow(userId, chatId, chatId, userId, limit, offset).Scan(&messagesJson)
	if err != nil || messagesJson == "" {
		messagesJson = "[]" // Ensure empty array when no data
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"messages": json.RawMessage(messagesJson),
	})
}
