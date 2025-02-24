package auth

import (
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"time"
)

func AuthSignOutHandler(w http.ResponseWriter, r *http.Request) {
	cookie, cookieErr := r.Cookie("sessionId")
	if cookieErr != nil {
		utils.LogInfo("AuthSignOutHandler", "Error getting cookie: %v", cookieErr)
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	sessionId := cookie.Value

	sessionDeleteQuery := "DELETE FROM sessions WHERE id = ?"

	sessionDeleteExecErr := sqlite.PrepareAndExecute(sessionDeleteQuery, sessionId)
	if sessionDeleteExecErr != nil {
		utils.LogInfo("AuthSignOutHandler", "Error deleting session: %v", sessionDeleteExecErr)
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
