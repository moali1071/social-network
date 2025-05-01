package posts

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func PostsCountHandler(w http.ResponseWriter, r *http.Request) {
	userIdStr := r.URL.Query().Get("userId")

	userId, err := strconv.Atoi(userIdStr)
	if err != nil {
		utils.LogInfo("PostsCountHandler", err.Error())
		http.Error(w, "Invalid userId", http.StatusBadRequest)
		return
	}

	query := `SELECT COUNT(*) AS postCount
	FROM Posts p
	LEFT JOIN Users u ON p.authorId = u.id
	LEFT JOIN PostPrivacy pp ON p.id = pp.postId
	WHERE p.groupId IS NULL
    AND p.privacy = 'Public' OR pp.userId = ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostsCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var postsCount int
	err = stmt.QueryRow(userId).Scan(&postsCount)

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("PostsCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"postsCount":postsCount})
}
