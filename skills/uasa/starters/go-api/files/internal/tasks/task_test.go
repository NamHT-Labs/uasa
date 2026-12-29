package tasks

import (
	"errors"
	"strings"
	"testing"
	"time"

	"{{module}}/internal/platform/apperr"
)

var now = time.Date(2026, 1, 2, 0, 0, 0, 0, time.UTC)

func codeOf(err error) string {
	var expected *apperr.Error
	if errors.As(err, &expected) {
		return expected.Code
	}
	return ""
}

func TestNew(t *testing.T) {
	tests := map[string]struct{ title, want, code string }{
		"trims":      {"  Write tests ", "Write tests", ""},
		"empty":      {"   ", "", "task_title_invalid"},
		"longest":    {strings.Repeat("ế", MaxTitleLength), strings.Repeat("ế", MaxTitleLength), ""},
		"one longer": {strings.Repeat("x", MaxTitleLength+1), "", "task_title_invalid"},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			task, err := New("a", test.title, now)
			if task.Title != test.want || codeOf(err) != test.code {
				t.Errorf("got %q, %v", task.Title, err)
			}
		})
	}
}

func TestCompleteOnce(t *testing.T) {
	task, _ := New("a", "x", now)
	completed, err := task.Complete(now)
	if err != nil || !completed.CompletedAt.Equal(now) {
		t.Fatalf("got %+v, %v", completed, err)
	}
	if _, err := completed.Complete(now); codeOf(err) != "task_already_completed" {
		t.Errorf("second time: got %v", err)
	}
}
