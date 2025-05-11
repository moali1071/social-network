package chats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func MessagesCountHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("user")
	chatId := r.URL.Query().Get("chat")

	query := `SELECT COUNT(*)
	FROM Chats
	WHERE (senderId = ? AND receiverId = ?)
	OR (senderId = ? AND receiverId = ?)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("MessagesCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var msgsCount int
	err = stmt.QueryRow(userId, chatId, chatId, userId).Scan(&msgsCount)

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("MessagesCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"messagesCount":msgsCount})

}
