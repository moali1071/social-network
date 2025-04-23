package routes

import (
	"net/http"
	"social-network/pkg/handlers/chats"
)

func ChatsRoutes() {
	http.HandleFunc("GET /chats", chats.ChatsHandler)
	http.HandleFunc("GET /chats/count", chats.ChatsCountHandler)

}
