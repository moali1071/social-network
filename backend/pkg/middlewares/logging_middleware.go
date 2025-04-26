package middlewares

import (
	"bufio"
	"log"
	"net"
	"net/http"
)

// LoggingMiddleware logs the executed route and status code
func LoggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		rr := &responseRecorder{ResponseWriter: w, statusCode: http.StatusOK}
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

// WriteHeader records the status code and writes the header
func (rr *responseRecorder) WriteHeader(code int) {
	rr.statusCode = code
	rr.ResponseWriter.WriteHeader(code)
}

// Hijack forwards the Hijack call to the underlying ResponseWriter if possible
func (rr *responseRecorder) Hijack() (net.Conn, *bufio.ReadWriter, error) {
	hijacker, ok := rr.ResponseWriter.(http.Hijacker)
	if !ok {
		return nil, nil, http.ErrHijacked
	}
	return hijacker.Hijack()
}
