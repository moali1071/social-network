package invitations

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type InvitationCreateBody struct {
	SenderId   int `json:"senderId"`
	ReceiverId int `json:"receiverId"`
	GroupId    int `json:"groupId"`
}

func InvitationSentHandler(w http.ResponseWriter, r *http.Request) {
	var body InvitationCreateBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("InvitationSentByMemberHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `INSERT INTO GroupRequests (senderId, receiverId, groupId, type, status) VALUES (?, ?, ?, 'Invite', 'Pending')`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationSentByMemberHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.SenderId, body.ReceiverId, body.GroupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationSentByMemberHandler", "Error executing query: %v", err)
		return
	}

	requestId, err := result.LastInsertId()
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationSentByMemberHandler", "Error getting last insert id: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"requestId": requestId,
	})

}
