package {{package}}.tasks.infrastructure;

import {{package}}.tasks.application.TaskRepository;
import {{package}}.tasks.domain.Task;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.UnaryOperator;
import org.springframework.stereotype.Repository;

/** For tests and the first days of a project. The data is gone after a restart. */
@Repository
public class InMemoryTaskRepository implements TaskRepository {

    private final Map<UUID, Task> tasks = Collections.synchronizedMap(new LinkedHashMap<>());

    @Override
    public void save(Task task) {
        tasks.put(task.id(), task);
    }

    @Override
    public Optional<Task> update(UUID id, UnaryOperator<Task> change) {
        // The synchronized map holds its lock while the change runs.
        return Optional.ofNullable(tasks.computeIfPresent(id, (key, task) -> change.apply(task)));
    }

    @Override
    public List<Task> list() {
        synchronized (tasks) {
            return List.copyOf(tasks.values());
        }
    }
}
