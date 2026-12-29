// Package httpx reads and writes JSON over HTTP and turns errors into answers.
package httpx

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"

	"{{module}}/internal/platform/apperr"
)

const maxBody = 1 << 20

var errBadRequest = errors.New("the request is not valid")

// Handler is an http handler that may fail.
type Handler func(w http.ResponseWriter, r *http.Request) error

// Handle is the only place where an error becomes an HTTP answer.
func Handle(logger *slog.Logger, handler Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		err := handler(w, r)
		if err == nil {
			return
		}
		var expected *apperr.Error
		switch {
		case errors.As(err, &expected):
			writeError(w, status(expected.Kind), expected.Code, expected.Message)
		case errors.Is(err, errBadRequest):
			writeError(w, http.StatusBadRequest, "invalid_request", "The request is not valid.")
		default:
			logger.ErrorContext(r.Context(), "unexpected error", "err", err, "method", r.Method, "path", r.URL.Path)
			writeError(w, http.StatusInternalServerError, "internal_error", "Something went wrong.")
		}
	})
}

// NotFound answers requests that match no route.
func NotFound(w http.ResponseWriter, _ *http.Request) {
	writeError(w, http.StatusNotFound, "route_not_found", "There is no such address.")
}

// Read decodes a JSON body of at most 1 MiB.
func Read[T any](w http.ResponseWriter, r *http.Request) (T, error) {
	var body T
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(&body); err != nil {
		return body, errors.Join(errBadRequest, err)
	}
	return body, nil
}

// Write sends value as JSON.
func Write(w http.ResponseWriter, code int, value any) error {
	data, err := json.Marshal(value)
	if err != nil {
		return err
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	_, err = w.Write(data)
	return err
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	type detail struct {
		Code    string `json:"code"`
		Message string `json:"message"`
	}
	// The client may be gone already; there is nobody left to tell.
	_ = Write(w, status, map[string]detail{"error": {code, message}})
}

func status(kind apperr.Kind) int {
	switch kind {
	case apperr.Invalid:
		return http.StatusUnprocessableEntity
	case apperr.Forbidden:
		return http.StatusForbidden
	case apperr.NotFound:
		return http.StatusNotFound
	case apperr.Conflict:
		return http.StatusConflict
	default:
		return http.StatusInternalServerError
	}
}
