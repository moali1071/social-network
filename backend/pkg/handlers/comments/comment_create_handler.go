package comments

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type CommentBody struct {
	Content     string `json:"content"`
	UserID      string `json:"userId"`
	Attachments string `json:"attachments,omitempty"`
}

func CommentCreateHandler(w http.ResponseWriter, r *http.Request) {
	postId := r.PathValue("postId")

	var body CommentBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("CommentCreateHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `INSERT INTO comments (postId, authorId, content, attachments) VALUES (?, ?, ?, ?)`
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentCreateHandler", err.Error())
		return
	}

	_, err = stmt.Exec(postId, body.UserID, body.Content, body.Attachments)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentCreateHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
}
