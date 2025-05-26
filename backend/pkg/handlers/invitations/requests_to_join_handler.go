package invitations

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type RequestCreateBody struct {
	UserId     int `json:"userId"`
	ReceiverId int `json:"receiverId"`
	GroupId    int `json:"groupId"`
}

func RequestsToJoinHandler(w http.ResponseWriter, r *http.Request) {
	var body RequestCreateBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("RequestToJoinHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	var exists bool
	checkQuery := `SELECT EXISTS(
		SELECT 1 FROM GroupRequests 
		WHERE senderId = ? AND groupId = ? AND status = 'Pending'
	)`

	err = sqlite.GetDB().QueryRow(checkQuery, body.UserId, body.GroupId).Scan(&exists)
	if err != nil {
		utils.LogInfo("RequestToJoinHandler", "Error checking existing request: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if exists {
		utils.LogInfo("RequestToJoinHandler", "Duplicate request found for user %d, group %d", body.UserId, body.GroupId)
		http.Error(w, "Request already pending", http.StatusConflict)
		return
	}

	var exists bool
	checkQuery := `SELECT EXISTS(
		SELECT 1 FROM GroupRequests 
		WHERE senderId = ? AND groupId = ? AND status = 'Pending'
	)`

	err = sqlite.GetDB().QueryRow(checkQuery, body.UserId, body.GroupId).Scan(&exists)
	if err != nil {
		utils.LogInfo("RequestToJoinHandler", "Error checking existing request: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if exists {
		utils.LogInfo("RequestToJoinHandler", "Duplicate request found for user %d, group %d", body.UserId, body.GroupId)
		http.Error(w, "Request already pending", http.StatusConflict)
		return
	}

	var exists bool
	checkQuery := `SELECT EXISTS(
		SELECT 1 FROM GroupRequests 
		WHERE senderId = ? AND groupId = ? AND status = 'Pending'
	)`

	err = sqlite.GetDB().QueryRow(checkQuery, body.UserId, body.GroupId).Scan(&exists)
	if err != nil {
		utils.LogInfo("RequestToJoinHandler", "Error checking existing request: %v", err)
        http.Error(w, "Internal Server Error", http.StatusInternalServerError)
        return
	}

	if exists {
        utils.LogInfo("RequestToJoinHandler", "Duplicate request found for user %d, group %d", body.UserId, body.GroupId)
        http.Error(w, "Request already pending", http.StatusConflict)
        return
    }

	query := `INSERT INTO GroupRequests (senderId, receiverId, groupId, type, status) VALUES (?, ?, ?, 'Request', 'Pending')`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("RequestToJoinHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.UserId, body.ReceiverId, body.GroupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("RequestToJoinHandler", "Error executing query: %v", err)
		return
	}

	requestId, err := result.LastInsertId()
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("RequestToJoinHandler", "Error getting last insert id: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"requestId": requestId,
	})

}
