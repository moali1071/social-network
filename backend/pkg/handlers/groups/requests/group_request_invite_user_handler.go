package grouprequests

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/handlers/notifications"
	"social-network/pkg/utils"
)

type GroupRequestInviteUserBody struct {
	SenderId   int `json:"senderId"`
	ReceiverId int `json:"receiverId"`
}

func GroupRequestInviteUserHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")

	var body GroupRequestInviteUserBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("GroupRequestInviteUserHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	var exists bool
	checkQuery := `SELECT EXISTS(
		SELECT 1 FROM GroupRequests
		WHERE senderId = ? AND receiverId = ? AND groupId = ? AND status = 'Pending'
	)`
	err = sqlite.GetDB().QueryRow(checkQuery, body.SenderId, body.ReceiverId, groupId).Scan(&exists)
	if err != nil {
		utils.LogInfo("GroupRequestInviteUserHandler", "Error checking existing request: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if exists {
		utils.LogInfo("GroupRequestInviteUserHandler", "Duplicate request found for user %v, group %s", body.ReceiverId, groupId)
		http.Error(w, "Request already pending", http.StatusConflict)
		return
	}

	// check if sender is already a member of the group
	var isMember bool
	memberCheckQuery := `SELECT EXISTS(
		SELECT 1 FROM GroupMembers
		WHERE userId = ? AND groupId = ?
	)`

	err = sqlite.GetDB().QueryRow(memberCheckQuery, body.SenderId, groupId).Scan(&isMember)
	if err != nil {
		utils.LogInfo("GroupRequestInviteUserHandler", "Error checking group membership: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if !isMember {
		utils.LogInfo("GroupRequestInviteUserHandler", "Sender %v is not a member of group %v", body.SenderId, groupId)
		http.Error(w, "Sender is not a member of the group", http.StatusForbidden)
		return
	}

	query := `INSERT INTO GroupRequests (senderId, receiverId, groupId, type, status) VALUES (?, ?, ?, 'Invite', 'Pending')`
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("GroupRequestInviteUserHandler", "Error preparing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.SenderId, body.ReceiverId, groupId)
	if err != nil {
		utils.LogInfo("GroupRequestInviteUserHandler", "Error executing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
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
		ReceiverId:     body.ReceiverId,
		Type:           "group_invite_pending",
		GroupRequestId: int(requestId),
		IsRead:         false,
	})

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"requestId": requestId,
	})
}
