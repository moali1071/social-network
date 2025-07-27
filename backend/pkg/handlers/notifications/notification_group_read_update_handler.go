package notifications

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func NotificationsGroupReadUpdateHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")
	userId := r.PathValue("userId")

	userIdInt, err := strconv.Atoi(userId)
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	query := `
	SELECT c.message, c.senderId, cr.userId IS NOT NULL AS is_read
	FROM Chats c
	LEFT JOIN ChatReads cr ON c.id = cr.chatId AND cr.userId = ?
	WHERE c.groupId = ?
	ORDER BY c.createdAt DESC
	LIMIT 1;
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("NotificationsGroupReadUpdateHandler", err.Error())
		return
	}
	defer stmt.Close()

	var message string
	var senderId int
	var isRead bool

	err = stmt.QueryRow(userIdInt, groupId).Scan(&message, &senderId, &isRead)
	if err != nil {
		if err == sql.ErrNoRows || message == "" {
			noMessage := struct {
				IsNMRead bool `json:"isRead"`
			}{
				IsNMRead: true,
			}
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(noMessage)
			return
		}
		http.Error(w, "No message found", http.StatusNotFound)
		utils.LogInfo("NotificationsGroupReadUpdateHandler", err.Error())
		return
	}

	if senderId == userIdInt {
		isRead = true
	}

	result := struct {
		IsRead bool `json:"isRead"`
	}{
		IsRead: isRead,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(result)
}
