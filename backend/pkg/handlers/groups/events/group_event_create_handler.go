package groupevents

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/handlers/notifications"
	"social-network/pkg/utils"
	"time"
)

type EventCreateBody struct {
	Title       string    `json:"title"`
	Description string    `json:"description"`
	StartDate   time.Time `json:"startDate"`
	EndDate     time.Time `json:"endDate"`
	AuthorId    int       `json:"authorId"`
}

func GroupEventCreateHandler(w http.ResponseWriter, r *http.Request) {
	groupId := r.PathValue("groupId")

	var body EventCreateBody
	err := json.NewDecoder(r.Body).Decode(&body)
	if err != nil {
		utils.LogInfo("GroupEventCreateHandler", "Error decoding request body: %v", err)
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	query := `INSERT INTO GroupEvents (groupId, title, description, startDate, endDate, authorId) VALUES (?, ?, ?, ?, ?, ?)`

	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventCreateHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	result, err := stmt.Exec(groupId, body.Title, body.Description, body.StartDate, body.EndDate, body.AuthorId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventCreateHandler", "Error executing query: %v", err)
		return
	}

	eventId, err := result.LastInsertId()
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventCreateHandler", "Error getting last insert id: %v", err)
		return
	}

	// get the list of group members to send notifications
	membersQuery := `SELECT userId FROM GroupMembers WHERE groupId = ?`

	stmt, err = sqlite.GetDB().Prepare(membersQuery)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventCreateHandler", "Error preparing query: %v", err)
		return
	}
	defer stmt.Close()

	rows, err := stmt.Query(groupId)
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventCreateHandler", "Error querying group members: %v", err)
		return
	}
	defer rows.Close()

	var memberIds []int
	for rows.Next() {
		var memberId int
		if err := rows.Scan(&memberId); err != nil {
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			utils.LogInfo("GroupEventCreateHandler", "Error scanning row: %v", err)
			return
		}
		memberIds = append(memberIds, memberId)
	}
	
	if err := rows.Err(); err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		utils.LogInfo("GroupEventCreateHandler", "Error after iterating rows: %v", err)
		return
	}

	for _, memberId := range memberIds {
		if memberId == body.AuthorId {
			continue
		}
		notifications.NotificationCreateHandler(notifications.NotificationBody{
			ReceiverId: memberId,
			Type:       "group_event",
			GroupEventId: int(eventId),
			IsRead:     false,
		})
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"eventId": eventId,
	})
}
