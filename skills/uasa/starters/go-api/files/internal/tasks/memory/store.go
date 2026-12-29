// Package memory stores tasks for tests and the first days of a project. The data is gone after a restart.
package memory

import (
	"context"
	"slices"
	"sync"

	"{{module}}/internal/tasks"
)

// Store is safe for use by several goroutines.
type Store struct {
	mu    sync.Mutex
	tasks []tasks.Task
}

var _ tasks.Store = (*Store)(nil)

// Add implements tasks.Store.
func (s *Store) Add(_ context.Context, task tasks.Task) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.tasks = append(s.tasks, task)
	return nil
}

// Update implements tasks.Store.
func (s *Store) Update(_ context.Context, id string, change func(tasks.Task) (tasks.Task, error)) (tasks.Task, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	at := slices.IndexFunc(s.tasks, func(task tasks.Task) bool { return task.ID == id })
	if at < 0 {
		return tasks.Task{}, tasks.ErrNotFound
	}
	changed, err := change(s.tasks[at])
	if err != nil {
		return tasks.Task{}, err
	}
	s.tasks[at] = changed
	return changed, nil
}

// List implements tasks.Store.
func (s *Store) List(context.Context) ([]tasks.Task, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return slices.Clone(s.tasks), nil
}
