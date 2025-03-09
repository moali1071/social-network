package reactions

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func ReactionPostLikesCountHandler(w http.ResponseWriter, r *http.Request) {
	postId := r.PathValue("id")

	query := `SELECT COUNT(*) AS likesCount
						FROM Reactions
						WHERE postId = ? AND reaction = 'Like'`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("ReactionPostLikesCountHandler", "Error preparing statement: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	row := stmt.QueryRow(postId)

	var likesCount int

	err = row.Scan(&likesCount)
	if err != nil {
		utils.LogInfo("ReactionPostLikesCountHandler", "Error scanning row: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"postLikesCount": likesCount})
}
