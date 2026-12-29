package {{package}}.tasks.controller;

import {{package}}.common.constant.ApiPaths;
import {{package}}.tasks.dto.request.CreateTaskRequest;
import {{package}}.tasks.dto.response.TaskListResponse;
import {{package}}.tasks.dto.response.TaskResponse;
import {{package}}.tasks.mapper.TaskMapper;
import {{package}}.tasks.service.TaskService;
import jakarta.validation.Valid;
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
@RequestMapping(ApiPaths.TASKS)
class TaskController {

    private final TaskService service;

    TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    TaskListResponse list() {
        return TaskMapper.toListResponse(service.list());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    TaskResponse create(@Valid @RequestBody CreateTaskRequest request) {
        return TaskMapper.toResponse(service.create(request.title()));
    }

    @PostMapping("/{id}/complete")
    TaskResponse complete(@PathVariable("id") UUID id) {
        return TaskMapper.toResponse(service.complete(id));
    }
}
