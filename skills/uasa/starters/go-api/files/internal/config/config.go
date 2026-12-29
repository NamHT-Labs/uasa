// Package config reads the environment once, at the start.
package config

import (
	"fmt"
	"log/slog"
)

// Config holds every setting of the server.
type Config struct {
	Addr     string
	LogLevel slog.Level
}

// FromEnv names the wrong variable instead of letting the server fail later.
func FromEnv(getenv func(string) string) (Config, error) {
	cfg := Config{Addr: "127.0.0.1:8080", LogLevel: slog.LevelInfo}
	if addr := getenv("ADDR"); addr != "" {
		cfg.Addr = addr
	}
	if level := getenv("LOG_LEVEL"); level != "" {
		if err := cfg.LogLevel.UnmarshalText([]byte(level)); err != nil {
			return Config{}, fmt.Errorf("LOG_LEVEL: %w", err)
		}
	}
	return cfg, nil
}
