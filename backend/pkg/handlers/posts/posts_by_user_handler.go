package posts

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func PostsByUserHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("userId")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("PostsHandler", err.Error())
		limit = 10 // default limit
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("PostsHandler", err.Error())
		offset = 0 // default offset
	}

	query := `SELECT json_group_array(json(post)) AS posts 
	FROM (
			SELECT json_object(
					'id', p.id,
					'authorId', p.authorId,
					'author', json_object(
							'id', u.id,
							'nickname', u.nickname,
							'firstName', u.firstName,
							'lastName', u.lastName,
							'name', CONCAT(u.firstName, ' ', u.lastName),
							'profilePicture', u.profilePicture
					),
					'likes', COALESCE(
					(
						SELECT json_group_array(r.authorId)
						FROM Reactions r
						WHERE r.postId = p.id
					), '[]'),
					'comments', COALESCE(
					(
						SELECT json_group_array(
								json_object(
										'id', c.id,
										'postId', c.postId,
										'authorId', c.authorId,
										'content', c.content,
										'createdAt', c.createdAt,
										'updatedAt', c.updatedAt,
										'attachments', c.attachments
								))
						FROM Comments c
						WHERE c.postId = p.id
					), '[]'),
					'content', p.content,
					'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', p.createdAt),
					'updatedAt', strftime('%Y-%m-%dT%H:%M:%SZ', p.updatedAt),
					'attachments', p.attachments
			) AS post
			FROM posts p
			LEFT JOIN users u ON p.authorId = u.id
			WHERE p.authorId = ?
            AND p.groupId IS NULL
			ORDER BY p.createdAt DESC
			LIMIT ? OFFSET ?
			);`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostsByUserHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(userId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostsByUserHandler", err.Error())
		return
	}
	defer rows.Close()

	var postsJson string
	if rows.Next() {
		if err := rows.Scan(&postsJson); err != nil {
			utils.LogInfo("PostsByUserHandler", err.Error())
			return
		}
	}

	var posts []json.RawMessage
	if err := json.Unmarshal([]byte(postsJson), &posts); err != nil {
		utils.LogInfo("PostsByUserHandler", err.Error())
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if len(posts) == 0 {
		posts = []json.RawMessage{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"posts": posts,
	})
}
