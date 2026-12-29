class TaskSerializer
  def initialize(task)
    @task = task
  end

  def as_json(*)
    {
      id: @task.id,
      title: @task.title,
      created_at: @task.created_at.iso8601(3),
      completed_at: @task.completed_at&.iso8601(3)
    }
  end
end
