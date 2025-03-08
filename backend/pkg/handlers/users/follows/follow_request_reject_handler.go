package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type FollowRequestRejectBody struct {
	UserId int `json:"user_id"`
}

func FollowRequestRejectHandler(w http.ResponseWriter, r *http.Request) {
	currentUserId := r.PathValue("id")

	var body FollowRequestRejectBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("FollowRequestRejectHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `
		UPDATE follows SET status = 'Rejected'
		WHERE followerId = ? AND followingId = ?
	`
	err = sqlite.PrepareAndExecute(query, currentUserId, body.UserId)
	if err != nil {
		utils.LogInfo("FollowRequestRejectHandler", "Error accepting follow request: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
