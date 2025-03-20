package routes

import (
	"net/http"
	"social-network/pkg/handlers/users/follows"
)

func FollowsRoutes() {
	http.HandleFunc("GET /users/{id}/is-following", follows.FollowIsFollowingHandler)
	http.HandleFunc("GET /users/{id}/is-pending-request", follows.FollowIsPendingRequestHandler)
	http.HandleFunc("GET /users/{id}/followers", follows.FollowersHandler)
	http.HandleFunc("GET /users/{id}/followings", follows.FollowingsHandler)
	http.HandleFunc("GET /users/{id}/followers/count", follows.FollowersCountHandler)
	http.HandleFunc("GET /users/{id}/followings/count", follows.FollowingsCountHandler)
	http.HandleFunc("POST /users/{id}/follow-request", follows.FollowRequestHandler)
	http.HandleFunc("PUT /users/{id}/follow-request-accept", follows.FollowRequestAcceptHandler)
	http.HandleFunc("PUT /users/{id}/follow-request-reject", follows.FollowRequestRejectHandler)
	http.HandleFunc("DELETE /users/{id}/unfollow", follows.UnfollowHandler)
}
