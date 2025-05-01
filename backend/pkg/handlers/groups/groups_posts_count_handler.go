package groups

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GroupsPostsCountHandler(w http.ResponseWriter, r *http.Request) {
	// Extract groupId from query parameters
	groupId := r.PathValue("groupId")

	// SQL query to count posts in a specific group
	query := `SELECT COUNT(*) FROM Posts WHERE groupId = ?;`

	// Prepare the query
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsPostsCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var count int
	// Execute the query with groupId as parameter
	err = stmt.QueryRow(groupId).Scan(&count)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupsPostsCountHandler", err.Error())
		return
	}

	// Return the count as a JSON response
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"postsCount": count})
}