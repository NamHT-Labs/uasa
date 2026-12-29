package {{package}}.tasks.mapper;

import {{package}}.tasks.dto.response.TaskListResponse;
import {{package}}.tasks.dto.response.TaskResponse;
import {{package}}.tasks.entity.Task;
import java.util.List;

public final class TaskMapper {

    private TaskMapper() {}

    public static TaskResponse toResponse(Task task) {
        return new TaskResponse(task.id(), task.title(), task.createdAt(), task.completedAt().orElse(null));
    }

    public static TaskListResponse toListResponse(List<Task> tasks) {
        return new TaskListResponse(tasks.stream().map(TaskMapper::toResponse).toList());
    }
}
