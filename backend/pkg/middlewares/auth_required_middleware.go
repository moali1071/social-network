package middlewares

import (
	"log"
	"net/http"
	"social-network/pkg/db/sqlite"
	"time"
)

// AuthRequired is a middleware that checks if the user is authenticated.
// If not, it redirects the user to the login page.
func AuthRequiredMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cookie, cookieErr := r.Cookie("sessionId")

		if cookieErr != nil {
			log.Println("<AuthRequiredMiddleware> Error getting cookie: ", cookieErr)
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}

		sessionsQuery := "SELECT expiresAt FROM sessions WHERE id = ?"
		var expiresAtSession time.Time

		sessionStmt, sessionErr := sqlite.GetDB().Prepare(sessionsQuery)
		if sessionErr != nil {
			log.Println("<AuthRequiredMiddleware> Error preparing query: ", sessionErr)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		defer sessionStmt.Close()

		err := sessionStmt.QueryRow(cookie.Value).Scan(&expiresAtSession)
		if err != nil {
			log.Println("<AuthRequiredMiddleware> Error scanning row: ", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		if time.Now().After(expiresAtSession) {
			deleteSessionQuery := "DELETE FROM sessions WHERE id = ?"

			sessionExecErr := sqlite.PrepareAndExecute(deleteSessionQuery, cookie.Value)
			if sessionExecErr != nil {
				log.Println("<AuthRequiredMiddleware> Error deleting session: ", sessionExecErr)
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
			log.Println("<AuthRequiredMiddleware> Error preparing query: ", moreThanOneSessionError)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}
		defer moreThanOneSessionStmt.Close()

		moreThanOneSessionError = moreThanOneSessionStmt.QueryRow(cookie.Value).Scan(&userId)

		if moreThanOneSessionError != nil {
			log.Println("<AuthRequiredMiddleware> Error scanning row: ", moreThanOneSessionError)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		// delete all sessions except the current one

		deleteAllSessionsQuery := "DELETE FROM sessions WHERE userId = ? AND id != ?"

		deleteAllSessionsExecErr := sqlite.PrepareAndExecute(deleteAllSessionsQuery, userId, cookie.Value)
		if deleteAllSessionsExecErr != nil {
			log.Println("<AuthRequiredMiddleware> Error deleting all sessions: ", deleteAllSessionsExecErr)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		next.ServeHTTP(w, r)
	})
}
