package middlewares

import (
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"time"
)

// AuthRequired is a middleware that checks if the user is authenticated.
// If not, it redirects the user to the login page.
func AuthRequiredMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cookie, cookieErr := r.Cookie("sessionId")

		if cookieErr != nil {
			utils.LogInfo("AuthRequiredMiddleware", "Error getting cookie: %v", cookieErr)
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}

		sessionsQuery := "SELECT expiresAt FROM sessions WHERE id = ?"
		var expiresAtSession time.Time

		sessionStmt, sessionErr := sqlite.GetDB().Prepare(sessionsQuery)
		if sessionErr != nil {
			utils.LogInfo("AuthRequiredMiddleware", "Error preparing query: %v", sessionErr)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		defer sessionStmt.Close()

		err := sessionStmt.QueryRow(cookie.Value).Scan(&expiresAtSession)
		if err != nil {
			utils.LogInfo("AuthRequiredMiddleware", "Error scanning row: %v", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		if time.Now().After(expiresAtSession) {
			deleteSessionQuery := "DELETE FROM sessions WHERE id = ?"

			sessionExecErr := sqlite.PrepareAndExecute(deleteSessionQuery, cookie.Value)
			if sessionExecErr != nil {
				utils.LogInfo("AuthRequiredMiddleware", "Error deleting session: %v", sessionExecErr)
				http.Error(w, "Internal Server Error", http.StatusInternalServerError)
				return
			}

			http.SetCookie(w, &http.Cookie{
				Name:    "sessionId",
				Value:   "",
				Expires: time.Now(),
			})

			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}

		// check if user has more than one session
		// if so, delete all sessions except the current one

		moreThanOneSessionQuery := "SELECT userId FROM sessions WHERE id = ?"
		var userId int

		moreThanOneSessionStmt, moreThanOneSessionError := sqlite.GetDB().Prepare(moreThanOneSessionQuery)
		if moreThanOneSessionError != nil {
			utils.LogInfo("AuthRequiredMiddleware", "Error preparing query: %v", moreThanOneSessionError)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		defer moreThanOneSessionStmt.Close()

		moreThanOneSessionError = moreThanOneSessionStmt.QueryRow(cookie.Value).Scan(&userId)

		if moreThanOneSessionError != nil {
			utils.LogInfo("AuthRequiredMiddleware", "Error scanning row: %v", moreThanOneSessionError)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		// delete all sessions except the current one

		deleteAllSessionsQuery := "DELETE FROM sessions WHERE userId = ? AND id != ?"

		deleteAllSessionsExecErr := sqlite.PrepareAndExecute(deleteAllSessionsQuery, userId, cookie.Value)
		if deleteAllSessionsExecErr != nil {
			utils.LogInfo("AuthRequiredMiddleware", "Error deleting all sessions: %v", deleteAllSessionsExecErr)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		next.ServeHTTP(w, r)
	})
}
