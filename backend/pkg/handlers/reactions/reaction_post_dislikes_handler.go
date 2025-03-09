package reactions

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
	"strconv"
)

type ReactionPostDislikeWithAuthor struct {
	Types.Reaction
	Author Types.User `json:"author"`
}

func ReactionPostDislikesHandler(w http.ResponseWriter, r *http.Request) {
	postId := r.PathValue("id")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("FollowersHandler", err.Error())
		limit = 10 // default limit
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("FollowersHandler", err.Error())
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
							) AS dislikes
						FROM Reactions r
						LEFT JOIN Users u ON r.authorId = u.id
						WHERE postId = ? AND reaction = 'Dislike'
						LIMIT ? OFFSET ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("ReactionPostDislikesHandler", "Error preparing statement: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	rows, err := stmt.Query(postId, limit, offset)
	if err != nil {
		utils.LogInfo("ReactionPostDislikesHandler", "Error executing statement: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	var postDislikes []ReactionPostDislikeWithAuthor
	for rows.Next() {
		var postDislikesJson string

		err = rows.Scan(&postDislikesJson)
		if err != nil {
			utils.LogInfo("ReactionPostDislikesHandler", "Error scanning row: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		var result []ReactionPostDislikeWithAuthor
		err = json.Unmarshal([]byte(postDislikesJson), &result)
		if err != nil {
			utils.LogInfo("ReactionPostLikesHandler", "Error unmarshaling post like: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		postDislikes = append(postDislikes, result...)
	}

	if rows.Err() != nil {
		utils.LogInfo("ReactionPostLikesHandler", "Error iterating rows: %v", rows.Err())
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string][]ReactionPostDislikeWithAuthor{"postDislikes": postDislikes})
}
