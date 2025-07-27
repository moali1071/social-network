package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"social-network/pkg/ws"
)

type FollowRequestRejectBody struct {
	UserId int `json:"userId"`
}

func FollowRequestRejectHandler(w http.ResponseWriter, r *http.Request) {
	currentUserId := r.PathValue("id")

	var body FollowRequestRejectBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("FollowRequestRejectHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `
		UPDATE follows SET status = 'Rejected'
		WHERE followerId = ? AND followingId = ? AND status = 'Pending'
	`
	err = sqlite.PrepareAndExecute(query, currentUserId, body.UserId)
	if err != nil {
		utils.LogInfo("FollowRequestRejectHandler", "Error accepting follow request: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// delete the notification for this follow request
	followsIdQuery := `SELECT id 
	FROM follows 
	WHERE followerId = ? AND followingId = ? AND status = 'Rejected'
	ORDER BY createdAt DESC`
	
	var followsId int
	err = sqlite.GetDB().QueryRow(followsIdQuery, currentUserId, body.UserId).Scan(&followsId)
	if err != nil {
		utils.LogInfo("FollowRequestRejectHandler", "Error fetching followsId: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	query = `DELETE FROM Notifications WHERE followsId = ? AND type = 'follow_pending'`
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("FollowRequestRejectHandler", "Error preparing delete notification query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(followsId)
	if err != nil {
		utils.LogInfo("FollowRequestRejectHandler", "Error deleting notification: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// send a WebSocket message to uodate requests
	err = ws.SendWSMessage("REQUEST_UPDATE", map[string]interface{}{"receiverId": body.UserId})
	if err != nil {
		utils.LogInfo("FollowRequestRejectHandler", "Error sending WebSocket message: %v", err)
		return
	}

	w.WriteHeader(http.StatusOK)
}
