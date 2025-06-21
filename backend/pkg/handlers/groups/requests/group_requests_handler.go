package grouprequests

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupRequestsHandler(w http.ResponseWriter, r *http.Request) {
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
    	'status', gr.status,
    	'createdAt', gr.createdAt
	) AS request
	FROM GroupRequests gr
	JOIN Users u ON gr.senderId = u.id
	JOIN Groups g ON gr.groupId = g.id
	WHERE gr.groupId = ? 
	AND gr.type = 'Request'
	AND gr.status = 'Pending'
	ORDER BY gr.createdAt DESC
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestsHandler", err.Error())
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

	var requests []json.RawMessage
	for rows.Next() {
		var requestJson string
		err := rows.Scan(&requestJson)
		if err != nil {
			utils.LogInfo("GroupRequestsHandler", "RowsScanError: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		requests = append(requests, json.RawMessage(requestJson))
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"requests": requests,
	})
}
