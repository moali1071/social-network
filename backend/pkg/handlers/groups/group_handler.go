package groups

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")

	query := `SELECT json_object(
		'id', g.id,
		'title', g.title,
		'description', g.description,
		'authorId', g.authorId,
		'author', json_object(
			'id', u.id,
			'firstName', u.firstName,
			'lastName', u.lastName,
			'nickname', u.nickname,
			'name', u.firstName || ' ' || u.lastName,
			'profilePicture', u.profilePicture
		)
	) AS "group"
	FROM Groups g
	LEFT JOIN Users u ON u.id = g.authorId
	WHERE g.id = ?`
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupHandler", err.Error())
		return
	}
	defer stmt.Close()

	var groupJson string
	err = stmt.QueryRow(groupId).Scan(&groupJson)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]json.RawMessage{"group": json.RawMessage(groupJson)})
}
