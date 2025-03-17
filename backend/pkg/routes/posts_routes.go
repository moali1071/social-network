package routes

import (
	"net/http"
	"social-network/pkg/handlers/posts"
)

func PostsRoutes() {
	http.HandleFunc("GET /posts", posts.PostsHandler)
	http.HandleFunc("GET /posts/count", posts.PostsCountHandler)
	http.HandleFunc("GET /posts/{id}", posts.PostHandler)
	http.HandleFunc("POST /posts", posts.PostCreateHandler)
}
