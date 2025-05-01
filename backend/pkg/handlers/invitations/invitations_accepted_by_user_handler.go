package invitations

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type InvitationAcceptedUserCreateBody struct {
	ReceiverId int `json:"receiverId"`
	GroupId    int `json:"groupId"`
}

func InvitationAcceptedByUserHandler(w http.ResponseWriter, r *http.Request) {
	var body InvitationAcceptedUserCreateBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("InvitationAcceptedByUserHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	checkOwnerQuery := `
    SELECT gr.senderId, g.authorId 
    FROM GroupRequests gr
    JOIN Groups g ON g.id = gr.groupId
    WHERE gr.receiverId = ? AND gr.groupId = ? AND gr.type = 'Invite' AND gr.status = 'Pending'
    `

	var senderId, authorId int
	err = sqlite.GetDB().QueryRow(checkOwnerQuery, body.ReceiverId, body.GroupId).Scan(&senderId, &authorId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationAcceptedByUserHandler", "Error checking group ownership: %v", err)
		return
	}

	var updateQuery string
	var statusAccepted bool

	if senderId == authorId {
		updateQuery = `
        UPDATE GroupRequests
        SET status = 'Accepted'
        WHERE receiverId = ? AND groupId = ? 
        AND type = 'Invite' 
        AND status = 'Pending';
        `
		statusAccepted = true
	} else {
		updateQuery = `
        UPDATE GroupRequests
        SET type = 'Request'
        WHERE receiverId = ? AND groupId = ? 
        AND type = 'Invite' 
        AND status = 'Pending';
        `
	}

	stmt, err := sqlite.GetDB().Prepare(updateQuery)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationAcceptedByUserHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.ReceiverId, body.GroupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationAcceptedByUserHandler", "Error executing query: %v", err)
		return
	}

	rowsAffected, err := result.RowsAffected()
	if rowsAffected == 0 {
		http.Error(w, "Internal Server Error, no matching pending invitation found", http.StatusInternalServerError)
		utils.LogInfo("InvitationAcceptedByUserHandler", "No rows affected", nil)
		return
	}

	if statusAccepted {
		addMemberQuery := `
        INSERT INTO GroupMembers (userId, groupId)
        VALUES (?, ?)
        `
		_, err := sqlite.GetDB().Exec(addMemberQuery, body.ReceiverId, body.GroupId)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("InvitationAcceptedByUserHandler", "Error adding user to GroupMembers: %v", err)
			return
		}

	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"rowsAffected": rowsAffected,
	})
}
