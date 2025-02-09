package main

import (
	"log"
	"net/http"
	"social-network/pkg/middlewares"
)

func main() {
	http.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("Hello, World!"))
	})

	log.Println("Server started on port 8080")
	log.Fatal(http.ListenAndServe(":8080", middlewares.CorsMiddleware(http.DefaultServeMux)))
}
