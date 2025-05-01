package invitations

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func InvitationsHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("userId")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("InvitationsHandler", err.Error())
		limit = 5
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("InvitationsHandler", err.Error())
		offset = 0
	}

	query := `SELECT json_object(
    	'id', gr.id,
    	'senderId', gr.senderId,
    	'senderName', u.firstName || ' ' || u.lastName,
    	'groupId', gr.groupId,
    	'groupTitle', g.title,
    	'status', gr.status,
    	'createdAt', gr.createdAt,
    	'updatedAt', gr.updatedAt
	) AS invitation
	FROM GroupRequests gr
	LEFT JOIN Users u ON gr.senderId = u.id
	JOIN Groups g ON gr.groupId = g.id
	WHERE gr.receiverId = ? 
	AND gr.type = 'Invite' 
	AND gr.status = 'Pending'
	ORDER BY gr.createdAt DESC
	LIMIT ? OFFSET ?;
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationsHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(userId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogFatal("InvitationsQuery", err.Error())
		return
	}
	defer rows.Close()

	var invitations []json.RawMessage
	for rows.Next() {
		var invitationJson string
		err := rows.Scan(&invitationJson)
		if err != nil {
			utils.LogFatal("RowsScanError", err.Error())
			http.Error(w, "Failed to fetch invitations", http.StatusInternalServerError)
			return
		}
		invitations = append(invitations, json.RawMessage(invitationJson))
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"invitations": invitations,
	})
}
