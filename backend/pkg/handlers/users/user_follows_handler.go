package users

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
)

type UserFollows struct {
	Followers      []Types.User `json:"followers"`
	Following      []Types.User `json:"following"`
	FollowersCount int          `json:"followersCount"`
	FollowingCount int          `json:"followingCount"`
}

func UserFollowsHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.PathValue("id")

	query := `SELECT json_object(
                            'followers', json_group_array(
                                json_object(
                                    'id', u1.id,
                                    'firstName', u1.firstName,
                                    'lastName', u1.lastName,
                                    'name', CONCAT(u1.firstName, ' ', u1.lastName),
                                    'profilePicture', u1.profilePicture
                                )
                            ),
                            'following', json_group_array(
                                json_object(
                                    'id', u2.id,
                                    'firstName', u2.firstName,
                                    'lastName', u2.lastName,
                                    'name', CONCAT(u2.firstName, ' ', u2.lastName),
                                    'profilePicture', u2.profilePicture
                                )
                            ),
                            'followersCount', COUNT(DISTINCT u1.id),
                            'followingCount', COUNT(DISTINCT u2.id)
                        ) as user_follows
                        FROM users u
                        LEFT JOIN follows f1 ON u.id = f1.followerId
                        LEFT JOIN users u1 ON f1.followingId = u1.id AND f1.status = 'Accepted'
                        LEFT JOIN follows f2 ON u.id = f2.followingId
                        LEFT JOIN users u2 ON f2.followerId = u2.id AND f2.status = 'Accepted'
                        WHERE u.id = ?
                        GROUP BY u.id`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("UserFollowsHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(userId)

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("UserFollowsHandler", err.Error())
		return
	}
	defer rows.Close()

	var userFollowsJson string

	for rows.Next() {
		err = rows.Scan(&userFollowsJson)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("UserFollowsHandler", err.Error())
			return
		}
	}

	var userFollows UserFollows

	err = json.Unmarshal([]byte(userFollowsJson), &userFollows)

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("UserFollowsHandler", err.Error())
		return
	}

	if len(userFollows.Followers) == 0 && len(userFollows.Following) == 0 {
		http.Error(w, "User not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(userFollows)
}
