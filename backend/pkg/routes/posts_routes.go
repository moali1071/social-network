package routes

import (
	"net/http"
	"social-network/pkg/handlers/posts"
)

func PostsRoutes() {
	http.HandleFunc("GET /posts", posts.PostsHandler)
	http.HandleFunc("GET /posts/count", posts.PostsCountHandler)
	http.HandleFunc("GET /posts/by-user/{userId}", posts.PostsByUserHandler)
	http.HandleFunc("GET /posts/by-user/{userId}/count", posts.PostsByUserCountHandler)

	// TODO: Fix conflict with GET /posts/count later
	http.HandleFunc("GET /posts/{id}", posts.PostByIdHandler)
	http.HandleFunc("POST /posts", posts.PostCreateHandler)
}
