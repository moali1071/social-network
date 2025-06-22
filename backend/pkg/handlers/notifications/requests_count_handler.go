package notifications

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func RequestsCountHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("userId")

	query := `SELECT COUNT(*) AS count FROM notifications
	WHERE receiverId = ? AND type IN ('follow_pending', 'group_request_pending', 'group_invite_pending')`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("RequestsCountHandler", "Error preparing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer stmt.Close()

	var count int
	err = stmt.QueryRow(userId).Scan(&count)
	if err != nil {
		utils.LogInfo("NotificationsCountHandler", "Error executing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	response := map[string]int{"count": count}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}
