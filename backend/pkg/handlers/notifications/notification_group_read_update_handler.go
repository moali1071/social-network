package notifications

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func NotificationsGroupReadUpdateHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")
	userId := r.PathValue("userId")

	query := `
	SELECT c.message, cr.userId IS NOT NULL AS is_read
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

	var result struct {
		Message string `json:"message"`
		IsRead  bool   `json:"isRead"`
	}

	err = stmt.QueryRow(userId, groupId).Scan(&result.Message, &result.IsRead)
	if err != nil {
		http.Error(w, "No message found", http.StatusNotFound)
		utils.LogInfo("NotificationsGroupReadUpdateHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(result)
}
