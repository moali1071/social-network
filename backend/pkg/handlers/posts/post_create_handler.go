package posts

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type PostCreateBody struct {
	UserId            int    `json:"userId"`
	Title             string `json:"title"`
	Content           string `json:"content"`
	Privacy           string `json:"privacy"`
	SelectedFollowers []int  `json:"selectedFollowers,omitempty"`
	Attachments       string `json:"attachments,omitempty"`
	GroupId           int    `json:"groupId,omitempty"`
}

func PostCreateHandler(w http.ResponseWriter, r *http.Request) {
	var body PostCreateBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("PostCreateHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `INSERT INTO posts (authorId, title, content, privacy, attachments, groupId) VALUES (?, ?, ?, ?, ?, ?)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostCreateHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.UserId, body.Title, body.Content, body.Privacy, body.Attachments, body.GroupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostCreateHandler", "Error executing query: %v", err)
		return
	}

	postId, err := result.LastInsertId()
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostCreateHandler", "Error getting last insert id: %v", err)
		return
	}

	if body.Privacy == "Private" {
		query = `INSERT INTO PostPrivacy (postId, userId) VALUES (?, ?)`
		stmt, err = sqlite.GetDB().Prepare(query)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("PostCreateHandler", "Error preparing query: %v", err)
			return
		}
		defer stmt.Close()

		for _, followerId := range body.SelectedFollowers {
			_, err = stmt.Exec(postId, followerId)
			if err != nil {
				http.Error(w, "Internal Server Error", http.StatusInternalServerError)
				utils.LogInfo("PostCreateHandler", "Error executing query: %v", err)
				return
			}
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"postId": postId,
	})
}
