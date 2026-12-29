package {{package}}.tasks.entity;

import {{package}}.common.exception.AppException;
import {{package}}.common.exception.AppException.Kind;
import {{package}}.tasks.constant.TaskConstants;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public record Task(UUID id, String title, Instant createdAt, Optional<Instant> completedAt) {

    public static Task create(UUID id, String title, Instant now) {
        return new Task(id, title, now, Optional.empty());
    }

    public Task complete(Instant now) {
        if (completedAt.isPresent()) {
            throw new AppException(Kind.CONFLICT, TaskConstants.ALREADY_COMPLETED, "The task is already completed.");
        }
        return new Task(id, title, createdAt, Optional.of(now));
    }
}
