package grouprequests

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/handlers/notifications"
	"social-network/pkg/utils"
)

type GroupRequestToJoinBody struct {
	SenderId int `json:"senderId"`
}

func GroupRequestToJoinHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")

	var body GroupRequestToJoinBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("GroupRequestToJoinHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	var exists bool
	checkQuery := `SELECT EXISTS(
		SELECT 1 FROM GroupRequests 
		WHERE senderId = ? AND groupId = ? AND status = 'Pending'
	)`

	err = sqlite.GetDB().QueryRow(checkQuery, body.SenderId, groupId).Scan(&exists)
	if err != nil {
		utils.LogInfo("GroupRequestToJoinHandler", "Error checking existing request: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if exists {
		utils.LogInfo("GroupRequestToJoinHandler", "Duplicate request found for user %d, group %s", body.SenderId, groupId)
		http.Error(w, "Request already pending", http.StatusConflict)
		return
	}

	// Get authorId for the group
	var authorId int
	authorQuery := `SELECT authorId FROM Groups WHERE id = ?`
	err = sqlite.GetDB().QueryRow(authorQuery, groupId).Scan(&authorId)
	if err != nil {
		utils.LogInfo("GroupRequestToJoinHandler", "Error fetching authorId for group %s: %v", groupId, err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	query := `INSERT INTO GroupRequests (senderId, receiverId, groupId, type, status) VALUES (?, ?, ?, 'Request', 'Pending')`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestToJoinHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.SenderId, authorId, groupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestToJoinHandler", "Error executing query: %v", err)
		return
	}

	requestId, err := result.LastInsertId()
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestToJoinHandler", "Error getting last insert id: %v", err)
		return
	}
	
	// Create a notification for the receiver
	notifications.NotificationCreateHandler(notifications.NotificationBody{
		ReceiverId:     authorId,
		Type:           "group_request_pending",
		GroupRequestId: int(requestId),
		IsRead:         false,
	})

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"requestId": requestId,
	})
}
