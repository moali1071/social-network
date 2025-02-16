package auth

import (
	"log"
	"net/http"
	"social-network/pkg/db/sqlite"
	"time"
)

func AuthSignOutHandler(w http.ResponseWriter, r *http.Request) {
	cookie, cookieErr := r.Cookie("sessionId")
	if cookieErr != nil {
		log.Println("<AuthSignOutHandler> Error getting cookie:", cookieErr)
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	sessionId := cookie.Value

	sessionDeleteQuery := "DELETE FROM sessions WHERE id = ?"

	sessionDeleteExecErr := sqlite.PrepareAndExecute(sessionDeleteQuery, sessionId)
	if sessionDeleteExecErr != nil {
		log.Println("<AuthSignOutHandler> Error deleting session:", sessionDeleteExecErr)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:    "sessionId",
		Value:   "",
		Expires: time.Now(),
	})

	w.WriteHeader(http.StatusOK)
}
