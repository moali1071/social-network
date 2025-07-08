package grouprequests

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"social-network/pkg/ws"
)

type GroupRequestRejectBody struct {
	UserId int `json:"userId"`
}

func GroupRequestRejectHandler(w http.ResponseWriter, r *http.Request) {
	requestId := r.PathValue("requestId")
	var body GroupRequestRejectBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("GroupRequestRejectHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	groupIdQuery := `SELECT groupId, senderId FROM GroupRequests WHERE id = ?`
	var groupId int
	var senderId int

	err = sqlite.GetDB().QueryRow(groupIdQuery, requestId).Scan(&groupId, &senderId)
	if err != nil {
		utils.LogInfo("GroupRequestRejectHandler", "Error fetching groupId for request %s: %v", requestId, err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	authorIdQuery := `SELECT authorId FROM Groups WHERE id = ?`
	var authorId int
	err = sqlite.GetDB().QueryRow(authorIdQuery, groupId).Scan(&authorId)
	if err != nil {
		utils.LogInfo("GroupRequestRejectHandler", "Error fetching authorId for group %d: %v", groupId, err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if body.UserId != authorId {
		utils.LogInfo("GroupRequestRejectHandler", "User %d is not the author of group %d", body.UserId, groupId)
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	// query := `UPDATE GroupRequests SET status = 'Rejected' WHERE id = ? AND status = 'Pending'`
	query := `DELETE FROM GroupRequests WHERE id = ? AND status = 'Pending'`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestRejectHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(requestId)
	if err != nil {
		utils.LogInfo("GroupRequestRejectHandler", "Error executing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// delete notification related to this request
	query = `DELETE FROM Notifications WHERE groupRequestId = ? AND type = 'group_request_pending'`
	stmt, err = sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestRejectHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(requestId)
	if err != nil {
		utils.LogInfo("GroupRequestRejectHandler", "Error updating notifications table: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// send WebSocket message to update requests
	err = ws.SendWSMessage("REQUEST_UPDATE", map[string]interface{}{"receiverId": authorId})
	if err != nil {
		utils.LogInfo("GroupRequestRejectHandler", "Error sending WebSocket message: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
