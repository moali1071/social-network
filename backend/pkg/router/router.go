package router

import (
    "net/http"
    "social-network/pkg/handlers/misc"
)

func SetupRoutes() http.Handler {
    mux := http.NewServeMux()
    
    // API routes
    mux.HandleFunc("/api/search/users", misc.SearchUsersHandler)
    
    return mux
}
