package chats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func ChatUsersListCountHandler(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("user")
	search := r.URL.Query().Get("search")

	query := `SELECT COUNT(*) FROM Users
	WHERE
		(
			isPublic = 'true'
			OR id IN (
				SELECT followingId FROM Follows
				WHERE followerId = ? AND status = 'Accepted'
				UNION
				SELECT followerId FROM Follows
				WHERE followingId = ? AND status = 'Accepted'
			)
		)
		AND (
			firstName || ' ' || lastName LIKE '%' || ? || '%'
			OR nickname LIKE '%' || ? || '%'
		)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("ChatUsersListCountHandler", err.Error())
		return
	}
	defer stmt.Close()

	var chatUsersCount int
	err = stmt.QueryRow(userId, userId, search, search).Scan(&chatUsersCount)

	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("ChatUsersListCountHandler", err.Error())
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"chatUsersCount": chatUsersCount})

}
