.PHONY: dev test arch lint format check

dev:
	uv run uvicorn {{nameSnake}}.main:create_app --factory --reload

test:
	uv run pytest -q

arch:
	uv run lint-imports
	uv run pytest -q tests/test_architecture.py

lint:
	uv run ruff format --check .
	uv run ruff check .
	uv run mypy

format:
	uv run ruff format .
	uv run ruff check --fix .

check: lint arch test
