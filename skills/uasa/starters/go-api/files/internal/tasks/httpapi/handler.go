// Package httpapi offers the tasks over HTTP.
package httpapi

import (
	"log/slog"
	"net/http"
	"time"

	"{{module}}/internal/platform/httpx"
	"{{module}}/internal/tasks"
)

type createRequest struct {
	Title string `json:"title"`
}

type response struct {
	ID          string     `json:"id"`
	Title       string     `json:"title"`
	CreatedAt   time.Time  `json:"createdAt"`
	CompletedAt *time.Time `json:"completedAt"`
}

func toResponse(task tasks.Task) response {
	answer := response{ID: task.ID, Title: task.Title, CreatedAt: task.CreatedAt}
	if !task.CompletedAt.IsZero() {
		answer.CompletedAt = &task.CompletedAt
	}
	return answer
}

// Register adds the routes of the feature to mux.
func Register(mux *http.ServeMux, logger *slog.Logger, service *tasks.Service) {
	mux.Handle("GET /tasks", httpx.Handle(logger, func(w http.ResponseWriter, r *http.Request) error {
		list, err := service.List(r.Context())
		if err != nil {
			return err
		}
		items := make([]response, 0, len(list))
		for _, task := range list {
			items = append(items, toResponse(task))
		}
		return httpx.Write(w, http.StatusOK, map[string]any{"items": items})
	}))

	mux.Handle("POST /tasks", httpx.Handle(logger, func(w http.ResponseWriter, r *http.Request) error {
		body, err := httpx.Read[createRequest](w, r)
		if err != nil {
			return err
		}
		task, err := service.Create(r.Context(), body.Title)
		if err != nil {
			return err
		}
		return httpx.Write(w, http.StatusCreated, toResponse(task))
	}))

	mux.Handle("POST /tasks/{id}/complete", httpx.Handle(logger, func(w http.ResponseWriter, r *http.Request) error {
		task, err := service.Complete(r.Context(), r.PathValue("id"))
		if err != nil {
			return err
		}
		return httpx.Write(w, http.StatusOK, toResponse(task))
	}))
}
