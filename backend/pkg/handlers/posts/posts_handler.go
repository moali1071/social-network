package posts

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func PostsHandler(w http.ResponseWriter, r *http.Request) {
	userIdStr := r.URL.Query().Get("userId")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	userId, err := strconv.Atoi(userIdStr)
	if err != nil {
		utils.LogInfo("PostsHandler", err.Error())
		http.Error(w, "Invalid userId", http.StatusBadRequest)
		return
	}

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

	query := `SELECT
    JSON_OBJECT(
        'id', p.id,
        'content', p.content,
        'createdAt', p.createdAt,
        'attachments', p.attachments,
        'isLiked', EXISTS (
            SELECT 1
            FROM Reactions r
            WHERE r.postId = p.id
            AND r.authorId = ?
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
        'author', JSON_OBJECT(
            'id', u.id,
            'name', u.firstName || ' '|| u.lastName,
            'nickname', u.nickname,
            'profilePicture', u.profilePicture
        )
    ) AS posts
    FROM Posts p
    LEFT JOIN Users u ON p.authorId = u.id
    LEFT JOIN PostPrivacy pp ON p.id = pp.postId
    WHERE p.privacy = 'Public' OR pp.userId = ?
    GROUP BY p.id
    ORDER BY p.createdAt DESC
    LIMIT ? OFFSET ?;`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostsHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(userId, userId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostsHandler", err.Error())
		return
	}
	defer rows.Close()

	var posts []json.RawMessage
	for rows.Next() {
		var postJson string
		if err := rows.Scan(&postJson); err != nil {
			utils.LogInfo("PostsHandler", err.Error())
			return
		}
		posts = append(posts, json.RawMessage(postJson))
	}

	if len(posts) == 0 {
		posts = []json.RawMessage{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"posts": posts,
	})
}
