package notifications

import (
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func NotificationsGroupReadHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")
	userId := r.PathValue("userId")

	query := 
		`INSERT INTO ChatReads (chatId, userId)
		SELECT id, ?
		FROM Chats
		WHERE groupId = ? 
		AND senderId != ?
		AND id NOT IN (
    		SELECT chatId FROM ChatReads WHERE userId = ?
		);
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("NotificationsGroupReadHandler", "Error preparing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	_, err = stmt.Exec(userId, groupId, userId, userId)
	if err != nil {
		utils.LogInfo("NotificationsGroupReadHandler", "Error executing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}