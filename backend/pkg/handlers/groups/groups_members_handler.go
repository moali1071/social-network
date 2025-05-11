package groups

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func GroupsMembersHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("GroupsMembersHandler", err.Error())
		limit = 10
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("GroupsMembersHandler", err.Error())
		offset = 0
	}

	query := `SELECT json_object(
        'id', u.id,
		'name', u.firstName || ' ' || u.lastName,
		'nickname', u.nickname,
		'profilePicture', COALESCE(u.profilePicture, '')
	) AS members
	FROM GroupMembers gm
	JOIN Users u ON gm.userId = u.id
	JOIN Groups g ON gm.groupId = g.id
	WHERE g.id = ?
	ORDER BY gm.joinedAt DESC
	LIMIT ? OFFSET ?;
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsMembersHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(groupId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogFatal("GroupsMembersQuery", err.Error())
		return
	}
	defer rows.Close()

	var groupMembers []json.RawMessage
	for rows.Next() {
		var groupMemberJson string
		err := rows.Scan(&groupMemberJson)
		if err != nil {
			utils.LogFatal("RowsScanError", err.Error())
			http.Error(w, "Failed to fetch group members", http.StatusInternalServerError)
			return
		}
		groupMembers = append(groupMembers, json.RawMessage(groupMemberJson))
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"groupMembers": groupMembers,
	})
}
