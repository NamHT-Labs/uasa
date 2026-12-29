package config

import (
	"strings"
	"testing"
)

func TestFromEnv(t *testing.T) {
	cfg, err := FromEnv(func(string) string { return "" })
	if err != nil || cfg.Addr == "" {
		t.Fatalf("defaults: %+v, %v", cfg, err)
	}
	_, err = FromEnv(func(key string) string { return map[string]string{"LOG_LEVEL": "loud"}[key] })
	if err == nil || !strings.Contains(err.Error(), "LOG_LEVEL") {
		t.Fatalf("a wrong level should name the variable, got %v", err)
	}
}
