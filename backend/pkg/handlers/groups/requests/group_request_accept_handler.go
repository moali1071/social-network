package grouprequests

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"social-network/pkg/ws"
)

type GroupRequestAcceptBody struct {
	UserId int `json:"userId"`
}

func GroupRequestAcceptHandler(w http.ResponseWriter, r *http.Request) {
	requestId := r.PathValue("requestId")

	var body GroupRequestAcceptBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("GroupRequestAcceptHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	groupIdQuery := `SELECT groupId, senderId FROM GroupRequests WHERE id = ?`

	var groupId int
	var senderId int

	err = sqlite.GetDB().QueryRow(groupIdQuery, requestId).Scan(&groupId, &senderId)
	if err != nil {
		utils.LogInfo("GroupRequestAcceptHandler", "Error fetching groupId for request %s: %v", requestId, err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	authorIdQuery := `SELECT authorId FROM Groups WHERE id = ?`
	var authorId int
	err = sqlite.GetDB().QueryRow(authorIdQuery, groupId).Scan(&authorId)
	if err != nil {
		utils.LogInfo("GroupRequestAcceptHandler", "Error fetching authorId for group %d: %v", groupId, err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if body.UserId != authorId {
		utils.LogInfo("GroupRequestAcceptHandler", "User %d is not the author of group %d", body.UserId, groupId)
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	query := `UPDATE GroupRequests SET status = 'Accepted' WHERE id = ? AND status = 'Pending'`
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestAcceptHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(requestId)
	if err != nil {
		utils.LogInfo("GroupRequestAcceptHandler", "Error executing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// add user to group members
	addMemberQuery := `INSERT INTO GroupMembers (userId, groupId) VALUES (?, ?)`
	stmt, err = sqlite.GetDB().Prepare(addMemberQuery)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestAcceptHandler", "Error preparing add member query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(senderId, groupId)
	if err != nil {
		utils.LogInfo("GroupRequestAcceptHandler", "Error adding user %d to group %d: %v", body.UserId, groupId, err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// uodate notification related to this invite
	query = `UPDATE Notifications SET type = 'group_request_accepted', receiverId = ?, updatedAt = CURRENT_TIMESTAMP
	WHERE groupRequestId = ? AND type = 'group_request_pending'`
	stmt, err = sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestAcceptHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(senderId, requestId)
	if err != nil {
		utils.LogInfo("GroupRequestAcceptHandler", "Error updating notifications table: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// send WebSocket messages to update the request and notification
	err = ws.SendWSMessage("REQUEST_UPDATE", map[string]interface{}{"receiverId": authorId})
	if err != nil {
		utils.LogInfo("GroupRequestAcceptHandler", "Error sending WebSocket message: %v", err)
		return
	}

	err = ws.SendWSMessage("NOTIFICATION_UPDATE", map[string]interface{}{"receiverId": senderId})
	if err != nil {
		utils.LogInfo("GroupRequestAcceptHandler", "Error sending WebSocket message: %v", err)
		return
	}

	w.WriteHeader(http.StatusOK)
}
