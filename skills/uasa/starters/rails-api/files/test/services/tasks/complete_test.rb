require "test_helper"

class Tasks::CompleteTest < ActiveSupport::TestCase
  # Each thread needs its own connection, so the test cannot run inside a transaction.
  self.use_transactional_tests = false
  teardown { Task.delete_all }

  test "only one of two requests at the same moment completes a task" do
    id = Task.create!(title: "x").id
    # Waits after each read of the task, so that without the lock both requests would read an open one.
    slow_read = ->(*) { sleep 0.1 }

    results = ActiveSupport::Notifications.subscribed(slow_read, "instantiation.active_record") do
      Array.new(2) do
        Thread.new do
          Task.connection_pool.with_connection do
            Tasks::Complete.call(id)
            "completed"
          rescue AppError => error
            error.code
          end
        end
      end.map(&:value)
    end

    assert_equal %w[completed task_already_completed], results.sort
  end
end
