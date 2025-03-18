package routes

import (
	"net/http"
	"social-network/pkg/handlers/posts"
)

func PostsRoutes() {
	http.HandleFunc("GET /posts", posts.PostsHandler)
	http.HandleFunc("GET /posts/count", posts.PostsCountHandler)

	// TODO: Fix conflict with GET /posts/count later
	// http.HandleFunc("GET /posts/{id}", posts.PostHandler)
	http.HandleFunc("POST /posts", posts.PostCreateHandler)
}
