package routes

import (
	"net/http"
	"social-network/pkg/handlers/users"
)

func UsersRoutes() {
	http.HandleFunc("GET /users/{nickname}", users.UserByNicknameHandler)
	http.HandleFunc("GET /users/by-session", users.UserBySessionHandler)
	http.HandleFunc("GET /users/{id}/basic-info", users.UserBasicInfoHandler)
	http.HandleFunc("PUT /users/{id}", users.UserUpdateHandler)
}
