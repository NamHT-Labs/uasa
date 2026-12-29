// Package tasks owns tasks and their completion: the rules, the use cases, and the interfaces they need.
package tasks

import (
	"fmt"
	"strings"
	"time"
	"unicode/utf8"

	"{{module}}/internal/platform/apperr"
)

// MaxTitleLength counts characters, not bytes.
const MaxTitleLength = 200

// Task is a piece of work. CompletedAt is zero while it is open.
type Task struct {
	ID          string
	Title       string
	CreatedAt   time.Time
	CompletedAt time.Time
}

// New returns an open task.
func New(id, title string, now time.Time) (Task, error) {
	title = strings.TrimSpace(title)
	if title == "" || utf8.RuneCountInString(title) > MaxTitleLength {
		message := fmt.Sprintf("A title has 1 to %d characters.", MaxTitleLength)
		return Task{}, apperr.New(apperr.Invalid, "task_title_invalid", message)
	}
	return Task{ID: id, Title: title, CreatedAt: now}, nil
}

// Complete returns the completed task. A task can be completed once.
func (t Task) Complete(now time.Time) (Task, error) {
	if !t.CompletedAt.IsZero() {
		return Task{}, apperr.New(apperr.Conflict, "task_already_completed", "The task is already completed.")
	}
	t.CompletedAt = now
	return t, nil
}
