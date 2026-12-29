package {{package}}.tasks.web;

import {{package}}.tasks.application.TaskService;
import {{package}}.tasks.domain.Task;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/tasks")
class TaskController {

    record CreateTaskRequest(@NotNull String title) {}

    record TaskListResponse(List<TaskResponse> items) {}

    record TaskResponse(UUID id, String title, Instant createdAt, Instant completedAt) {
        static TaskResponse of(Task task) {
            return new TaskResponse(task.id(), task.title(), task.createdAt(), task.completedAt().orElse(null));
        }
    }

    private final TaskService service;

    TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    TaskListResponse list() {
        return new TaskListResponse(service.list().stream().map(TaskResponse::of).toList());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    TaskResponse create(@Valid @RequestBody CreateTaskRequest request) {
        return TaskResponse.of(service.create(request.title()));
    }

    @PostMapping("/{id}/complete")
    TaskResponse complete(@PathVariable("id") UUID id) {
        return TaskResponse.of(service.complete(id));
    }
}
