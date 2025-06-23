package comments

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/handlers/notifications"
	"social-network/pkg/utils"
)

type CommentBody struct {
	Content     string `json:"content"`
	UserID      int `json:"userId"`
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
	
	result, err := stmt.Exec(postId, body.UserID, body.Content, body.Attachments)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentCreateHandler", err.Error())
		return
	}

	w.WriteHeader(http.StatusOK)
	
	// create a notification for the post author 
	postQuery := `SELECT authorId FROM posts WHERE id = ?`
	stmt, err = sqlite.GetDB().Prepare(postQuery)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentCreateHandler", err.Error())
		return
	}

	var postAuthorId int
	err = stmt.QueryRow(postId).Scan(&postAuthorId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentCreateHandler", err.Error())
		return
	}

	insertedID, err := result.LastInsertId()
	if err != nil {
		utils.LogInfo("CommentCreateHandler", "Failed to get last insert ID: %v", err)
		return
	}

	if body.UserID == postAuthorId {
		// If the comment is made by the post author, we don't need to create a notification
		return
	}
	notifications.NotificationCreateHandler(notifications.NotificationBody{
		ReceiverId: postAuthorId,
		Type:       "comment",
		CommentId:  int(insertedID),
		IsRead:     false,
	})
}
