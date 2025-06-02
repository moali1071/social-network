package main

import (
	"encoding/json"
	"log"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/env"
	"social-network/pkg/handlers/uploads"
	"social-network/pkg/middlewares"
	"social-network/pkg/routes"
	"social-network/pkg/utils"
	"social-network/pkg/ws"
)

func main() {
	env.Init()

	sqlite.Init()
	defer sqlite.CloseDB()

	http.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("Hello, World!"))
	})

	routes.AuthRoutes()
	routes.UsersRoutes()
	routes.FollowsRoutes()
	routes.PostsRoutes()
	routes.CommentsRoutes()
	routes.ReactionsRoutes()
	routes.MiscRoutes()
	routes.GroupsRoutes()
	routes.InvitationsRoutes()
	routes.EventsRoutes()
	routes.ChatsRoutes()
	routes.GroupchatsRoutes()
	routes.NotificationsRoutes()

	http.HandleFunc("GET /ws", ws.WsHandler)

	http.HandleFunc("POST /upload", func(w http.ResponseWriter, r *http.Request) {
		uploadedImage := uploads.UploadImageHandler(w, r)
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(uploadedImage)
	})

	utils.LogInfo("API", "Server started at :8080")
	log.Fatal(http.ListenAndServe(":8080", middlewares.LoggingMiddleware(middlewares.CorsMiddleware(http.DefaultServeMux))))
}
