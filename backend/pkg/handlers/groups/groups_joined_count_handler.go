package groups

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupsJoinedCountHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("user")

	query := `SELECT COUNT(DISTINCT g.id)
	FROM Groups g
	LEFT JOIN GroupMembers gm ON gm.groupId = g.id
	WHERE g.authorId = ? OR gm.userId = ?;`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsAllCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var count int
	err = stmt.QueryRow(userId, userId).Scan(&count)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsAllCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"groupsCount": count})
}
