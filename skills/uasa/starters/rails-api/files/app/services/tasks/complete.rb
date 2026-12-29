module Tasks
  # The lock makes two requests at the same moment queue up, so only one of them completes the task.
  class Complete
    def self.call(id) = new.call(id)

    def call(id)
      task = Task.find(id)
      task.with_lock { task.complete! }
      task
    end
  end
end
