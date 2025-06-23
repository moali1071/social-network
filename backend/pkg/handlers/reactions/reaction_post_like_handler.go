package reactions

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/handlers/notifications"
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
	defer r.Body.Close()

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
	likesExistsQuery:= `SELECT EXISTS (SELECT 1 FROM Reactions WHERE authorId = ? AND postId = ? AND reaction = ?)`
	var exists bool
	err = sqlite.GetDB().QueryRow(likesExistsQuery, body.UserId, postId, "Like").Scan(&exists)
	if err != nil {
		utils.LogInfo("ReactionPostLikeHandler", "Error checking like: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if exists {
		// If yes, remove the like
		likeQuery := `DELETE FROM Reactions WHERE postId = ? AND authorId = ? AND reaction = ?`
		err = sqlite.PrepareAndExecute(likeQuery, postId, body.UserId, "Like")
		if err != nil {
			utils.LogInfo("ReactionPostLikeHandler", "Error removing like: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
	} else {
		// Insert the like
		insertLikeQuery := `INSERT INTO Reactions (postId, authorId, reaction) VALUES (?, ?, ?)`
		stmt, err := sqlite.GetDB().Prepare(insertLikeQuery)
		if err != nil {
			utils.LogInfo("ReactionPostLikeHandler", "Prepare error: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		defer stmt.Close()
		
		result, err := stmt.Exec(postId, body.UserId, "Like")
		if err != nil {
			utils.LogInfo("ReactionPostLikeHandler", "Exec error: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		
		insertedID, err := result.LastInsertId()
		if err != nil {
			utils.LogInfo("ReactionPostLikeHandler", "LastInsertId error: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		// Create a notification for the like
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

		notifications.NotificationCreateHandler(notifications.NotificationBody{
			ReceiverId:     postAuthorId,
			Type:           "reaction",
			ReactionId: 	int(insertedID),
			IsRead:         false,
		})
	}

	w.WriteHeader(http.StatusOK)
}
