package {{package}}.tasks.dto.request;

import jakarta.validation.constraints.NotNull;

public record CreateTaskRequest(@NotNull String title) {}
