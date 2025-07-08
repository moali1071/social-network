package groups

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func GroupsPostsHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")
	authorId := r.URL.Query().Get("authorId")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	// Parse limit
	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("GroupsPostsHandler", err.Error())
		limit = 10 // Default limit
	}

	// Parse offset
	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogFatal("GroupsPostsHandler", err.Error())
		offset = 0 // Default offset
	}

	query := `SELECT 
	json_object(
		'id', p.id,
		'content', p.content,
		'createdAt', p.createdAt,
		'attachments', p.attachments,
		'likeCount', (
			SELECT COUNT(*)
			FROM Reactions r
			WHERE r.postId = p.id
			AND r.reaction = 'Like'
		),
		'commentCount', (
			SELECT COUNT(*)
			FROM Comments c
			WHERE c.postId = p.id
		),
		'isLiked', EXISTS (
			SELECT 1
			FROM Reactions r
			WHERE r.postId = p.id
			AND r.reaction = 'Like'
			AND r.authorId = ?
		),
		'author', JSON_OBJECT(
            'id', u.id,
            'name', u.firstName || ' '|| u.lastName,
            'nickname', u.nickname,
            'profilePicture', u.profilePicture
        )
	) AS post
		FROM Posts p
		LEFT JOIN Users u ON u.id = p.authorId
		WHERE p.groupId = ?
		ORDER BY p.createdAt DESC
		LIMIT ? OFFSET ?;
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsPostsHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(authorId, groupId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogFatal("GroupsPostsQuery", err.Error())
		return
	}
	defer rows.Close()

	// Collect posts JSON
	var posts []json.RawMessage
	for rows.Next() {
		var postJson string
		err := rows.Scan(&postJson) // Map JSON result into string
		if err != nil {
			utils.LogFatal("RowsScanError", err.Error())
			http.Error(w, "Failed to fetch posts", http.StatusInternalServerError)
			return
		}
		posts = append(posts, json.RawMessage(postJson))
	}

	if posts == nil {
		posts = []json.RawMessage{}
	}

	// Respond with JSON array
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"posts": posts,
	})
}
