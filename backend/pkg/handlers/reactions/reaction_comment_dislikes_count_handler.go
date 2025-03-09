package reactions

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func ReactionCommentDislikesCountHandler(w http.ResponseWriter, r *http.Request) {
	commentId := r.PathValue("id")

	query := `SELECT COUNT(*) AS dislikesCount
						FROM Reactions
						WHERE commentId = ? AND reaction = 'Dislike'`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("ReactionCommentDislikesCountHandler", "Error preparing statement: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	row := stmt.QueryRow(commentId)

	var dislikesCount int
	err = row.Scan(&dislikesCount)
	if err != nil {
		utils.LogInfo("ReactionCommentDislikesCountHandler", "Error scanning row: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"commentDislikesCount": dislikesCount})
}
