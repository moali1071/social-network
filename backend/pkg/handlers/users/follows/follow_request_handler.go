package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type FollowRequestBody struct {
	UserId int `json:"user_id"`
}

func FollowRequestHandler(w http.ResponseWriter, r *http.Request) {
	currentUserId := r.PathValue("id")

	var body FollowRequestBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("FollowRequestHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	// Check if the "UserId" current user is trying to follow is public

	userQuery := "SELECT isPublic FROM users WHERE id = ?"
	var isPublic string

	stmt, err := sqlite.GetDB().Prepare(userQuery)
	if err != nil {
		utils.LogInfo("FollowRequestHandler", "Error preparing user query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer stmt.Close()

	err = stmt.QueryRow(body.UserId).Scan(&isPublic)
	if err != nil {
		utils.LogInfo("FollowRequestHandler", "Error querying user: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	followQuery := "INSERT INTO follows (followerId, followingId, status) VALUES (?, ?, ?)"
	status := "Accepted"

	if isPublic == "false" {
		status = "Pending"
	}

	err = sqlite.PrepareAndExecute(followQuery, currentUserId, body.UserId, status)
	if err != nil {
		utils.LogInfo("FollowRequestHandler", "Error adding follow request: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
