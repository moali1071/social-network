package follows

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
	"strconv"
)

type UserFollowing struct {
	Following []Types.User `json:"following"`
}

func FollowingsHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("id")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")
	search := r.URL.Query().Get("search")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("FollowingHandler", err.Error())
		limit = 10
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("FollowingHandler", err.Error())
		offset = 0
	}

	query := `SELECT json_group_array(json(following)) AS followings 
    FROM (
        SELECT json_object(
            'id', u2.id,
            'firstName', u2.firstName,
            'lastName', u2.lastName,
            'name', u2.firstName || ' ' || u2.lastName,
            'profilePicture', u2.profilePicture
        ) AS following
        FROM follows f2
        LEFT JOIN users u2 ON f2.followingId = u2.id
        WHERE f2.followerId = ? AND f2.status = 'Accepted'`

	if search != "" {
		query += ` AND (u2.firstName || ' ' || u2.lastName LIKE '%' || ? || '%')`
	}

	query += ` ORDER BY u2.firstName, u2.lastName
        LIMIT ? OFFSET ?
    );`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowingHandler", err.Error())
		return
	}
	defer stmt.Close()

	var followingsJson string
	if search != "" {
		err = stmt.QueryRow(userId, search, limit, offset).Scan(&followingsJson)
	} else {
		err = stmt.QueryRow(userId, limit, offset).Scan(&followingsJson)
	}

	if err != nil || followingsJson == "" {
		followingsJson = "[]" // Ensure empty array when no data
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"followings": json.RawMessage(followingsJson),
	})
}
