package routes

import (
	"net/http"
	"social-network/pkg/handlers/reactions"
)

func ReactionsRoutes() {
	http.HandleFunc("GET /reactions/by-post/{id}/likes", reactions.ReactionPostLikesHandler)
	http.HandleFunc("GET /reactions/by-post/{id}/dislikes", reactions.ReactionPostDislikesHandler)
	http.HandleFunc("GET /reactions/by-post/{id}/likes/count", reactions.ReactionPostLikesCountHandler)
	http.HandleFunc("GET /reactions/by-post/{id}/dislikes/count", reactions.ReactionPostDislikesCountHandler)
	http.HandleFunc("POST /reactions/by-post/{id}/like", reactions.ReactionPostLikeHandler)
	http.HandleFunc("POST /reactions/by-post/{id}/dislike", reactions.ReactionPostDislikeHandler)
	http.HandleFunc("GET /reactions/by-comment/{id}/likes", reactions.ReactionCommentLikesHandler)
	http.HandleFunc("GET /reactions/by-comment/{id}/dislikes", reactions.ReactionCommentDislikesHandler)
	http.HandleFunc("GET /reactions/by-comment/{id}/likes/count", reactions.ReactionCommentLikesCountHandler)
	http.HandleFunc("GET /reactions/by-comment/{id}/dislikes/count", reactions.ReactionCommentDislikesCountHandler)
	http.HandleFunc("POST /reactions/by-comment/{id}/like", reactions.ReactionCommentLikeHandler)
	http.HandleFunc("POST /reactions/by-comment/{id}/dislike", reactions.ReactionCommentDislikeHandler)
}
