package groups

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupsAllHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("user")
	limit := r.URL.Query().Get("limit")
	offset := r.URL.Query().Get("offset")
	
	query := `SELECT json_object(
	'id', g.id,
	'title', g.title,
	'description', g.description,
	'authorId', g.authorId,
	'authorName', u.firstName || ' ' || u.lastName,
	'memberCount', COUNT(gm.userId),
	'isMember', CASE 
        WHEN g.authorId = ? THEN 1 
        WHEN EXISTS (SELECT 1 FROM GroupMembers WHERE groupId = g.id AND userId = ?) THEN 1 
        ELSE 0 
    END
	) AS groups
	FROM Groups g
	LEFT JOIN Users u ON u.id = g.authorId
	LEFT JOIN GroupMembers gm ON gm.groupId = g.id
	GROUP BY g.id, g.title, g.description, g.authorId, u.firstName, u.lastName
	LIMIT ? OFFSET ?`
	
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsAllHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(userId, userId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsAllHandler", err.Error())
		return
	}
	defer rows.Close()

	var groups []json.RawMessage
	for rows.Next() {
		var group string
		if err := rows.Scan(&group); err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("GroupsAllHandler", err.Error())
			return
		}
		groups = append(groups, json.RawMessage(group))
	}

	if len(groups) == 0 {
		groups = []json.RawMessage{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"groups": groups,
	})
}
