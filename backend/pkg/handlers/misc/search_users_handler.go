package misc

import (
	"encoding/json"
	"fmt"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
	"strconv"
)

func SearchUsersHandler(w http.ResponseWriter, r *http.Request) {
	search := r.URL.Query().Get("search")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("SearchUsersHandler", err.Error())
		limit = 10
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil || offset < 0 {
		utils.LogInfo("SearchUsersHandler", err.Error())
		offset = 0
	}

	query := `
        SELECT
            id,
            firstName,
            lastName,
            nickname,
            COALESCE(profilePicture, '') as profilePicture,
            COALESCE(bio, '') as bio
        FROM users
        WHERE nickname LIKE ?
		OR (firstName || ' ' || lastName) LIKE ('%' || ? || '%')
        ORDER BY firstName, lastName
        LIMIT ? OFFSET ?
    `
	searchTerm := fmt.Sprintf("%%%s%%", search)
	args := []interface{}{searchTerm, searchTerm, limit, offset}

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("SearchUsersHandler", err.Error())
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(args...)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("SearchUsersHandler", err.Error())
		return
	}
	defer rows.Close()

	var users []Types.User
	for rows.Next() {
		var user Types.User
		err = rows.Scan(&user.ID, &user.FirstName, &user.LastName, &user.Nickname, &user.ProfilePicture, &user.Bio)
		if err != nil {
			http.Error(w, "	Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("SearchUsersHandler", err.Error())
			return
		}
		users = append(users, user)
	}

	if len(users) == 0 {
		users = []Types.User{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"users": users,
	})
}
