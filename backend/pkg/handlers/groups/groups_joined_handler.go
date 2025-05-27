package groups

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupsJoinedHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("user")
	limit := r.URL.Query().Get("limit")
	offset := r.URL.Query().Get("offset")
	
	query := `SELECT json_group_array(
		json_object(
		'id', id,
		'title', title,
		'description', description,
		'authorId', authorId,
		'authorName', firstName || ' ' || lastName,
		'memberCount',( SELECT COUNT(*) 
			FROM GroupMembers WHERE groupId = id),
		'isMember', 1
		)
	) AS groupsJoined
	FROM (
	SELECT g.*, u.firstName, u.lastName FROM Groups g
	LEFT JOIN Users u ON u.id = g.authorId
	LEFT JOIN GroupMembers gm ON gm.groupId = g.id
	WHERE g.authorId = ? OR gm.userId = ?
	GROUP By g.id
	LIMIT ? OFFSET ?
	)`
	
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsJoinedHandler", err.Error())
		return
	}
	defer stmt.Close()

	var groupsJson string
	err = stmt.QueryRow(userId, userId, limit, offset).Scan(&groupsJson)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsJoinedHandler", err.Error())
		return
	}

	if groupsJson == "" {
		groupsJson = "[]"
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"groups": json.RawMessage(groupsJson),
	})
}
