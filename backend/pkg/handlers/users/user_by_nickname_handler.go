package users

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
)

func UserByNicknameHandler(w http.ResponseWriter, r *http.Request) {
	userNickName := r.PathValue("nickname")

	query := `SELECT json_object(
							'id', u.id,		
							'createdAt', strftime('%Y-%m-%dT%H:%M:%SZ', u.createdAt),
							'updatedAt', strftime('%Y-%m-%dT%H:%M:%SZ', u.updatedAt),
							'firstName', u.firstName,
							'lastName', u.lastName,
							'name', CONCAT(u.firstName, ' ', u.lastName),
							'gender', u.gender,
							'dateOfBirth', u.dateOfBirth,
							'nickname', u.nickname,
							'email', u.email,
							'profilePicture', u.profilePicture,
							'isPublic', u.isPublic,
							'bio', u.bio
						) as user
						FROM users u
						WHERE u.nickname = ?`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("UserBasicInfoHandler", err.Error())
		return
	}
	defer stmt.Close()

	var user Types.User

	rows, err := stmt.Query(userNickName)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("UserBasicInfoHandler", err.Error())
		return
	}
	defer rows.Close()

	for rows.Next() {
		var userJson string
		err = rows.Scan(&userJson)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("UserBasicInfoHandler", err.Error())
			return
		}

		err := json.Unmarshal([]byte(userJson), &user)
		if err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("UserBasicInfoHandler", err.Error())
			return
		}
	}

	if user.ID == 0 {
		http.Error(w, "User not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]Types.User{"user": user})
}
