package reactions

import (
	"database/sql"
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

	// ? dislike feature is not implemented yet
	// Check if the user has already disliked the post
	// If yes, remove the dislike
	// dislikeQuery := `DELETE FROM Reactions WHERE postId = ? AND authorId = ? AND reaction = ?`
	// err = sqlite.PrepareAndExecute(dislikeQuery, postId, body.UserId, "Dislike")
	// if err != nil {
	// 	utils.LogInfo("ReactionPostLikeHandler", "Error removing dislike: %v", err)
	// 	http.Error(w, "Internal Server Error", http.StatusInternalServerError)
	// 	return
	// }

	// Check if the user has already liked the post
	likedIdQuery:= `SELECT id FROM Reactions WHERE authorId = ? AND postId = ? AND reaction = ?`
	var reactionId int
	err = sqlite.GetDB().QueryRow(likedIdQuery, body.UserId, postId, "Like").Scan(&reactionId)
	if err == sql.ErrNoRows {
		// If doesn't exist, insert the like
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

		if postAuthorId != body.UserId {
			notifications.NotificationCreateHandler(notifications.NotificationBody{
				ReceiverId:     postAuthorId,
				Type:           "reaction",
				ReactionId: 	int(insertedID),
				IsRead:         false,
				
			})
		}
	} else {
		// If exists, remove the like
		likeQuery := `DELETE FROM Reactions WHERE postId = ? AND authorId = ? AND reaction = ?`
		err = sqlite.PrepareAndExecute(likeQuery, postId, body.UserId, "Like")
		if err != nil {
			utils.LogInfo("ReactionPostLikeHandler", "Error removing like: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		// Delete the notification for the like
		deleteNotificationQuery := `DELETE FROM Notifications WHERE type = 'reaction' AND reactionId = ?`
		_, err = sqlite.GetDB().Exec(deleteNotificationQuery, reactionId)
		if err != nil {
			utils.LogInfo("ReactionPostLikeHandler", "Error deleting notification: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
	}

	w.WriteHeader(http.StatusOK)
}
