package notifications

import (
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func NotificationsReadHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("userId")

	query := `UPDATE Notifications SET isRead = 1 WHERE receiverId = ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("NotificationsHandler", err.Error())
		return
	}

	_, err = stmt.Exec(userId)
	if err != nil {
		utils.LogInfo("GroupRequestAcceptHandler", "Error updating notifications table: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
