package groups

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type GroupCreateBody struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	AuthorId    int    `json:"authorId"`
}

func GroupsCreateHandler(w http.ResponseWriter, r *http.Request) {
	var body GroupCreateBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("GroupsCreateHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `INSERT INTO Groups (title, description, authorId) VALUES (?, ?, ?)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsCreateHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(body.Title, body.Description, body.AuthorId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsCreateHandler", "Error executing query: %v", err)
		return
	}

	groupId, err := result.LastInsertId()
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsCreateHandler", "Error getting last insert id: %v", err)
		return
	}

	groupMemberQuery := `INSERT INTO GroupMembers (userId, groupId) VALUES (?, ?)`

	stmt, err = sqlite.GetDB().Prepare(groupMemberQuery)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsCreateHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	_, err = stmt.Exec(body.AuthorId, groupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsCreateHandler", "Error executing query: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"groupId": groupId,
	})

}
