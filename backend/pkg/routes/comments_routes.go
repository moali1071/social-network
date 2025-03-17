package routes

import (
	"net/http"
	"social-network/pkg/handlers/comments"
)

func CommentsRoutes() {
	http.HandleFunc("GET /comments/{postId}", comments.CommentsHandler)
	http.HandleFunc("POST /comments/{postId}", comments.CommentCreateHandler)
}
