package main

import (
	"encoding/json"
	"log"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/env"
	"social-network/pkg/handlers/auth"
	"social-network/pkg/handlers/comments"
	"social-network/pkg/handlers/posts"
	"social-network/pkg/handlers/reactions"
	"social-network/pkg/handlers/uploads"
	"social-network/pkg/handlers/users"
	"social-network/pkg/handlers/users/follows"
	"social-network/pkg/middlewares"
	"social-network/pkg/utils"
)

func main() {
	env.Init()

	sqlite.Init()
	defer sqlite.CloseDB()

	http.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("Hello, World!"))
	})

	http.Handle("GET /auth/check", middlewares.AuthRequiredMiddleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		isAuthenticated := r.Context().Value(middlewares.IsAuthenticatedKey).(bool)
		w.Header().Set("Content-Type", "application/json")
		if isAuthenticated {
			json.NewEncoder(w).Encode(map[string]interface{}{"isAuthenticated": true})
		} else {
			json.NewEncoder(w).Encode(map[string]interface{}{"isAuthenticated": false})
		}
	})))
	http.HandleFunc("POST /auth/login", auth.AuthLoginHandler)
	http.HandleFunc("POST /auth/logout", auth.AuthLogoutHandler)
	http.HandleFunc("POST /auth/register", auth.AuthRegisterHandler)

	http.HandleFunc("GET /users/{nickname}", users.UserByNicknameHandler)
	http.HandleFunc("GET /users/by-session", users.UserBySessionHandler)
	http.HandleFunc("GET /users/{id}/basic-info", users.UserBasicInfoHandler)

	http.HandleFunc("GET /users/{id}/followers", follows.FollowersHandler)
	http.HandleFunc("GET /users/{id}/followings", follows.FollowingsHandler)
	http.HandleFunc("GET /users/{id}/followers/count", follows.FollowersCountHandler)
	http.HandleFunc("GET /users/{id}/followings/count", follows.FollowingsCountHandler)
	http.HandleFunc("POST /users/{id}/follow-request", follows.FollowRequestHandler)
	http.HandleFunc("PUT /users/{id}/follow-request-accept", follows.FollowRequestAcceptHandler)
	http.HandleFunc("PUT /users/{id}/follow-request-reject", follows.FollowRequestRejectHandler)
	http.HandleFunc("DELETE /users/{id}/unfollow", follows.UnfollowHandler)

	http.HandleFunc("GET /posts/{id}", posts.PostHandler)
	http.HandleFunc("POST /posts", posts.PostCreateHandler)

	http.HandleFunc("GET /comments/{postId}", comments.CommentsHandler)
	http.HandleFunc("POST /comments/{postId}", comments.CommentCreateHandler)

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

	http.HandleFunc("POST /upload", func(w http.ResponseWriter, r *http.Request) {
		uploadedImage := uploads.UploadImageHandler(w, r)
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(uploadedImage)
	})

	utils.LogInfo("API", "Server started at :8080")
	log.Fatal(http.ListenAndServe(":8080", middlewares.LoggingMiddleware(middlewares.CorsMiddleware(http.DefaultServeMux))))
}
