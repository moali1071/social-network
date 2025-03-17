package middlewares

import (
	"context"
	"database/sql"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
	"time"
)

type contextKey string

const IsAuthenticatedKey contextKey = "isAuthenticated"

// AuthRequiredMiddleware is a middleware that checks if the user is authenticated.
// If not, it sets a flag in the context.
func AuthRequiredMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		sessionId := r.Header.Get("Authorization")
		if sessionId == "" {
			utils.LogInfo("AuthRequiredMiddleware", "Authorization header missing")
			ctx := context.WithValue(r.Context(), IsAuthenticatedKey, false)
			next.ServeHTTP(w, r.WithContext(ctx))
			return
		}

		sessionsQuery := "SELECT expiresAt FROM sessions WHERE id = ?"
		var expiresAtSession time.Time

		sessionStmt, sessionErr := sqlite.GetDB().Prepare(sessionsQuery)
		if sessionErr != nil {
			utils.LogInfo("AuthRequiredMiddleware", "Error preparing query: %v", sessionErr)
			ctx := context.WithValue(r.Context(), IsAuthenticatedKey, false)
			next.ServeHTTP(w, r.WithContext(ctx))
			return
		}
		defer sessionStmt.Close()

		err := sessionStmt.QueryRow(sessionId).Scan(&expiresAtSession)
		if err == sql.ErrNoRows {
			utils.LogInfo("AuthRequiredMiddleware", "Session not found: %v", sessionId)
			ctx := context.WithValue(r.Context(), IsAuthenticatedKey, false)
			next.ServeHTTP(w, r.WithContext(ctx))
			return
		} else if err != nil {
			utils.LogInfo("AuthRequiredMiddleware", "Error scanning row: %v", err)
			ctx := context.WithValue(r.Context(), IsAuthenticatedKey, false)
			next.ServeHTTP(w, r.WithContext(ctx))
			return
		}

		if time.Now().After(expiresAtSession) {
			deleteSessionQuery := "DELETE FROM sessions WHERE id = ?"

			sessionExecErr := sqlite.PrepareAndExecute(deleteSessionQuery, sessionId)
			if sessionExecErr != nil {
				utils.LogInfo("AuthRequiredMiddleware", "Error deleting session: %v", sessionExecErr)
				ctx := context.WithValue(r.Context(), IsAuthenticatedKey, false)
				next.ServeHTTP(w, r.WithContext(ctx))
				return
			}

			ctx := context.WithValue(r.Context(), IsAuthenticatedKey, false)
			next.ServeHTTP(w, r.WithContext(ctx))
			return
		}

		ctx := context.WithValue(r.Context(), IsAuthenticatedKey, true)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}
