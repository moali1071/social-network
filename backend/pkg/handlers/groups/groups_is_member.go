package groups

import (
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"encoding/json"
)

func GroupsIsMemberHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")
	userId := r.URL.Query().Get("userId")

	query := `SELECT EXISTS(
		SELECT 1 FROM GroupMembers gm WHERE gm.groupId = ? AND gm.userId = ?
	)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsIsMemberHandler", err.Error())
		return
	}
	defer stmt.Close()

	var isMember bool
	err = stmt.QueryRow(groupId, userId).Scan(&isMember)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsIsMemberHandler", err.Error())
		return
	}
	response := map[string]bool{"isMember": isMember}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}
