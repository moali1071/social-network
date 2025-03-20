package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
)

func FollowIsFollowingHandler(w http.ResponseWriter, r *http.Request) {
	currentUserId := r.PathValue("id")
	userId := r.URL.Query().Get("userId")

	query := `
		SELECT COUNT(*) FROM follows
		WHERE followerId = ? AND followingId = ? AND status = 'Accepted'
	`

	var count int
	err := sqlite.GetDB().QueryRow(query, currentUserId, userId).Scan(&count)

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]bool{"isFollowing": count > 0})
}
