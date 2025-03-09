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

	query := `SELECT json_object(
								'followers', json_group_array(
										json_object(
												'id', u1.id,
												'firstName', u1.firstName,
												'lastName', u1.lastName,
												'name', CONCAT(u1.firstName, ' ', u1.lastName),
												'profilePicture', u1.profilePicture
										)
								)
						) as user_followers
						FROM users u
						LEFT JOIN follows f1 ON u.id = f1.followingId
						LEFT JOIN users u1 ON f1.followerId = u1.id AND f1.status = 'Accepted'
						WHERE u.id = ?
						GROUP BY u.id
						LIMIT ? OFFSET ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowersHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(userId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowersHandler", err.Error())
		return
	}
	defer rows.Close()

	var userFollowersJson string

	for rows.Next() {
		err = rows.Scan(&userFollowersJson)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("FollowersHandler", err.Error())
			return
		}
	}

	var userFollowers UserFollowers

	err = json.Unmarshal([]byte(userFollowersJson), &userFollowers)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("FollowersHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string][]Types.User{
		"followers": userFollowers.Followers,
	})
}
