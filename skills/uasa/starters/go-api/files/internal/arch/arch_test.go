package arch

import (
	"go/parser"
	"go/token"
	"io/fs"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"testing"
)

const module = "{{module}}/"

// Folders of internal that are not a feature.
var special = []string{"app", "arch", "config", "platform"}

// feature splits internal/tasks/memory into "tasks" and "memory". The name is empty for other packages.
func feature(pkg string) (name, adapter string) {
	rest, ok := strings.CutPrefix(pkg, "internal/")
	if !ok {
		return "", ""
	}
	name, adapter, _ = strings.Cut(rest, "/")
	if slices.Contains(special, name) {
		return "", ""
	}
	return name, adapter
}

// What the top package of a feature may import from this module, besides the top packages of other features.
const shared = "internal/platform/apperr"

// broken returns the rule that the import breaks, or nothing. Change it together with docs/ARCHITECTURE.md.
func broken(from, imported string) string {
	name, adapter := feature(from)
	target, isLocal := strings.CutPrefix(imported, module)
	rules := name != "" && adapter == ""
	const onlyThese = "rules use only the standard library, platform/apperr and other features"
	if !isLocal {
		// Only the path of a module outside the standard library starts with a domain.
		domain, _, _ := strings.Cut(imported, "/")
		switch {
		case !rules:
			return ""
		case imported == "net/http" || strings.HasPrefix(imported, "net/http/") || strings.HasPrefix(imported, "database/"):
			return "rules know no HTTP and no database"
		case strings.Contains(domain, "."):
			return onlyThese
		}
		return ""
	}

	other, otherAdapter := feature(target)
	switch {
	case other == "":
		if name != "" && target == "internal/app" {
			return "features do not know the application"
		}
		if rules && target != shared {
			return onlyThese
		}
		return ""
	case strings.HasPrefix(from, "internal/platform") || from == "internal/config":
		return "platform code does not know the features"
	case name == "" || otherAdapter == "":
		return ""
	case name != other:
		return "use another feature only through its top package"
	case adapter == "":
		return "rules know no adapter"
	case !strings.HasPrefix(otherAdapter+"/", adapter+"/"):
		return "adapters do not know each other"
	}
	return ""
}

func TestImports(t *testing.T) {
	root := filepath.Join("..", "..")
	checked := 0
	err := filepath.WalkDir(root, func(path string, entry fs.DirEntry, err error) error {
		if err != nil || entry.IsDir() || !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
			return err
		}
		file, err := parser.ParseFile(token.NewFileSet(), path, nil, parser.ImportsOnly)
		if err != nil {
			return err
		}
		relative, err := filepath.Rel(root, path)
		if err != nil {
			return err
		}
		checked++
		relative = filepath.ToSlash(relative)
		for _, spec := range file.Imports {
			imported, err := strconv.Unquote(spec.Path.Value)
			if err != nil {
				return err
			}
			if rule := broken(filepath.ToSlash(filepath.Dir(relative)), imported); rule != "" {
				t.Errorf("%s imports %s: %s", relative, imported, rule)
			}
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	if checked == 0 {
		t.Fatal("no file was checked")
	}
}
