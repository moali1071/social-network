package comments

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func CommentsCountHandler(w http.ResponseWriter, r *http.Request) {
	postId := r.PathValue("postId")

	query := `SELECT COUNT(*) AS commentCount
	FROM Comments c
	WHERE c.postId = ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentsCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var commentCount int
	err = stmt.QueryRow(postId).Scan(&commentCount)

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("CommentsCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"commentCount":commentCount})
}
