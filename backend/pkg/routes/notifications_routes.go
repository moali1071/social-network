package routes

import (
	"net/http"
	"social-network/pkg/handlers/notifications"
)

func NotificationsRoutes() {
	http.HandleFunc("GET /notifications", notifications.NotificationsHandler)
	http.HandleFunc("GET /requests", notifications.RequestsHandler)
	http.HandleFunc("POST /notifications", notifications.NotificationCreateHandler)

}
