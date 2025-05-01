package posts

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func PostsByUserCountHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("userId")

	query := `SELECT COUNT(*) AS postCount
	FROM Posts p
	LEFT JOIN Users u ON p.authorId = u.id
	WHERE p.authorId = ?
	AND p.groupId IS NULL`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowersCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var postCount int
	err = stmt.QueryRow(userId).Scan(&postCount)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowersCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"postsCount": postCount})
}
