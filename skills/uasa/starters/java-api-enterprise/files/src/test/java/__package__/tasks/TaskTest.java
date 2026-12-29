package {{package}}.tasks;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import {{package}}.common.exception.AppException;
import {{package}}.tasks.constant.TaskConstants;
import {{package}}.tasks.entity.Task;
import {{package}}.tasks.validator.TaskValidator;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class TaskTest {

    private static final Instant NOW = Instant.parse("2026-01-02T00:00:00Z");
    private static final Instant LATER = NOW.plusSeconds(60);

    @Test
    void aTitleIsTrimmed() {
        assertThat(TaskValidator.validTitle("  Write tests ")).isEqualTo("Write tests");
    }

    @ParameterizedTest
    @ValueSource(ints = {0, TaskConstants.MAX_TITLE_LENGTH + 1})
    void rejectsAnEmptyOrTooLongTitle(int length) {
        assertThatExceptionOfType(AppException.class)
                .isThrownBy(() -> TaskValidator.validTitle("x".repeat(length)))
                .satisfies(error -> assertThat(error.code()).isEqualTo(TaskConstants.TITLE_INVALID));
    }

    @Test
    void canBeCompletedOnce() {
        Task completed = Task.create(new UUID(0, 1), "x", NOW).complete(LATER);
        assertThat(completed.completedAt()).contains(LATER);
        assertThatExceptionOfType(AppException.class)
                .isThrownBy(() -> completed.complete(LATER))
                .satisfies(error -> assertThat(error.code()).isEqualTo(TaskConstants.ALREADY_COMPLETED));
    }
}
