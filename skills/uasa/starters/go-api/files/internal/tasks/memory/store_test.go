package memory

import (
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"{{module}}/internal/tasks"
)

func TestOnlyOneOfManyCompletesATask(t *testing.T) {
	service := tasks.NewService(&Store{}, time.Now, func() string { return "a" })
	if _, err := service.Create(t.Context(), "x"); err != nil {
		t.Fatal(err)
	}
	var completed atomic.Int32
	var group sync.WaitGroup
	for range 50 {
		group.Go(func() {
			if _, err := service.Complete(t.Context(), "a"); err == nil {
				completed.Add(1)
			}
		})
	}
	group.Wait()
	if got := completed.Load(); got != 1 {
		t.Errorf("completed %d times", got)
	}
}
