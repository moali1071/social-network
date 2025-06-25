package grouprequests

import (
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupRequestInviteRejectHandler(w http.ResponseWriter, r *http.Request) {
	requestId := r.PathValue("requestId")

	query := `UPDATE GroupRequests SET status = 'Rejected' WHERE id = ? AND status = 'Pending'`
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestInviteRejectHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(requestId)
	if err != nil {
		utils.LogInfo("GroupRequestInviteRejectHandler", "Error executing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// delete notification related to this invite
	notificationQuery := `DELETE FROM Notifications WHERE groupRequestId = ? AND type = 'group_invite_pending'`
	notificationStmt, err := sqlite.GetDB().Prepare(notificationQuery)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestInviteRejectHandler", "Error preparing notification delete query: %v", err)
		return
	}
	defer notificationStmt.Close()

	_, err = notificationStmt.Exec(requestId)
	if err != nil {
		utils.LogInfo("GroupRequestInviteRejectHandler", "Error deleting notifications for request %s: %v", requestId, err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
