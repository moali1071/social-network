package invitations

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func RequestsHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("RequestsHandler", err.Error())
		limit = 10
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("RequestsHandler", err.Error())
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
	) AS request
	FROM GroupRequests gr
	JOIN Users u ON gr.senderId = u.id
	JOIN Groups g ON gr.groupId = g.id
	WHERE gr.groupId = ? 
	AND gr.status = 'Pending'
	ORDER BY gr.createdAt DESC
	LIMIT ? OFFSET ?;
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("RequestsHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(groupId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogFatal("RequestsQuery", err.Error())
		return
	}
	defer rows.Close()

	var requests []json.RawMessage
	for rows.Next() {
		var requestJson string
		err := rows.Scan(&requestJson)
		if err != nil {
			utils.LogFatal("RowsScanError", err.Error())
			http.Error(w, "Failed to fetch requests", http.StatusInternalServerError)
			return
		}
		requests = append(requests, json.RawMessage(requestJson))
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"requests": requests,
	})
}
