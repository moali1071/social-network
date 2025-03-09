package reactions

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
	"strconv"
)

type ReactionCommentLikeWithAuthor struct {
	Types.Reaction
	Author Types.User `json:"author"`
}

func ReactionCommentLikesHandler(w http.ResponseWriter, r *http.Request) {
	commentId := r.PathValue("id")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("ReactionCommentLikesHandler", err.Error())
		limit = 10 // default limit
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("ReactionCommentLikesHandler", err.Error())
		offset = 0 // default offset
	}

	query := `SELECT json_group_array(
								json_object(
									'id', r.id,
									'authorId', r.authorId,
									'author', json_object(
										'id', u.id,
										'firstName', u.firstName,
										'lastName', u.lastName,
										'name', CONCAT(u.firstName, ' ', u.lastName),
										'nickname', u.nickname,
										'profilePicture', u.profilePicture
									),
									'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', r.createdAt),
									'updatedAt', strftime('%Y-%m-%dT%H:%M:%SZ', r.updatedAt)
								)
							) AS likes
						FROM Reactions r
						LEFT JOIN Users u ON r.authorId = u.id
						WHERE commentId = ? AND reaction = 'Like'
						LIMIT ? OFFSET ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("ReactionCommentLikesHandler", "Error preparing statement: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	rows, err := stmt.Query(commentId, limit, offset)
	if err != nil {
		utils.LogInfo("ReactionCommentLikesHandler", "Error executing statement: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	var commentLikes []ReactionCommentLikeWithAuthor

	for rows.Next() {
		var commentLikesJSON string

		err = rows.Scan(&commentLikesJSON)
		if err != nil {
			utils.LogInfo("ReactionCommentLikesHandler", "Error scanning rows: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		var result []ReactionCommentLikeWithAuthor
		err = json.Unmarshal([]byte(commentLikesJSON), &result)
		if err != nil {
			utils.LogInfo("ReactionCommentLikesHandler", "Error unmarshalling JSON: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		commentLikes = append(commentLikes, result...)
	}

	if rows.Err() != nil {
		utils.LogInfo("ReactionCommentLikesHandler", "Error iterating rows: %v", rows.Err())
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string][]ReactionCommentLikeWithAuthor{"commentLikes": commentLikes})
}
