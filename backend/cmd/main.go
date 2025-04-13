package main

import (
    "log"
    "net/http"
    "social-network/pkg/router"
)

func main() {
    r := router.SetupRoutes()
    
    log.Println("Server starting on :8080")
    if err := http.ListenAndServe(":8080", r); err != nil {
        log.Fatal(err)
    }
}
