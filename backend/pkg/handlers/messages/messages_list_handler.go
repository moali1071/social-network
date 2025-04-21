package messages

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func MessageListHadler(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("user")
	limit := r.URL.Query().Get("limit")
	offset := r.URL.Query().Get("offset")

	query := `SELECT message_json
	FROM (
		SELECT json_object(
			'id', c.id,
			'message', c.message,
			'isRead', c.isRead,
			'createdAt', c.createdAt,
			'user', json_object(
				'id', 
					CASE WHEN c.senderId = ? THEN u_receiver.id ELSE u_sender.id END,
				'name', 
					CASE WHEN c.senderId = ? THEN u_receiver.firstName || " " || u_receiver.lastName
					ELSE u_sender.firstName || " " || u_sender.lastName END,
				'nickname', 
					CASE WHEN c.senderId = ? THEN u_receiver.nickname ELSE u_sender.nickname END,
				'profilePicture', 
					CASE WHEN c.senderId = ? THEN u_receiver.profilePicture ELSE u_sender.profilePicture END
			)
		) AS message_json
		FROM Chats c
		JOIN Users u_sender ON c.senderId = u_sender.id
		JOIN Users u_receiver ON c.receiverId = u_receiver.id
		WHERE c.groupId IS NULL
		AND (c.senderId = ? OR c.receiverId = ?)
		ORDER BY c.createdAt DESC
		LIMIT ? OFFSET ?
	);`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("MessageListHadler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(userId, userId, userId, userId, userId, userId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("MessageListHadler", err.Error())
		return
	}
	defer rows.Close()

	var messages []json.RawMessage
	for rows.Next() {
		var msgJson string
		if err := rows.Scan(&msgJson); err != nil {
			utils.LogInfo("MessageListHadler", err.Error())
			return
		}
		messages = append(messages, json.RawMessage(msgJson))
	}

	if len(messages) == 0 {
		messages = []json.RawMessage{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"messages": messages,
	})
}
