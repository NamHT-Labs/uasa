package {{package}}.tasks.application;

import {{package}}.tasks.domain.Task;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** What the module needs from a store. Adapters are in infrastructure. */
public interface TaskRepository {

    void save(Task task);

    Optional<Task> findById(UUID id);

    /** Oldest first. */
    List<Task> list();
}
