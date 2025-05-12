package chats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type MessageBody struct {
	SenderId int `json:"senderId"`
	RecevierId int `json:"receiverId"`
	Message string `json:"message"`
	Attachments string `json:"attachments"`
}

func MessageCreateHandler(w http.ResponseWriter, r *http.Request) {
	var body MessageBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("MessageCreateHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `INSERT INTO Chats (senderId, receiverId, message, attachments) VALUES (?, ?, ?, ?)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("MessageCreateHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(body.SenderId, body.RecevierId, body.Message, body.Attachments)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("MessageCreateHandler", "Error executing query: %v", err)
		return
	}

	w.WriteHeader(http.StatusOK)
}
