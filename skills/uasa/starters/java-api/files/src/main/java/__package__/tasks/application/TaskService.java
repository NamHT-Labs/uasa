package {{package}}.tasks.application;

import {{package}}.shared.AppException;
import {{package}}.shared.AppException.Kind;
import {{package}}.tasks.domain.Task;
import java.time.Clock;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class TaskService {

    private final TaskRepository tasks;
    private final Clock clock;

    public TaskService(TaskRepository tasks, Clock clock) {
        this.tasks = tasks;
        this.clock = clock;
    }

    public Task create(String title) {
        Task task = Task.create(UUID.randomUUID(), title, clock.instant());
        tasks.save(task);
        return task;
    }

    public Task complete(UUID id) {
        return tasks.update(id, task -> task.complete(clock.instant()))
                .orElseThrow(() -> new AppException(Kind.NOT_FOUND, "task_not_found", "There is no such task."));
    }

    public List<Task> list() {
        return tasks.list();
    }
}
