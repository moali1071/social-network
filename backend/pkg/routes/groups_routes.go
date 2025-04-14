package routes

import (
	"net/http"
	"social-network/pkg/handlers/groups"
)

func GroupsRoutes() {
	http.HandleFunc("GET /groups", groups.GroupsHandler)
	http.HandleFunc("GET /groups/count", groups.GroupsCountHandler)
}
