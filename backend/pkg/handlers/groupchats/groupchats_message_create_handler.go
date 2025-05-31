package groupchats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type GroupMessageBody struct {
	SenderId   int    `json:"senderId"`
	GroupId    int    `json:"groupId"`
	Message    string `json:"message"`
	Attachments string `json:"attachments"`
}

func GroupchatsMessageCreateHandler(w http.ResponseWriter, r *http.Request) {
	var body GroupMessageBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("GroupMessageCreateHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `INSERT INTO Chats (senderId, groupId, message, attachments) VALUES (?, ?, ?, ?)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupMessageCreateHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(body.SenderId, body.GroupId, body.Message, body.Attachments)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupMessageCreateHandler", "Error executing query: %v", err)
		return
	}

	w.WriteHeader(http.StatusOK)
}