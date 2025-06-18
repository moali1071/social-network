package groupevents

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type EventNotGoingBody struct {
	UserId int `json:"userId"`
}

func GroupEventNotGoingHandler(w http.ResponseWriter, r *http.Request) {
	eventId := r.PathValue("eventId")

	var body EventNotGoingBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("GroupEventNotGoingHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	queryDelete := `DELETE FROM GroupEventUsers WHERE userId = ? AND groupEventId = ?;`
	_, err = sqlite.GetDB().Exec(queryDelete, body.UserId, eventId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventNotGoingHandler", "Error Deleting previous query: %v", err)
		return
	}

	queryInsert := `INSERT INTO GroupEventUsers (userId, groupEventId, status) VALUES (?, ?, 'Not Going');`
	_, err = sqlite.GetDB().Exec(queryInsert, body.UserId, eventId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventNotGoingHandler", "Error inserting query: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "User marked as Not Going.",
	})
}
