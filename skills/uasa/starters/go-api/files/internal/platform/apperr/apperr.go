// Package apperr describes failures the caller can expect.
package apperr

// Kind says what went wrong in general; httpx maps it to a status.
type Kind int

// The kinds of expected failures.
const (
	Invalid Kind = iota + 1
	Forbidden
	NotFound
	Conflict
)

// Error is an expected failure. Code is part of the API and stays stable.
type Error struct {
	Kind    Kind
	Code    string
	Message string
}

func (e *Error) Error() string { return e.Message }

// New returns an expected failure.
func New(kind Kind, code, message string) *Error {
	return &Error{Kind: kind, Code: code, Message: message}
}
