package {{package}}.tasks.application;

import {{package}}.tasks.domain.Task;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.function.UnaryOperator;

/** What the module needs from a store. Adapters are in infrastructure. */
public interface TaskRepository {

    void save(Task task);

    /**
     * Stores what the change makes of a task, as one atomic step: no other change can come in between (in a database,
     * a locked row or a version column). A change that throws stores nothing. Empty if there is no such task.
     */
    Optional<Task> update(UUID id, UnaryOperator<Task> change);

    /** Oldest first. */
    List<Task> list();
}
