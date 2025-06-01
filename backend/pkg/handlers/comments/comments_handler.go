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
	userId := r.URL.Query().Get("userId")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("CommentsHandler", err.Error())
		limit = 10 // default limit
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("CommentsHandler", err.Error())
		offset = 0 // default offset
	}

	query := `SELECT COALESCE(json_group_array(json(comment)), '[]') AS comments 
	FROM (
			SELECT json_object(
					'id', c.id,
					'content', c.content,
					'attachments', c.attachments,
					'postId', c.postId,
					'author', json_object(
							'id', u.id,
							'name', u.firstName || ' ' || u.lastName,
							'nickname', u.nickname,
							'profilePicture', u.profilePicture
					),
					'likesCount', COALESCE(COUNT(r.id), 0),
					'isLiked', CASE WHEN r.authorId IS NOT NULL AND r.authorId = ? THEN 1 ELSE 0 END,
					'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', c.createdAt),
					'updatedAt', strftime('%Y-%m-%dT%H:%M:%SZ', c.updatedAt)
			) AS comment
			FROM comments c
			JOIN users u ON c.authorId = u.id
			LEFT JOIN Reactions r ON c.id = r.commentId AND r.reaction = 'Like'
			WHERE c.postId = ?
			GROUP BY c.id
			ORDER BY c.createdAt ASC
			LIMIT ? OFFSET ?
	);`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentsHandler", err.Error())
		return
	}

	var commentsJson string
	err = stmt.QueryRow(userId, postId, limit, offset).Scan(&commentsJson)
	if err != nil || commentsJson == "" {
		commentsJson = "[]" // Ensure empty array when no data
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"comments": json.RawMessage(commentsJson),
	})
}
