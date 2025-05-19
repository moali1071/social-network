package misc

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func SearchUsersCountHandler(w http.ResponseWriter, r *http.Request) {
	search := r.URL.Query().Get("search")

	query := `
				SELECT
					COUNT(*) as count
				FROM users
				WHERE nickname LIKE ?
				OR (firstName || ' ' || lastName) LIKE ('%' || ? || '%')
			`

	searchTerm := "%" + search + "%"
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("SearchUsersCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var count int
	err = stmt.QueryRow(searchTerm, searchTerm).Scan(&count)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("SearchUsersCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	response := map[string]int{"usersCount": count}
	json.NewEncoder(w).Encode(response)
}
