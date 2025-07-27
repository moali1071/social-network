package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"social-network/pkg/ws"
)

type FollowRequestAcceptBody struct {
	UserId int `json:"userId"`
}

func FollowRequestAcceptHandler(w http.ResponseWriter, r *http.Request) {
	currentUserId := r.PathValue("id")

	var body FollowRequestAcceptBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("FollowRequestAcceptHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `
		UPDATE follows SET status = 'Accepted'
		WHERE followerId = ? AND followingId = ? AND status = 'Pending'
	`
	err = sqlite.PrepareAndExecute(query, currentUserId, body.UserId)
	if err != nil {
		utils.LogInfo("FollowRequestAcceptHandler", "Error accepting follow request: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// update the notification type to "follow_accepted"
	followsIdQuery := `SELECT id 
	FROM follows 
	WHERE followerId = ? AND followingId = ? AND status = 'Accepted'
	ORDER BY createdAt DESC`
	
	var followsId int
	err = sqlite.GetDB().QueryRow(followsIdQuery, currentUserId, body.UserId).Scan(&followsId)
	if err != nil {
		utils.LogInfo("FollowRequestAcceptHandler", "Error fetching followsId: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	query = `UPDATE Notifications SET type = 'follow_accepted', updatedAt = CURRENT_TIMESTAMP WHERE followsId = ? AND type = 'follow_pending'`
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("FollowRequestAcceptHandler", "Error preparing update notification query: %v	", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(followsId)
	if err != nil {
		utils.LogInfo("FollowRequestAcceptHandler", "Error updating notification type: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// send a WebSocket message to update notifications and requests
	err = ws.SendWSMessage("NOTIFICATION_REQUEST_UPDATE", map[string]interface{}{"receiverId": body.UserId})
	if err != nil {
		utils.LogInfo("FollowRequestAcceptHandler", "Error sending WS message: %v", err)
		return
	}

	w.WriteHeader(http.StatusOK)
}
