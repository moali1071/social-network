package routes

import (
	"net/http"
	"social-network/pkg/handlers/events"
)

func EventsRoutes() {
	http.HandleFunc("POST /events/create", events.EventsCreateHandler)
	http.HandleFunc("POST /events/going", events.EventsGoingHandler)
	http.HandleFunc("POST /events/notgoing", events.EventsNotGoingHandler)
	http.HandleFunc("GET /events/{groupId}", events.EventsHandler)
	http.HandleFunc("GET /events/{groupId}/count", events.EventsCountHandler)
}
