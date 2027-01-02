package {{package}}.tasks;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import {{package}}.tasks.application.TaskService;
import {{package}}.tasks.domain.Task;
import {{package}}.tasks.infrastructure.InMemoryTaskRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;

class TaskServiceTest {

    private static final Instant NOW = Instant.parse("2026-01-02T00:00:00Z");

    @Test
    void twoRequestsAtOnceCompleteATaskOnlyOnce() throws Exception {
        var tasks = new InMemoryTaskRepository();
        var id = new UUID(0, 1);
        tasks.save(Task.create(id, "x", NOW));
        // The clock is read between loading and storing. Each request waits there a moment for the other one.
        var arrived = new CountDownLatch(2);
        Clock clock = mock(Clock.class);
        when(clock.instant()).thenAnswer(call -> {
            arrived.countDown();
            arrived.await(200, TimeUnit.MILLISECONDS);
            return NOW;
        });
        var service = new TaskService(tasks, clock);

        try (var requests = Executors.newFixedThreadPool(2)) {
            Callable<Task> complete = () -> service.complete(id);
            assertThat(requests.invokeAll(List.of(complete, complete)))
                    .extracting(Future::state)
                    .containsExactlyInAnyOrder(Future.State.SUCCESS, Future.State.FAILED);
        }
    }
}
