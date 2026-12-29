package {{package}}.tasks.dto.response;

import java.time.Instant;
import java.util.UUID;

public record TaskResponse(UUID id, String title, Instant createdAt, Instant completedAt) {}
