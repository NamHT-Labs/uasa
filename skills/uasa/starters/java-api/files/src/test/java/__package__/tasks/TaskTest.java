package {{package}}.tasks;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import {{package}}.shared.AppException;
import {{package}}.tasks.domain.Task;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class TaskTest {

    private static final Instant NOW = Instant.parse("2026-01-02T00:00:00Z");
    private static final Instant LATER = NOW.plusSeconds(60);

    private static Task create(String title) {
        return Task.create(new UUID(0, 1), title, NOW);
    }

    @Test
    void startsOpenWithATrimmedTitle() {
        Task task = create("  Write tests ");
        assertThat(task.title()).isEqualTo("Write tests");
        assertThat(task.createdAt()).isEqualTo(NOW);
        assertThat(task.completedAt()).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(ints = {0, Task.MAX_TITLE_LENGTH + 1})
    void rejectsAnEmptyOrTooLongTitle(int length) {
        assertThatExceptionOfType(AppException.class)
                .isThrownBy(() -> create("x".repeat(length)))
                .satisfies(error -> assertThat(error.code()).isEqualTo("task_title_invalid"));
    }

    @Test
    void canBeCompletedOnce() {
        Task completed = create("x").complete(LATER);
        assertThat(completed.completedAt()).contains(LATER);
        assertThatExceptionOfType(AppException.class)
                .isThrownBy(() -> completed.complete(LATER))
                .satisfies(error -> assertThat(error.code()).isEqualTo("task_already_completed"));
    }
}
