package routes

import (
	"net/http"
	"social-network/pkg/handlers/groupchats"
)

func GroupchatsRoutes() {
	http.HandleFunc("POST /groupchats/messages", groupchats.GroupchatsMessageCreateHandler)
	http.HandleFunc("GET /groupchats/{groupId}/messages", groupchats.GroupchatsMessagesHandler)
	http.HandleFunc("GET /groupchats/{groupId}/messages/count", groupchats.GroupchatsMessagesCountHandler)
}
