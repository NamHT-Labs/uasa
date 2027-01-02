package app

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

type answer struct {
	ID          string  `json:"id"`
	CompletedAt *string `json:"completedAt"`
	Items       []answer
	Error       struct{ Code string }
}

func send(t *testing.T, handler http.Handler, method, path, body string) (int, answer) {
	t.Helper()
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(method, path, strings.NewReader(body)))
	var got answer
	if err := json.Unmarshal(recorder.Body.Bytes(), &got); err != nil {
		t.Fatalf("%s %s: %v in %q", method, path, err, recorder.Body)
	}
	return recorder.Code, got
}

func TestCreateListAndComplete(t *testing.T) {
	api := New(slog.New(slog.DiscardHandler))
	status, created := send(t, api, "POST", "/tasks", `{"title":"Write tests"}`)
	if status != http.StatusCreated || created.ID == "" || created.CompletedAt != nil {
		t.Fatalf("create: %d %+v", status, created)
	}
	if status, completed := send(t, api, "POST", "/tasks/"+created.ID+"/complete", ""); status != 200 || completed.CompletedAt == nil {
		t.Errorf("complete: %d %+v", status, completed)
	}
	if status, again := send(t, api, "POST", "/tasks/"+created.ID+"/complete", ""); status != 409 {
		t.Errorf("complete again: %d %+v", status, again)
	}
	if _, list := send(t, api, "GET", "/tasks", ""); len(list.Items) != 1 || list.Items[0].CompletedAt == nil {
		t.Errorf("list: %+v", list)
	}
}

func TestFailuresHaveAStableCode(t *testing.T) {
	api := New(slog.New(slog.DiscardHandler))
	tests := []struct {
		path, body string
		status     int
		code       string
	}{
		{"/tasks", `{bad`, 400, "invalid_request"},
		{"/tasks", `{"title":" "}`, 422, "task_title_invalid"},
		{"/tasks/unknown/complete", "", 404, "task_not_found"},
		{"/nothing", "", 404, "route_not_found"},
	}
	for _, test := range tests {
		if status, got := send(t, api, "POST", test.path, test.body); status != test.status || got.Error.Code != test.code {
			t.Errorf("POST %s %s: got %d %q", test.path, test.body, status, got.Error.Code)
		}
	}
}

func TestWrongMethodNamesTheRightOnes(t *testing.T) {
	api := New(slog.New(slog.DiscardHandler))
	tests := []struct{ method, path, allow string }{
		{"DELETE", "/tasks", "GET, HEAD, POST"},
		{"GET", "/tasks/a/complete", "POST"},
	}
	for _, test := range tests {
		recorder := httptest.NewRecorder()
		api.ServeHTTP(recorder, httptest.NewRequest(test.method, test.path, nil))
		allow := recorder.Header().Get("Allow")
		if recorder.Code != 405 || allow != test.allow || !strings.Contains(recorder.Body.String(), `"invalid_request"`) {
			t.Errorf("%s %s: got %d, Allow %q, %s", test.method, test.path, recorder.Code, allow, recorder.Body)
		}
	}
}
