package chats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func ChatsHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("user")
	limit := r.URL.Query().Get("limit")
	offset := r.URL.Query().Get("offset")

	query := `WITH ranked_messages AS (
    SELECT 
        c.*,
        u_sender.firstName AS senderFirstName,
        u_sender.lastName AS senderLastName,
        u_sender.nickname AS senderNickname,
        u_sender.profilePicture AS senderProfilePicture,
        u_receiver.firstName AS receiverFirstName,
        u_receiver.lastName AS receiverLastName,
        u_receiver.nickname AS receiverNickname,
        u_receiver.profilePicture AS receiverProfilePicture,
        CASE 
            WHEN c.senderId = ? THEN c.receiverId
            ELSE c.senderId 
        END AS otherUserId,
        ROW_NUMBER() OVER (
            PARTITION BY CASE 
                            WHEN c.senderId = ? THEN c.receiverId 
                            ELSE c.senderId 
                         END 
            ORDER BY c.createdAt DESC
        ) AS rn
    FROM Chats c
    JOIN Users u_sender ON c.senderId = u_sender.id
    JOIN Users u_receiver ON c.receiverId = u_receiver.id
    WHERE c.groupId IS NULL
      AND (c.senderId = ? OR c.receiverId = ?)
)
SELECT json_object(
    'id', id,
    'message', message,
    'senderId', senderId,
    'isRead', isRead,
    'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', createdAt, 'utc'),
    'user', json_object(
        'id', otherUserId,
        'name', 
            CASE WHEN senderId = ? THEN receiverFirstName || " " || receiverLastName
                 ELSE senderFirstName || " " || senderLastName END,
        'nickname', 
            CASE WHEN senderId = ? THEN receiverNickname ELSE senderNickname END,
        'profilePicture', 
            CASE WHEN senderId = ? THEN receiverProfilePicture ELSE senderProfilePicture END
    )
) AS message_json
FROM ranked_messages
WHERE rn = 1
ORDER BY createdAt DESC
LIMIT ? OFFSET ?;`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("MessageListHadler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(userId, userId, userId, userId, userId, userId, userId, limit, offset)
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
		"chats": messages,
	})
}
