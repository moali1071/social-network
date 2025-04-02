package posts

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func PostByIdHandler(w http.ResponseWriter, r *http.Request) {
	postId := r.PathValue("id")
	userId := r.URL.Query().Get("user")

	query := `SELECT json_object(
		'id', p.id,
		'content', p.content,
		'createdAt', p.createdAt,
		'updatedAt', p.updatedAt,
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
		'author', json_object(
			'id', u.id,
			'name', u.firstName || ' ' || u.lastName,
			'nickname', u.nickname,
			'profilePicture', u.profilePicture
		)
	) AS post
	FROM Posts p
	LEFT JOIN Users u on u.id = p.authorId
	WHERE p.id = ?;`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostHandler", err.Error())
		return
	}
	defer stmt.Close()

	var postJson string
	err = stmt.QueryRow(userId, postId).Scan(&postJson)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostHandler", err.Error())
		return
	}

	// var postWithAuthor PostWithAuthor
	// err = json.Unmarshal([]byte(postJson), &postWithAuthor)
	// if err != nil {
	// 	http.Error(w, "Internal Server Error", http.StatusInternalServerError)
	// 	utils.LogInfo("PostHandler", err.Error())
	// 	return
	// }
	
	// if postWithAuthor.ID == 0 {
	// 	http.Error(w, "Post not found", http.StatusNotFound)
	// 	return
	// }

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]json.RawMessage{"post": json.RawMessage(postJson)})
}

/*
		'comments',
		COALESCE (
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
					)
				)
				FROM (
					SELECT * FROM Comments 
					WHERE postId = p.id
					ORDER BY updatedAt DESC
					LIMIT ? OFFSET ?
				) AS c
			), 
			'[]'
		), 
*/