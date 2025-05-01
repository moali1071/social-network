package invitations

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type InvitationRejectedUserCreateBody struct {
	ReceiverId int `json:"receiverId"`
	GroupId    int `json:"groupId"`
}

func InvitationRejectedByUserHandler(w http.ResponseWriter, r *http.Request) {
	var body InvitationRejectedUserCreateBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("InvitationRejectedByUserHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `
    UPDATE GroupRequests
    SET status = 'Rejected'
    WHERE receiverId = ? AND groupId = ? 
    AND type = 'Invite' 
    AND status = 'Pending';
    `

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationRejectedByUserHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.ReceiverId, body.GroupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationRejectedByUserHandler", "Error executing query: %v", err)
		return
	}

	rowsAffected, err := result.RowsAffected()
	if rowsAffected == 0 {
		http.Error(w, "Internal Server Error, no matching pending invitation found", http.StatusInternalServerError)
		utils.LogInfo("InvitationRejectedByUserHandler", "No rows affected", nil)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"rowsAffected": rowsAffected,
	})
}
