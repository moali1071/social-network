package posts

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type PostCreateBody struct {
	UserId            int    `json:"userId"`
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

	query := `INSERT INTO posts (authorId, content, privacy, attachments, groupId) VALUES (?, ?, ?, ?, ?)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostCreateHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.UserId, body.Content, body.Privacy, body.Attachments, body.GroupId)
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
		query := `INSERT INTO PostPrivacy (postId, userId) VALUES (?, ?)`
		stmt, err := sqlite.GetDB().Prepare(query)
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

	if body.Privacy == "Semi Private" {
		query := `SELECT json_group_array(json(follower)) AS followers 
    FROM (
        SELECT json_object(
            'id', u1.id,
            'firstName', u1.firstName,
            'lastName', u1.lastName,
            'name', u1.firstName || ' ' || u1.lastName,
            'profilePicture', u1.profilePicture
        ) AS follower
        FROM follows f1
        LEFT JOIN users u1 ON f1.followerId = u1.id
        WHERE f1.followingId = ? AND f1.status = 'Accepted'
		)`

		stmt, err := sqlite.GetDB().Prepare(query)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("PostCreateHandlerx", err.Error())
			return
		}
		defer stmt.Close()

		var followersJson string
		err = stmt.QueryRow(body.UserId).Scan(&followersJson)
		if err != nil || followersJson == "" {
			followersJson = "[]" // Ensure empty array when no data
		}

		var followers []map[string]interface{}
		err = json.Unmarshal([]byte(followersJson), &followers)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("PostCreateHandler", err.Error())
			return
		}

		query = `INSERT INTO PostPrivacy (postId, userId) VALUES (?, ?)`
		stmt, err = sqlite.GetDB().Prepare(query)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("PostCreateHandler", "Error preparing query: %v", err)
			return
		}
		defer stmt.Close()

		for _, follower := range followers {
			followerId := int(follower["id"].(float64))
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
