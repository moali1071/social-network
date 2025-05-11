package groups

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupsMembersCountHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")

	query := `SELECT COUNT(*) AS membersCount
	FROM GroupMembers
	WHERE groupId = ? 
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsMembersCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var count int
	err = stmt.QueryRow(groupId).Scan(&count)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsMembersCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"GroupsMembersCount": count})
}