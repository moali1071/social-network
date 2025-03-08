package posts

import (
	"encoding/json"
	"log"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type PostCreateBody struct {
	UserId      string `json:"userId"`
	Title       string `json:"title"`
	Content     string `json:"content"`
	Privacy     string `json:"privacy"`
	Attachments string `json:"attachments,omitempty"`
	GroupId     string `json:"groupId,omitempty"`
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
		log.Println("Error preparing query:", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.UserId, body.Title, body.Content, body.Privacy, body.Attachments, body.GroupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		log.Println("Error executing query:", err)
		return
	}

	postId, err := result.LastInsertId()
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		log.Println("Error getting last insert id:", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"postId": postId,
	})
}
