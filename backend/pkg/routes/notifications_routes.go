package routes

import (
	"net/http"
	"social-network/pkg/handlers/notifications"
)

func NotificationsRoutes() {
	http.HandleFunc("GET /notifications", notifications.NotificationsHandler)
}