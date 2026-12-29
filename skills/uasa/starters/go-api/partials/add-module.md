   1. `internal/<name>/<thing>.go`: the type and its rules. Table tests next to it.
   2. `internal/<name>/service.go`: the interfaces it needs and a `Service` with one method per use case, tested with the memory adapter.
   3. `internal/<name>/memory`, later `postgres` and the like: the adapters.
   4. `internal/<name>/httpapi`: request and response types, and handlers that call one service method.
   5. Wire it in `internal/app/app.go` and test the endpoints there with `httptest`.
