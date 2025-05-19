package routes

import (
	"net/http"
	"social-network/pkg/handlers/misc"
)

func MiscRoutes() {
	http.HandleFunc("GET /misc/search", misc.SearchUsersHandler)
	http.HandleFunc("GET /misc/search/count", misc.SearchUsersCountHandler)
}
