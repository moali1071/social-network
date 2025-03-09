package posts

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
)

type PostWithAuthor struct {
	Types.Post
	Author Types.User `json:"author"`
}

func PostHandler(w http.ResponseWriter, r *http.Request) {
	postId := r.PathValue("id")

	query := `SELECT json_object(
		'id', p.id,
		'title', p.title,
		'content', p.content,
		'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', p.createdAt),
		'updatedAt', strftime('%Y-%m-%dT%H:%M:%SZ', p.updatedAt),
		'author', json_object(
				'id', u.id,
				'firstName', u.firstName,
				'lastName', u.lastName,
				'name', CONCAT(u.firstName, ' ', u.lastName),
				'nickname', u.nickname,
				'profilePicture', u.profilePicture
		),
		'attachments', p.attachments
	) AS post
	FROM Posts p
	LEFT JOIN Users u ON p.authorId = u.id
	WHERE p.id = ?;
	`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostHandler", err.Error())
		return
	}
	defer stmt.Close()

	var postWithAuthor PostWithAuthor

	rows, err := stmt.Query(postId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostHandler", err.Error())
		return
	}
	defer rows.Close()

	for rows.Next() {
		var postJson string
		err = rows.Scan(&postJson)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("PostHandler", err.Error())
			return
		}

		err := json.Unmarshal([]byte(postJson), &postWithAuthor)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("PostHandler", err.Error())
			return
		}
	}

	if postWithAuthor.ID == 0 {
		http.Error(w, "Post not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]PostWithAuthor{"post": postWithAuthor})
}
