package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/handlers/notifications"
	"social-network/pkg/utils"
)

type FollowRequestBody struct {
	UserId int `json:"userId"`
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
	notificationsType := "follow_accepted"

	if isPublic == "false" {
		status = "Pending"
		notificationsType = "follow_pending"

	}

	stmt, err = sqlite.GetDB().Prepare(followQuery)
	if err != nil {
		utils.LogInfo("FollowRequestHandler", "Error preparing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer stmt.Close()
	
	result, err := stmt.Exec(currentUserId, body.UserId, status)
	if err != nil {
		utils.LogInfo("FollowRequestHandler", "Error executing follow query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	
	w.WriteHeader(http.StatusOK)

	// create a notification
	insertedID, err := result.LastInsertId()
	if err != nil {
		utils.LogInfo("FollowRequestHandler", "Error getting last insert ID: %v", err)
		return
	}

	notifications.NotificationCreateHandler(notifications.NotificationBody{
		ReceiverId: body.UserId,
		Type:       notificationsType,
		FollowsId:  int(insertedID),
		IsRead:     false,
	})
}
