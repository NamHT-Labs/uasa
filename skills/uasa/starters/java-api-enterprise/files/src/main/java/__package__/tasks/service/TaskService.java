package {{package}}.tasks.service;

import {{package}}.common.exception.AppException;
import {{package}}.common.exception.AppException.Kind;
import {{package}}.tasks.constant.TaskConstants;
import {{package}}.tasks.entity.Task;
import {{package}}.tasks.repository.TaskRepository;
import {{package}}.tasks.validator.TaskValidator;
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
        Task task = Task.create(UUID.randomUUID(), TaskValidator.validTitle(title), clock.instant());
        tasks.save(task);
        return task;
    }

    public Task complete(UUID id) {
        Task completed = tasks.findById(id)
                .orElseThrow(() -> new AppException(Kind.NOT_FOUND, TaskConstants.NOT_FOUND, "There is no such task."))
                .complete(clock.instant());
        tasks.save(completed);
        return completed;
    }

    public List<Task> list() {
        return tasks.list();
    }
}
