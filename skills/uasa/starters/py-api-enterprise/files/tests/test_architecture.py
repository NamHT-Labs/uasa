"""A module is used only through its package. import-linter cannot say that for plain folder names."""

import ast
from pathlib import Path

PACKAGE = "{{nameSnake}}"
SOURCE = Path(__file__).parents[1] / "src" / PACKAGE


def imports_of(path: Path) -> list[str]:
    """The full names that a file imports, with relative imports resolved."""
    parts = [PACKAGE, *path.relative_to(SOURCE).with_suffix("").parts]
    found = []
    for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
        if isinstance(node, ast.Import):
            found += [alias.name for alias in node.names]
        elif isinstance(node, ast.ImportFrom):
            base = parts[: len(parts) - node.level] if node.level else []
            module = [*base, *((node.module or "").split(".") if node.module else [])]
            found += [".".join([*module, alias.name]) for alias in node.names]
    return found


def test_modules_are_used_through_their_package_only() -> None:
    wrong = []
    for path in SOURCE.rglob("*.py"):
        where = path.relative_to(SOURCE).parts
        own = where[1] if where[0] == "modules" and len(where) > 2 else None
        for name in imports_of(path):
            part = name.split(".")
            if part[:2] != [PACKAGE, "modules"] or len(part) < 4 or part[2] == own:
                continue
            # With four parts the last one is a folder or file of the module, or a name its package exports.
            inner = SOURCE.joinpath(*part[1:4])
            if len(part) > 4 or inner.is_dir() or inner.with_suffix(".py").is_file():
                wrong.append(f"{path.relative_to(SOURCE)} imports {name}")
    assert not wrong, "Modules use each other only through their package: " + ", ".join(wrong)
