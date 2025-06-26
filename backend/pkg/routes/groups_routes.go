package routes

import (
	"net/http"
	"social-network/pkg/handlers/groups"
	groupevents "social-network/pkg/handlers/groups/events"
	grouprequests "social-network/pkg/handlers/groups/requests"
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
	http.HandleFunc("GET /groups/{groupId}/is-member", groups.GroupsIsMemberHandler)

	http.HandleFunc("GET /groups/{groupId}/requests", grouprequests.GroupRequestsHandler)
	http.HandleFunc("GET /groups/{groupId}/requests/count", grouprequests.GroupRequestsCountHandler)
	http.HandleFunc("POST /groups/{groupId}/requests", grouprequests.GroupRequestToJoinHandler)
	http.HandleFunc("POST /groups/requests/{requestId}/accept", grouprequests.GroupRequestAcceptHandler)
	http.HandleFunc("POST /groups/requests/{requestId}/reject", grouprequests.GroupRequestRejectHandler)

	http.HandleFunc("GET /groups/{groupId}/requests/invites", grouprequests.GroupRequestInvitesHandler)
	http.HandleFunc("GET /groups/{groupId}/requests/invites/users", grouprequests.GroupRequestUsersForInvitesHandler)
	http.HandleFunc("POST /groups/{groupId}/requests/invite", grouprequests.GroupRequestInviteUserHandler)
	http.HandleFunc("POST /groups/requests/invites/{requestId}/accept", grouprequests.GroupRequestInviteAcceptHandler)
	http.HandleFunc("POST /groups/requests/invites/{requestId}/reject", grouprequests.GroupRequestInviteRejectHandler)

	http.HandleFunc("GET /groups/{groupId}/events", groupevents.GroupEventsHandler)
	http.HandleFunc("GET /groups/{groupId}/events/count", groupevents.GroupEventsCountHandler)
	http.HandleFunc("GET /groups/events/{eventId}/check-user-status", groupevents.GroupEventCheckUserStatusHandler)
	http.HandleFunc("POST /groups/events/{eventId}/going", groupevents.GroupEventGoingHandler)
	http.HandleFunc("POST /groups/events/{eventId}/not-going", groupevents.GroupEventNotGoingHandler)
	http.HandleFunc("POST /groups/{groupId}/events/create", groupevents.GroupEventCreateHandler)
}
