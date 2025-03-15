package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
	"strconv"
)

type UserFollowers struct {
	Followers []Types.User `json:"followers"`
}

func FollowersHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("id")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")
	search := r.URL.Query().Get("search")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("FollowersHandler", err.Error())
		limit = 10 // default limit
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("FollowersHandler", err.Error())
		offset = 0 // default offset
	}

	query := `SELECT json_group_array(json(follower)) AS followers 
    FROM (
        SELECT json_object(
            'id', u1.id,
            'firstName', u1.firstName,
            'lastName', u1.lastName,
            'name', u1.firstName || ' ' || u1.lastName,
            'profilePicture', u1.profilePicture
        ) AS follower
        FROM follows f1
        LEFT JOIN users u1 ON f1.followerId = u1.id
        WHERE f1.followingId = ? AND f1.status = 'Accepted'`

	if search != "" {
		query += ` AND (u1.firstName || ' ' || u1.lastName LIKE '%' || ? || '%')`
	}

	query += ` ORDER BY u1.firstName, u1.lastName
        LIMIT ? OFFSET ?
    );`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowersHandler", err.Error())
		return
	}
	defer stmt.Close()

	var followersJson string
	if search != "" {
		err = stmt.QueryRow(userId, search, limit, offset).Scan(&followersJson)
	} else {
		err = stmt.QueryRow(userId, limit, offset).Scan(&followersJson)
	}

	if err != nil || followersJson == "" {
		followersJson = "[]" // Ensure empty array when no data
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"followers": json.RawMessage(followersJson),
	})
}
