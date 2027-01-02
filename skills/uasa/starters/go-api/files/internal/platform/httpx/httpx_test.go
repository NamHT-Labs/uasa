package httpx

import (
	"bytes"
	"errors"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestUnexpectedFailuresStayInTheLog(t *testing.T) {
	const want = `{"error":{"code":"internal_error","message":"Something went wrong."}}`
	tests := map[string]Handler{
		"error": func(http.ResponseWriter, *http.Request) error { return errors.New("secret detail") },
		"panic": func(http.ResponseWriter, *http.Request) error { panic("secret detail") },
	}
	for name, handler := range tests {
		t.Run(name, func(t *testing.T) {
			var log bytes.Buffer
			recorder := httptest.NewRecorder()
			Handle(slog.New(slog.NewJSONHandler(&log, nil)), handler).ServeHTTP(recorder, httptest.NewRequest("GET", "/", nil))
			if recorder.Code != 500 || recorder.Body.String() != want {
				t.Errorf("got %d %s", recorder.Code, recorder.Body)
			}
			if !strings.Contains(log.String(), "secret detail") {
				t.Errorf("not logged: %s", &log)
			}
		})
	}
}

func TestReadRefusesABodyOverTheLimit(t *testing.T) {
	body := `{"title":"` + strings.Repeat("x", maxBody) + `"}`
	request := httptest.NewRequest("POST", "/", strings.NewReader(body))
	var tooLarge *http.MaxBytesError
	if _, err := Read[map[string]string](httptest.NewRecorder(), request); !errors.As(err, &tooLarge) {
		t.Errorf("got %v", err)
	}
}
