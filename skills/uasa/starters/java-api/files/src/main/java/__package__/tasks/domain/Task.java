package {{package}}.tasks.domain;

import {{package}}.shared.AppException;
import {{package}}.shared.AppException.Kind;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public record Task(UUID id, String title, Instant createdAt, Optional<Instant> completedAt) {

    public static final int MAX_TITLE_LENGTH = 200;

    public Task {
        title = title.strip();
        if (title.isEmpty() || title.length() > MAX_TITLE_LENGTH) {
            throw new AppException(
                    Kind.INVALID, "task_title_invalid", "A title has 1 to " + MAX_TITLE_LENGTH + " characters.");
        }
    }

    public static Task create(UUID id, String title, Instant now) {
        return new Task(id, title, now, Optional.empty());
    }

    public Task complete(Instant now) {
        if (completedAt.isPresent()) {
            throw new AppException(Kind.CONFLICT, "task_already_completed", "The task is already completed.");
        }
        return new Task(id, title, createdAt, Optional.of(now));
    }
}
