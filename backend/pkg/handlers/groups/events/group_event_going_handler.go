package groupevents

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type EventGoingBody struct {
	UserId int `json:"userId"`
}

func GroupEventGoingHandler(w http.ResponseWriter, r *http.Request) {
	eventId := r.PathValue("eventId")

	var body EventGoingBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("GroupEventGoingHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	queryDelete := `DELETE FROM GroupEventUsers WHERE userId = ? AND groupEventId = ?;`
	_, err = sqlite.GetDB().Exec(queryDelete, body.UserId, eventId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventGoingHandler", "Error Deleting previous query: %v", err)
		return
	}

	queryInsert := `INSERT INTO GroupEventUsers (userId, groupEventId, status) VALUES (?, ?, 'Going');`
	_, err = sqlite.GetDB().Exec(queryInsert, body.UserId, eventId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventGoingHandler", "Error inserting query: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "User marked as Going.",
	})
}
