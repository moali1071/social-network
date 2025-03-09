package reactions

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type ReactionPostLikeBody struct {
	UserId int `json:"userId"`
}

func ReactionPostLikeHandler(w http.ResponseWriter, r *http.Request) {
	postId := r.PathValue("id")

	var body ReactionPostLikeBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("ReactionPostLikeHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	// Check if the user has already disliked the post
	// If yes, remove the dislike

	dislikeQuery := `DELETE FROM Reactions WHERE postId = ? AND authorId = ? AND reaction = ?`
	err = sqlite.PrepareAndExecute(dislikeQuery, postId, body.UserId, "Dislike")
	if err != nil {
		utils.LogInfo("ReactionPostLikeHandler", "Error removing dislike: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// Check if the user has already liked the post
	// If yes, remove the like

	likeQuery := `DELETE FROM Reactions WHERE postId = ? AND authorId = ? AND reaction = ?`
	err = sqlite.PrepareAndExecute(likeQuery, postId, body.UserId, "Like")
	if err != nil {
		utils.LogInfo("ReactionPostLikeHandler", "Error removing like: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	// Insert the like
	insertLikeQuery := `INSERT INTO Reactions (postId, authorId, reaction) VALUES (?, ?, ?)`
	err = sqlite.PrepareAndExecute(insertLikeQuery, postId, body.UserId, "Like")
	if err != nil {
		utils.LogInfo("ReactionPostLikeHandler", "Error inserting like: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
