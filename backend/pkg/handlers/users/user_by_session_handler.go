package users

import (
	"encoding/json"
	"log"
	"net/http"
	"social-network/pkg/db/sqlite"
	Types "social-network/pkg/types"
)

func UserBySessionHandler(w http.ResponseWriter, r *http.Request) {
	sessionId := r.Header.Get("Authorization")

	sessionsQuery := "SELECT userId FROM sessions WHERE id = ?"

	sessionStmt, sessionErr := sqlite.GetDB().Prepare(sessionsQuery)
	if sessionErr != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		log.Println(sessionErr)
		return
	}

	var userId int

	sessionRowErr := sessionStmt.QueryRow(sessionId).Scan(&userId)

	if sessionRowErr != nil {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	userQuery := "SELECT id FROM users WHERE id = ?"

	userStmt, userErr := sqlite.GetDB().Prepare(userQuery)

	if userErr != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		log.Println(userErr)
		return
	}

	var user Types.User

	userRowErr := userStmt.QueryRow(userId).Scan(&user.ID)

	if userRowErr != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		log.Println(userRowErr)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"user": map[string]interface{}{
			"id": user.ID,
		},
	})
}
