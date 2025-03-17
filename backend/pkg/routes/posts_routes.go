package routes

import (
	"net/http"
	"social-network/pkg/handlers/posts"
)

func PostsRoutes() {
	http.HandleFunc("GET /posts/{id}", posts.PostHandler)
	http.HandleFunc("POST /posts", posts.PostCreateHandler)
}
