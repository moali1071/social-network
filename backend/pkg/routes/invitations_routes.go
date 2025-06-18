package routes

import (
	"net/http"
	"social-network/pkg/handlers/invitations"
)

func InvitationsRoutes() {
	// http.HandleFunc("GET /invitations/{userId}", invitations.InvitationsHandler)
	// http.HandleFunc("GET /invitations/{userId}/count", invitations.InvitationsCountHandler)
	http.HandleFunc("GET /requests/{groupId}", invitations.RequestsHandler)
	http.HandleFunc("GET /requests/{groupId}/count", invitations.RequestsCountHandler)
	http.HandleFunc("POST /requests/user", invitations.RequestsToJoinHandler)
	// http.HandleFunc("POST /invitations/sent", invitations.InvitationSentHandler)
	// http.HandleFunc("POST /invitations/accept/user", invitations.InvitationAcceptedByUserHandler)
	// http.HandleFunc("POST /invitations/reject/user", invitations.InvitationRejectedByUserHandler)
	// http.HandleFunc("POST /requests/accept/owner", invitations.RequestsAcceptedByOwnerHandler)
	// http.HandleFunc("POST /requests/reject/owner", invitations.RequestsRejectedByOwnerHandler)
}
