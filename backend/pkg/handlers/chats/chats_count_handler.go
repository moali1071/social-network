package chats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func ChatsCountHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("user")

	query := `WITH ranked_messages AS (
		SELECT 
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
		WHERE c.groupId IS NULL
		AND (c.senderId = ? OR c.receiverId = ?)
	)
	SELECT COUNT(*) AS count
	FROM ranked_messages
	WHERE rn = 1;`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("ChatCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var chatsCount int
	err = stmt.QueryRow(userId, userId, userId, userId).Scan(&chatsCount)

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("ChatCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"chatsCount":chatsCount})

}
