package {{package}}.tasks.repository;

import {{package}}.tasks.entity.Task;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** What the module needs from a store. */
public interface TaskRepository {

    void save(Task task);

    Optional<Task> findById(UUID id);

    /** Oldest first. */
    List<Task> list();
}
