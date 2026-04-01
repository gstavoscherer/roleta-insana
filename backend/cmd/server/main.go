// backend/cmd/server/main.go
package main

import (
	"log"
	"net/http"
	"os"

	"github.com/gustavoscherer/roleta-insana/backend/internal/room"
	"github.com/gustavoscherer/roleta-insana/backend/internal/ws"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	manager := room.NewManager()
	handler := ws.NewHandler(manager)

	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/rooms", handler.CreateRoom)
	mux.HandleFunc("/ws/{code}", handler.HandleWebSocket)

	log.Printf("Server starting on :%s", port)
	log.Fatal(http.ListenAndServe(":"+port, corsMiddleware(mux)))
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}
		next.ServeHTTP(w, r)
	})
}
