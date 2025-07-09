package routes

import (
	"net/http"
	"social-network/pkg/handlers/notifications"
)

func NotificationsRoutes() {
	http.HandleFunc("GET /notifications/{userId}", notifications.NotificationsHandler)
	http.HandleFunc("GET /notifications/{userId}/count", notifications.NotificationsCountHandler)
	http.HandleFunc("GET /notifications/{userId}/requests", notifications.RequestsHandler)
	http.HandleFunc("GET /notifications/{userId}/unread", notifications.NotificationsUnreadHandler)
	http.HandleFunc("GET /notifications/{userId}/requests/count", notifications.RequestsCountHandler)

	http.HandleFunc("POST /notifications/{userId}/read", notifications.NotificationsReadHandler)
	
}
