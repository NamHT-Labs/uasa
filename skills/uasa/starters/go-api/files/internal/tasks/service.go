package tasks

import (
	"context"
	"time"

	"{{module}}/internal/platform/apperr"
)

// ErrNotFound is what a Store returns for an unknown id.
var ErrNotFound = apperr.New(apperr.NotFound, "task_not_found", "There is no such task.")

// Store is what the use cases need from a database.
type Store interface {
	Add(ctx context.Context, task Task) error
	// Update loads a task, lets change decide, and saves the result as one step.
	Update(ctx context.Context, id string, change func(Task) (Task, error)) (Task, error)
	// List returns the oldest task first.
	List(ctx context.Context) ([]Task, error)
}

// Service holds the use cases.
type Service struct {
	store Store
	now   func() time.Time
	newID func() string
}

// NewService returns the use cases on top of store.
func NewService(store Store, now func() time.Time, newID func() string) *Service {
	return &Service{store: store, now: now, newID: newID}
}

// Create adds an open task.
func (s *Service) Create(ctx context.Context, title string) (Task, error) {
	task, err := New(s.newID(), title, s.now())
	if err != nil {
		return Task{}, err
	}
	return task, s.store.Add(ctx, task)
}

// Complete completes the task with this id.
func (s *Service) Complete(ctx context.Context, id string) (Task, error) {
	return s.store.Update(ctx, id, func(task Task) (Task, error) { return task.Complete(s.now()) })
}

// List returns all tasks, the oldest first.
func (s *Service) List(ctx context.Context) ([]Task, error) {
	return s.store.List(ctx)
}
