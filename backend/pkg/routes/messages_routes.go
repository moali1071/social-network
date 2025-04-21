package routes

import (
	"net/http"
	"social-network/pkg/handlers/messages"
)

func MessageRoutes() {
	http.HandleFunc("GET /messages", messages.MessageListHadler)
}