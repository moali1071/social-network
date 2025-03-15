package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type FollowersCount struct {
	FollowersCount int `json:"followersCount"`
}

func FollowersCountHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("id")
	search := r.URL.Query().Get("search")

	query := `SELECT COUNT(DISTINCT u1.id) as followersCount
    FROM users u
    LEFT JOIN follows f1 ON u.id = f1.followingId
    LEFT JOIN users u1 ON f1.followerId = u1.id AND f1.status = 'Accepted'
    WHERE u.id = ?`

	if search != "" {
		query += ` AND (u1.firstName || ' ' || u1.lastName LIKE '%' || ? || '%')`
	}

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowersCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var followersCount int
	if search != "" {
		err = stmt.QueryRow(userId, search).Scan(&followersCount)
	} else {
		err = stmt.QueryRow(userId).Scan(&followersCount)
	}

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowersCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"followersCount": followersCount})
}
