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
	Following      []Types.User `json:"following"`
	FollowingCount int          `json:"followingCount"`
}

func FollowingHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("id")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("FollowingHandler", err.Error())
		limit = 10 // default limit
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("FollowingHandler", err.Error())
		offset = 0 // default offset
	}

	query := `SELECT json_object(
								'following', json_group_array(
										json_object(
												'id', u2.id,
												'firstName', u2.firstName,
												'lastName', u2.lastName,
												'name', CONCAT(u2.firstName, ' ', u2.lastName),
												'profilePicture', u2.profilePicture
										)
								),
								'followingCount', COUNT(DISTINCT u2.id)
						) as user_following
						FROM users u
						LEFT JOIN follows f2 ON u.id = f2.followerId
						LEFT JOIN users u2 ON f2.followingId = u2.id AND f2.status = 'Accepted'
						WHERE u.id = ?
						GROUP BY u.id
						LIMIT ? OFFSET ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowingHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(userId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowingHandler", err.Error())
		return
	}
	defer rows.Close()

	var userFollowingJson string

	for rows.Next() {
		err = rows.Scan(&userFollowingJson)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("FollowingHandler", err.Error())
			return
		}
	}

	var userFollowing UserFollowing

	err = json.Unmarshal([]byte(userFollowingJson), &userFollowing)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowingHandler", err.Error())
		return
	}

	if len(userFollowing.Following) == 0 {
		http.Error(w, "User not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(userFollowing)
}
