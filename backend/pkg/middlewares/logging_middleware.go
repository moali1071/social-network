package middlewares

import (
	"log"
	"net/http"
)

// LoggingMiddleware logs the executed route and status code
func LoggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		rr := &responseRecorder{w, http.StatusOK}
		next.ServeHTTP(rr, r)

		if r.Method == "OPTIONS" && rr.statusCode == http.StatusOK {
			return
		}

		log.Printf("<API> %s %s %d\n", r.Method, r.URL.String(), rr.statusCode)
	})
}

// responseRecorder is a custom http.ResponseWriter that captures the status code
type responseRecorder struct {
	http.ResponseWriter
	statusCode int
}

func (rr *responseRecorder) WriteHeader(code int) {
	rr.statusCode = code
	rr.ResponseWriter.WriteHeader(code)
}
