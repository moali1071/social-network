package invitations

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type InvitationRejectedOwnerCreateBody struct {
	OwnerId    int `json:"ownerId"`
	ReceiverId int `json:"receiverId"`
	GroupId    int `json:"groupId"`
}

func RequestsRejectedByOwnerHandler(w http.ResponseWriter, r *http.Request) {
	var body InvitationRejectedOwnerCreateBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("RequestsRejectedByOwnerHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	checkOwnerQuery := `
	SELECT authorId FROM Groups WHERE id = ?;
	`
	var authorId int
	err = sqlite.GetDB().QueryRow(checkOwnerQuery, body.GroupId).Scan(&authorId)
	if err != nil {
		http.Error(w, "Group not found", http.StatusNotFound)
		utils.LogInfo("RequestsRejectedByOwnerHandler", "Error checking group ownership: %v", err)
		return
	}
	if body.OwnerId != authorId {
		http.Error(w, "Unauthorized: Only the group owner can reject requests", http.StatusForbidden)
		return
	}

	updateQuery := `
	UPDATE GroupRequests
	SET status = 'Rejected'
	WHERE receiverId = ? AND groupId = ? 
	AND type = 'Request' 
	AND status = 'Pending';
	`

	stmt, err := sqlite.GetDB().Prepare(updateQuery)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("RequestsRejectedByOwnerHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.ReceiverId, body.GroupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("RequestsRejectedByOwnerHandler", "Error executing query: %v", err)
		return
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil || rowsAffected == 0 {
		http.Error(w, "Internal Server , no matching pending invitation found", http.StatusInternalServerError)
		utils.LogInfo("RequestsRejectedByOwnerHandler", "Error getting last insert id: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"rowsAffected": rowsAffected,
	})
}
