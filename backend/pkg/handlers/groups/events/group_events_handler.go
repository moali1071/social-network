package groupevents

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func GroupEventsHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		limit = 10
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil {
		offset = 0
	}

	query := `SELECT json_object(
		'id', e.id,
		'title', e.title,
		'description', e.description,
		'startDate', e.startDate,
		'endDate', e.endDate,
		'createdAt', e.createdAt,
		'updatedAt', e.updatedAt,
		'author', json_object(
			'id', u.id,
			'firstName', u.firstName,
			'lastName', u.lastName,
			'nickname', u.nickname,
			'name', u.firstName || ' ' || u.lastName,
			'profilePicture', u.profilePicture
		),
		'goingCount', (
			SELECT COUNT(*) FROM GroupEventUsers geu WHERE geu.groupEventId = e.id AND geu.status = 'Going'
		),
		'notGoingCount', (
			SELECT COUNT(*) FROM GroupEventUsers geu WHERE geu.groupEventId = e.id AND geu.status = 'Not Going'
		),
		'users', (
			SELECT json_group_array(json_object(
				'id', u.id,
				'firstName', u.firstName,
				'lastName', u.lastName,
				'nickname', u.nickname,
				'name', u.firstName || ' ' || u.lastName,
				'profilePicture', u.profilePicture,
				'status', geu.status
			))
			FROM GroupEventUsers geu
			LEFT JOIN Users u ON geu.userId = u.id
			WHERE geu.groupEventId = e.id
		)
	) AS event
	FROM GroupEvents e
	LEFT JOIN Users u ON e.authorId = u.id
	WHERE e.groupId = ?
	ORDER BY e.startDate DESC
	LIMIT ? OFFSET ?;`

	rows, err := sqlite.GetDB().Query(query, groupId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventsHandler", err.Error())
		return
	}
	defer rows.Close()

	var events []json.RawMessage
	for rows.Next() {
		var eventJson string
		err := rows.Scan(&eventJson)
		if err != nil {
			utils.LogInfo("GroupEventsHandler", "Error scanning row: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		events = append(events, json.RawMessage(eventJson))
	}

	if len(events) == 0 {
		events = []json.RawMessage{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"events": events,
	})
}
