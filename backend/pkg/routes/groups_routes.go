package routes

import (
	"net/http"
	"social-network/pkg/handlers/groups"
)

func GroupsRoutes() {
	http.HandleFunc("GET /groups", groups.GroupsHandler)
	http.HandleFunc("GET /groups/count", groups.GroupsCountHandler)
	http.HandleFunc("POST /groups/create", groups.GroupsCreateHandler)
	http.HandleFunc("GET /groups/{groupId}", groups.GroupsPostsHandler)
	http.HandleFunc("GET /groups/{groupId}/posts/count", groups.GroupsPostsCountHandler)
	http.HandleFunc("GET /groups/{groupId}/members", groups.GroupsMembersHandler)
	http.HandleFunc("GET /groups/{groupId}/members/count", groups.GroupsMembersCountHandler)
}
