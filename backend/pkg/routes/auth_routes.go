package routes

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/handlers/auth"
	"social-network/pkg/middlewares"
)

func AuthRoutes() {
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
}
