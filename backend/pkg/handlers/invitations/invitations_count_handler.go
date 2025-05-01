package invitations

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func InvitationsCountHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("userId")

	query := `SELECT COUNT(*) AS invitationCount
	FROM GroupRequests
	WHERE receiverId = ? 
	AND type = 'Invite' 
	AND status = 'Pending';
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationsCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var count int
	err = stmt.QueryRow(userId).Scan(&count)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("InvitationsCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"InvitationsCount": count})
}