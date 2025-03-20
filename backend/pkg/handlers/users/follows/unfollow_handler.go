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

	query := `
		DELETE FROM follows
		WHERE followingId = ? AND followerId = ?;
	`
	err = sqlite.PrepareAndExecute(query, currentUserId, body.UserId)
	if err != nil {
		utils.LogInfo("UnfollowHandler", "Error unfollowing user: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
