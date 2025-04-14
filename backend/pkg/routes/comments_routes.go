package routes

import (
	"net/http"
	"social-network/pkg/handlers/comments"
)

func CommentsRoutes() {
	http.HandleFunc("GET /comments/{postId}", comments.CommentsHandler)
	http.HandleFunc("GET /comments/{postId}/count", comments.CommentsCountHandler)

	http.HandleFunc("POST /comments/{postId}", comments.CommentCreateHandler)
}
