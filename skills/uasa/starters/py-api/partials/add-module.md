   1. `src/{{nameSnake}}/modules/<name>/_domain`: frozen dataclasses and pure rules. Test in `tests/<name>`, without any setup.
   2. `_application/ports.py`: what the module needs from outside, as `Protocol`. `_application/service.py`: one method per use case, tested with the in-memory adapter.
   3. `_infrastructure`: the adapters behind the ports.
   4. `_http`: Pydantic schemas and the router. A route calls one service method and maps the result.
   5. `__init__.py`: export the router factory and adapters in `__all__`. Include the router in `main.py` and test it with `TestClient`.
