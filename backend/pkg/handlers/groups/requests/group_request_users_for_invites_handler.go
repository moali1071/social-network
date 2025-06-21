package grouprequests

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func GroupRequestUsersForInvitesHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")
	search := r.URL.Query().Get("search")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		utils.LogInfo("GroupRequestUsersForInvitesHandler", err.Error())
		limit = 10 // default limit
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		utils.LogInfo("GroupRequestUsersForInvitesHandler", err.Error())
		offset = 0 // default offset
	}

	query := `SELECT json_group_array(json(user)) AS users 
    FROM (
        SELECT json_object(
            'id', u.id,
            'firstName', u.firstName,
            'lastName', u.lastName,
            'name', u.firstName || ' ' || u.lastName,
            'profilePicture', u.profilePicture
        ) AS user
        FROM Users u
				WHERE u.id NOT IN (
					SELECT userId FROM GroupMembers WHERE groupId = ?
					UNION
					SELECT senderId FROM GroupRequests WHERE groupId = ? AND status != 'Rejected'
					UNION
					SELECT receiverId FROM GroupRequests WHERE groupId = ? AND status != 'Rejected'
    		)
			`

	if search != "" {
		query += ` AND (u.firstName || ' ' || u.lastName LIKE '%' || ? || '%')`
	}

	query += ` ORDER BY u.firstName, u.lastName
        LIMIT ? OFFSET ?
    );`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("GroupRequestUsersForInvitesHandler", "Error preparing query: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer stmt.Close()

	var usersJson string
	if search != "" {
		err = stmt.QueryRow(groupId, groupId, groupId, search, limit, offset).Scan(&usersJson)
	} else {
		err = stmt.QueryRow(groupId, groupId, groupId, limit, offset).Scan(&usersJson)
	}

	if err != nil || usersJson == "" {
		usersJson = "[]" // Ensure empty array when no data
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"users": json.RawMessage(usersJson),
	})
}
