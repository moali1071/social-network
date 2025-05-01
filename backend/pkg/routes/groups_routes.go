package routes

import (
	"net/http"
	"social-network/pkg/handlers/groups"
)

func GroupsRoutes() {
	http.HandleFunc("GET /groups", groups.GroupsHandler)
	http.HandleFunc("GET /groups/count", groups.GroupsCountHandler)
	http.HandleFunc("GET /groups/{groupId}", groups.GroupsPostsHandler)
	http.HandleFunc("GET /groups/{groupId}/posts/count", groups.GroupsPostsCountHandler)
}
