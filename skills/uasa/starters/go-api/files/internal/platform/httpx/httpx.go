// Package httpx reads and writes JSON over HTTP and turns errors into answers.
package httpx

import (
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"runtime/debug"
	"strings"

	"{{module}}/internal/platform/apperr"
)

const maxBody = 1 << 20

var errBadRequest = errors.New("the request is not valid")

// Handler is an http handler that may fail.
type Handler func(w http.ResponseWriter, r *http.Request) error

// Handle is the only place where an error becomes an HTTP answer.
func Handle(logger *slog.Logger, handler Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		err := call(handler, w, r)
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

// call turns a panic into an error, so it is logged and answered like every other unexpected failure.
func call(handler Handler, w http.ResponseWriter, r *http.Request) (err error) {
	defer func() {
		switch value := recover(); value {
		case nil:
		case http.ErrAbortHandler: // net/http's own way to drop a connection
			panic(value)
		default:
			err = fmt.Errorf("panic: %v\n%s", value, debug.Stack())
		}
	}()
	return handler(w, r)
}

// NoRoute answers what only the pattern "/" of mux matches: 405 if the path exists for another method, else 404.
func NoRoute(mux *http.ServeMux) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var allowed []string
		probe := r.Clone(r.Context())
		for _, method := range []string{"DELETE", "GET", "HEAD", "PATCH", "POST", "PUT"} {
			probe.Method = method
			if _, pattern := mux.Handler(probe); pattern != "/" {
				allowed = append(allowed, method)
			}
		}
		if allowed == nil {
			writeError(w, http.StatusNotFound, "route_not_found", "There is no such address.")
			return
		}
		w.Header().Set("Allow", strings.Join(allowed, ", "))
		writeError(w, http.StatusMethodNotAllowed, "invalid_request", "This address does not accept the method.")
	}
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
