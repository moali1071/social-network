package routes

import (
	"net/http"
	"social-network/pkg/handlers/chats"
)

func ChatsRoutes() {
	http.HandleFunc("GET /chats", chats.ChatsHandler)
	http.HandleFunc("GET /chats/count", chats.ChatsCountHandler)
	http.HandleFunc("GET /chats/list", chats.ChatUsersListHandler)
	http.HandleFunc("GET /chats/list/count", chats.ChatUsersListCountHandler)


	http.HandleFunc("GET /messages", chats.MessagesHandler)
	http.HandleFunc("GET /messages/count", chats.MessagesCountHandler)

	http.HandleFunc("GET /group/{groupId}/messages", chats.GroupchatsMessagesHandler)
	http.HandleFunc("GET /group/{groupId}/messages/count", chats.GroupchatsMessagesCountHandler)

}
