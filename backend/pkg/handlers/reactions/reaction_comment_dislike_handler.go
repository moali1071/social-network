package reactions

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type ReactionCommentDislikeBody struct {
	UserId int `json:"userId"`
}

func ReactionCommentDislikeHandler(w http.ResponseWriter, r *http.Request) {
	commentId := r.PathValue("id")

	var body ReactionCommentDislikeBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("ReactionCommentDislikeHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	// Check if the user has already liked the comment
	// If yes, remove the like

	likeQuery := `DELETE FROM Reactions WHERE commentId = ? AND authorId = ? AND reaction = ?`
	err = sqlite.PrepareAndExecute(likeQuery, commentId, body.UserId, "Like")
	if err != nil {
		utils.LogInfo("ReactionCommentDislikeHandler", "Error removing like: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// Check if the user has already disliked the comment
	// If yes, remove the dislike

	dislikeQuery := `DELETE FROM Reactions WHERE commentId = ? AND authorId = ? AND reaction = ?`
	err = sqlite.PrepareAndExecute(dislikeQuery, commentId, body.UserId, "Dislike")
	if err != nil {
		utils.LogInfo("ReactionCommentDislikeHandler", "Error removing dislike: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// Insert the dislike
	insertDislikeQuery := `INSERT INTO Reactions (commentId, authorId, reaction) VALUES (?, ?, ?)`
	err = sqlite.PrepareAndExecute(insertDislikeQuery, commentId, body.UserId, "Dislike")
	if err != nil {
		utils.LogInfo("ReactionCommentDislikeHandler", "Error inserting dislike: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
