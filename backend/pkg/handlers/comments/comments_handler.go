package comments

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
	"strconv"
)

type CommentWithAuthor struct {
	Types.Comment
	Author Types.User `json:"author"`
}

func CommentsHandler(w http.ResponseWriter, r *http.Request) {
	postId := r.PathValue("postId")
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
												'id', c.id,
												'content', c.content,
												'attachments', c.attachments,
												'author', json_object(
													'id', u.id,
													'name', CONCAT(u.firstName, ' ', u.lastName),
													'nickname', u.nickname,
													'profilePicture', u.profilePicture
												),
												'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', c.createdAt),
												'updatedAt', strftime('%Y-%m-%dT%H:%M:%SZ', c.updatedAt)
											)
										) as comments
						FROM comments c
						JOIN users u ON c.authorId = u.id
						WHERE c.postId = ?
						LIMIT ? OFFSET ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentsHandler", err.Error())
		return
	}

	rows, err := stmt.Query(postId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentsHandler", err.Error())
		return
	}
	defer rows.Close()

	var commentsJSON string

	for rows.Next() {
		err = rows.Scan(&commentsJSON)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("CommentsHandler", err.Error())
			return
		}
	}

	var comments []CommentWithAuthor

	err = json.Unmarshal([]byte(commentsJSON), &comments)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentsHandler", err.Error())
		return
	}

	if rows.Err() != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentsHandler", rows.Err().Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string][]CommentWithAuthor{"comments": comments})
}
