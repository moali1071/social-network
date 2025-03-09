package reactions

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
	"strconv"
)

type ReactionPostLikeWithAuthor struct {
	Types.Reaction
	Author Types.User `json:"author"`
}

func ReactionPostLikesHandler(w http.ResponseWriter, r *http.Request) {
	postId := r.PathValue("id")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("ReactionPostLikesHandler", err.Error())
		limit = 10 // default limit
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("ReactionPostLikesHandler", err.Error())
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
						WHERE postId = ? AND reaction = 'Like'
						LIMIT ? OFFSET ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("ReactionPostLikesHandler", "Error preparing statement: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	rows, err := stmt.Query(postId, limit, offset)
	if err != nil {
		utils.LogInfo("ReactionPostLikesHandler", "Error executing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	var postLikes []ReactionPostLikeWithAuthor

	for rows.Next() {
		var postLikesJSON string

		err = rows.Scan(&postLikesJSON)
		if err != nil {
			utils.LogInfo("ReactionPostLikesHandler", "Error scanning rows: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		var result []ReactionPostLikeWithAuthor
		err = json.Unmarshal([]byte(postLikesJSON), &result)
		if err != nil {
			utils.LogInfo("ReactionPostLikesHandler", "Error unmarshaling post like: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		postLikes = append(postLikes, result...)
	}

	if rows.Err() != nil {
		utils.LogInfo("ReactionPostLikesHandler", "Error iterating rows: %v", rows.Err())
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string][]ReactionPostLikeWithAuthor{"postLikes": postLikes})
}
