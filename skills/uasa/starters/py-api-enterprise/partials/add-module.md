   1. `src/{{nameSnake}}/modules/<name>/entities` and `constants.py`: frozen dataclasses with their rules, limits and error codes. Test in `tests/<name>`.
   2. `repositories`: the interface as `Protocol`, and an in-memory implementation. List the interface in the `ignored_imports` of `pyproject.toml`.
   3. `validators` and `services`: one method per use case; input rules in the validator.
   4. `dto` and `mappers`: Pydantic models of the wire, and the translation from the entity.
   5. `controllers`: the router; one service call per route.
   6. `__init__.py`: export the router factory and what others need in `__all__`. Include the router in `main.py`. Create only the folders that get a file.
