package grouprequests

import (
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"social-network/pkg/ws"
)

func GroupRequestInviteAcceptHandler(w http.ResponseWriter, r *http.Request) {
	requestId := r.PathValue("requestId")

	groupIdQuery := `SELECT groupId, receiverId FROM GroupRequests WHERE id = ?`

	var groupId int
	var receiverId int

	err := sqlite.GetDB().QueryRow(groupIdQuery, requestId).Scan(&groupId, &receiverId)
	if err != nil {
		utils.LogInfo("GroupRequestInviteAcceptHandler", "Error fetching groupId for request %s: %v", requestId, err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	query := `UPDATE GroupRequests SET status = 'Accepted' WHERE id = ? AND status = 'Pending'`
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestInviteAcceptHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	// ? execute the query to update the request status
	_, err = stmt.Exec(requestId)
	if err != nil {
		utils.LogInfo("GroupRequestInviteAcceptHandler", "Error updating invite status: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// add user to group members
	addMemberQuery := `INSERT INTO GroupMembers (userId, groupId) VALUES (?, ?)`
	stmt, err = sqlite.GetDB().Prepare(addMemberQuery)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestInviteAcceptHandler", "Error preparing add member query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(receiverId, groupId)
	if err != nil {
		utils.LogInfo("GroupRequestInviteAcceptHandler", "Error adding user %d to group %d: %v", receiverId, groupId, err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// delete notification related to this invite
	query = `DELETE FROM Notifications WHERE groupRequestId = ? AND type = 'group_invite_pending'`
	stmt, err = sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupRequestInviteAcceptHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(requestId)
	if err != nil {
		utils.LogInfo("GroupRequestInviteAcceptHandler", "Error updating notifications table: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	err = ws.SendWSMessage("REQUEST_UPDATE", map[string]interface{}{"receiverId": receiverId})
	if err != nil {
		utils.LogInfo("GroupRequestInviteAcceptHandler", "Error sending WebSocket message: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
