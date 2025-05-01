package events

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type EventNotGoingBody struct {
	EventId int `json:"eventId"`
	UserId  int `json:"userId"`
}

func EventsNotGoingHandler(w http.ResponseWriter, r *http.Request) {
	var body EventNotGoingBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("EventsNotGoingHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	queryDelete := `DELETE FROM GroupEventUsers WHERE userId = ? AND groupEventId = ?;`
	_, err = sqlite.GetDB().Exec(queryDelete, body.UserId, body.EventId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("EventsNotGoingHandler", "Error Deleting previous query: %v", err)
		return
	}

	queryInsert := `INSERT INTO GroupEventUsers (userId, groupEventId, status) VALUES (?, ?, 'Not Going');`
	_, err = sqlite.GetDB().Exec(queryInsert, body.UserId, body.EventId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("EventsNotGoingHandler", "Error inserting query: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "User marked as Not Going.",
	})
}
