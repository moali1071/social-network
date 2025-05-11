package misc

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
	"strconv"
)

func SearchUsersHandler(w http.ResponseWriter, r *http.Request) {
	search := r.URL.Query().Get("search")
	limit := 20
	offsetStr := r.URL.Query().Get("offset")

	offset, err := strconv.Atoi(offsetStr)
	if err != nil || offset < 0 {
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

	rows, err := sqlite.GetDB().Query(query, args...)
	if err != nil {
		log.Printf("Database query error: %v", err)
		http.Error(w, "Database query error", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var users []Types.User
	for rows.Next() {
		var user Types.User
		err = rows.Scan(&user.ID, &user.FirstName, &user.LastName, &user.Nickname, &user.ProfilePicture, &user.Bio)
		if err != nil {
			log.Printf("Row scanning error: %v", err)
			http.Error(w, "Error reading search results", http.StatusInternalServerError)
			return
		}
		users = append(users, user)
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(users); err != nil {
		log.Printf("JSON encoding error: %v", err)
		http.Error(w, "Error encoding response", http.StatusInternalServerError)
		return
	}
}