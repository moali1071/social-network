package routes

import (
	"net/http"
	"social-network/pkg/handlers/groups"
)

func GroupsRoutes() {
	http.HandleFunc("GET /groups", groups.GroupsAllHandler)
	http.HandleFunc("GET /groups/{groupId}", groups.GroupHandler)
	http.HandleFunc("GET /groups/count", groups.GroupsAllCountHandler)
	http.HandleFunc("GET /groups/joined", groups.GroupsJoinedHandler)
	http.HandleFunc("GET /groups/joined/count", groups.GroupsJoinedCountHandler)
	http.HandleFunc("POST /groups/create", groups.GroupsCreateHandler)
	http.HandleFunc("GET /groups/{groupId}/posts", groups.GroupsPostsHandler)
	http.HandleFunc("GET /groups/{groupId}/posts/count", groups.GroupsPostsCountHandler)
	http.HandleFunc("GET /groups/{groupId}/members", groups.GroupsMembersHandler)
	http.HandleFunc("GET /groups/{groupId}/members/count", groups.GroupsMembersCountHandler)
}
