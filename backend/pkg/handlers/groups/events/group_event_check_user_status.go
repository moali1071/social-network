package groupevents

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupEventCheckUserStatusHandler(w http.ResponseWriter, r *http.Request) {
	eventId := r.PathValue("eventId")
	userId := r.URL.Query().Get("userId")

	if userId == "" {
		http.Error(w, "Bad Request: userId is required", http.StatusBadRequest)
		return
	}

	query := `SELECT status FROM GroupEventUsers WHERE userId = ? AND groupEventId = ?;`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventCheckUserStatusHandler", "Error preparing query: %v", err)
		return
	}

	defer stmt.Close()

	var status string
	err = stmt.QueryRow(userId, eventId).Scan(&status)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventCheckUserStatusHandler", "Error executing query: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"status": status,
	})

}
