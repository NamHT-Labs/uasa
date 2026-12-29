// Package app puts the application together. It is the only place that chooses adapters.
package app

import (
	"crypto/rand"
	"log/slog"
	"net/http"
	"time"

	"{{module}}/internal/platform/httpx"
	"{{module}}/internal/tasks"
	"{{module}}/internal/tasks/httpapi"
	"{{module}}/internal/tasks/memory"
)

// New returns the handler of the whole API.
func New(logger *slog.Logger) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/", httpx.NotFound)
	mux.Handle("GET /health", httpx.Handle(logger, func(w http.ResponseWriter, _ *http.Request) error {
		return httpx.Write(w, http.StatusOK, map[string]string{"status": "ok"})
	}))
	httpapi.Register(mux, logger, tasks.NewService(&memory.Store{}, time.Now, rand.Text))
	return mux
}
