package grouprequests

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupRequestInvitesHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")

	query := `SELECT json_object(
      'id', gr.id,
    	'groupId', gr.groupId,
			'senderId', gr.senderId,
			'receiverId', gr.receiverId,
			'sender', json_object(
				'id', u.id,
				'firstName', u.firstName,
				'lastName', u.lastName,
				'nickname', u.nickname,
				'name', u.firstName || ' ' || u.lastName,
				'profilePicture', u.profilePicture
			),
			'receiver', json_object(
				'id', u2.id,
				'firstName', u2.firstName,
				'lastName', u2.lastName,
				'nickname', u2.nickname,
				'name', u2.firstName || ' ' || u2.lastName,
				'profilePicture', u2.profilePicture
			),
    	'status', gr.status,
    	'createdAt', gr.createdAt
	) AS invite
	FROM GroupRequests gr
	JOIN Users u ON gr.senderId = u.id
	JOIN Users u2 ON gr.receiverId = u2.id
	JOIN Groups g ON gr.groupId = g.id
	WHERE gr.groupId = ? 
	AND gr.type = 'Invite'
	AND gr.status = 'Pending'
	ORDER BY gr.createdAt DESC
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestInviteHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(groupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestsHandler", err.Error())
		return
	}
	defer rows.Close()

	var invites []json.RawMessage
	for rows.Next() {
		var inviteJson string
		err := rows.Scan(&inviteJson)
		if err != nil {
			utils.LogInfo("GroupRequestInviteHandler", "RowsScanError: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		invites = append(invites, json.RawMessage(inviteJson))
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"invites": invites,
	})
}
