package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

type FollowingCount struct {
	FollowingCount int `json:"followingCount"`
}

func FollowingsCountHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("id")
	search := r.URL.Query().Get("search")

	query := `SELECT COUNT(DISTINCT u2.id) as followingCount
    FROM users u
    LEFT JOIN follows f2 ON u.id = f2.followerId
    LEFT JOIN users u2 ON f2.followingId = u2.id AND f2.status = 'Accepted'
    WHERE u.id = ?`

	if search != "" {
		query += ` AND (u2.firstName || ' ' || u2.lastName LIKE '%' || ? || '%')`
	}

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowingCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var followingCount int
	if search != "" {
		err = stmt.QueryRow(userId, search).Scan(&followingCount)
	} else {
		err = stmt.QueryRow(userId).Scan(&followingCount)
	}

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowingCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"followingsCount": followingCount})
}
