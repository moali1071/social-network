package notifications

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func NotificationsUnreadHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("userId")

	query := `SELECT EXISTS(
    SELECT 1
    FROM Notifications
    WHERE receiverId = ? AND isRead = 0
	)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("NotificationsHandler", err.Error())
		return
	}

	var newNotifs int
	err = stmt.QueryRow(userId).Scan(&newNotifs)
	if err != nil  {
		newNotifs = 0 
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{
		"newNotifs": newNotifs,
	})
}
