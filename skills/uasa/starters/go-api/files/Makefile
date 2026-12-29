.PHONY: dev test arch build lint format check

dev:
	go run ./cmd/server

test:
	go test ./...

arch:
	go test -count=1 ./internal/arch

build:
	go build -o bin/server ./cmd/server

lint:
	@unformatted=$$(gofmt -l .); test -z "$$unformatted" || { echo "Run make format:"; echo "$$unformatted"; exit 1; }
	go vet ./...

format:
	gofmt -w .

check: lint test
