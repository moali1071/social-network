package chats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func MessagesUnreadHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("userId")

	query := `SELECT EXISTS(
    SELECT 1 FROM Chats
    WHERE receiverId = ? AND (groupId = 0 OR groupId IS NULL)
    AND isRead = 0
	) AS newMsgs;`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("MessagesUnreadHandler", err.Error())
		return
	}

	var newMsgs int
	err = stmt.QueryRow(userId).Scan(&newMsgs)
	if err != nil  {
		newMsgs = 0 
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{
		"newMsgs": newMsgs,
	})
}
