package events

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"strconv"
)

func EventsHandler(w http.ResponseWriter, r *http.Request) {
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
		'eventId', e.id,
		'title', e.title,
		'description', e.description,
		'startAt', e.startAt,
		'endAt', e.endAt,
		'createdAt', e.createdAt,
		'updatedAt', e.updatedAt,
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
				'profilePicture', COALESCE(u.profilePicture, ''),
				'status', geu.status
			))
			FROM GroupEventUsers geu
			LEFT JOIN Users u ON geu.userId = u.id
			WHERE geu.groupEventId = e.id
		)
	) AS event
	FROM GroupEvents e
	WHERE e.groupId = ?
	ORDER BY e.startAt DESC
	LIMIT ? OFFSET ?;`

	rows, err := sqlite.GetDB().Query(query, groupId, limit, offset)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogFatal("EventsHandler", err.Error())
		return
	}
	defer rows.Close()

	var events []json.RawMessage
	for rows.Next() {
		var eventJson string
		err := rows.Scan(&eventJson)
		if err != nil {
			utils.LogFatal("RowsScanError", err.Error())
			http.Error(w, "Failed to fetch events", http.StatusInternalServerError)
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
