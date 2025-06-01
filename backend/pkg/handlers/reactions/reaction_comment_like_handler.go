package reactions

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type ReactionCommentLikeBody struct {
	UserId int `json:"userId"`
}

func ReactionCommentLikeHandler(w http.ResponseWriter, r *http.Request) {
	commentId := r.PathValue("id")

	var body ReactionCommentLikeBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("ReactionCommentLikeHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	// Check if the user has already disliked the comment
	// If yes, remove the dislike

	dislikeQuery := `DELETE FROM Reactions WHERE commentId = ? AND authorId = ? AND reaction = ?`
	err = sqlite.PrepareAndExecute(dislikeQuery, commentId, body.UserId, "Dislike")
	if err != nil {
		utils.LogInfo("ReactionCommentLikeHandler", "Error removing dislike: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// Check if the user has already liked the comment
	likesExistsQuery := `SELECT EXISTS (SELECT 1 FROM Reactions WHERE authorId = ? AND commentId = ? AND reaction = ?)`
	var exists bool
	err = sqlite.GetDB().QueryRow(likesExistsQuery, body.UserId, commentId, "Like").Scan(&exists)
	if err != nil {
		utils.LogInfo("ReactionCommentLikeHandler", "Error checking like: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if exists {
		// If yes, remove the like
		likeQuery := `DELETE FROM Reactions WHERE commentId = ? AND authorId = ? AND reaction = ?`
		err = sqlite.PrepareAndExecute(likeQuery, commentId, body.UserId, "Like")
		if err != nil {
			utils.LogInfo("ReactionCommentLikeHandler", "Error removing like: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
	} else {
		// Insert the like
		insertLikeQuery := `INSERT INTO Reactions (commentId, authorId, reaction) VALUES (?, ?, ?)`
		err = sqlite.PrepareAndExecute(insertLikeQuery, commentId, body.UserId, "Like")
		if err != nil {
			utils.LogInfo("ReactionCommentLikeHandler", "Error inserting like: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
	}

	w.WriteHeader(http.StatusOK)
}
