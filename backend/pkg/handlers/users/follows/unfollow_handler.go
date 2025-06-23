package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type UnfollowBody struct {
	UserId int `json:"userId"`
}

func UnfollowHandler(w http.ResponseWriter, r *http.Request) {
	currentUserId := r.PathValue("id")

	var body UnfollowBody

	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("UnfollowHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	// get followsId to delete the notification
	followsIdQuery := `SELECT id FROM follows WHERE followerId = ? AND followingId = ?`
	stmt, err := sqlite.GetDB().Prepare(followsIdQuery)
	if err != nil {
		utils.LogInfo("UnfollowHandler", "Error preparing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer stmt.Close()

	var followsId int
	err = stmt.QueryRow(currentUserId, body.UserId).Scan(&followsId)
	if err != nil {
		utils.LogInfo("UnfollowHandler", "Error finding follow relationship: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	
	// delete the relationship from the follows table
	query := `
		DELETE FROM follows
		WHERE followerId = ? AND followingId = ?
	`
	err = sqlite.PrepareAndExecute(query, currentUserId, body.UserId)
	if err != nil {
		utils.LogInfo("UnfollowHandler", "Error unfollowing user: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// delete the follow notification
	notificationQuery := `DELETE FROM Notifications WHERE followsId = ?`
	err = sqlite.PrepareAndExecute(notificationQuery, followsId)
	if err != nil {
		utils.LogInfo("UnfollowHandler", "Error deleting notification: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
