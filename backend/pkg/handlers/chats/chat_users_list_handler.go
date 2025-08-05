package chats

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func ChatUsersListHandler(w http.ResponseWriter, r *http.Request) {
	params := r.URL.Query()
	userId := params.Get("user")
	search := params.Get("search")
	limit := params.Get("limit")
	offset := params.Get("offset")

	baseQuery := `SELECT json_group_array(
		json_object(
			'id', id,
			'name', firstName || ' ' || lastName,
			'nickname', nickname,
			'profilePicture', profilePicture
		)
	) AS users
	FROM 
    (
    SELECT * FROM Users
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

	args := []interface{}{userId, userId, search, search}

	if limit != "" {
		baseQuery += " LIMIT ?"
		args = append(args, limit)

		if offset != "" {
			baseQuery += " OFFSET ?"
			args = append(args, offset)
		}
	}

	baseQuery += ")"

	stmt, err := sqlite.GetDB().Prepare(baseQuery)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("ChatUsersListHandler", err.Error())
		return
	}
	defer stmt.Close()

	var chatUsers string
	err = stmt.QueryRow(args...).Scan(&chatUsers)
	if err != nil || chatUsers == "" {
		chatUsers = "[]" // Ensure empty array when no data
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"chatUsers": json.RawMessage(chatUsers),
	})
}
