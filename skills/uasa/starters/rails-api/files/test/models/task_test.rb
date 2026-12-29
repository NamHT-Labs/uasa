require "test_helper"

class TaskTest < ActiveSupport::TestCase
  test "starts open, with a trimmed title" do
    task = Task.create!(title: "  Write tests ")
    assert_equal "Write tests", task.title
    assert_nil task.completed_at
  end

  test "rejects an empty or too long title" do
    [ "", "   ", nil, "x" * (Task::MAX_TITLE_LENGTH + 1) ].each do |title|
      assert_not Task.new(title:).valid?, "accepted #{title.inspect}"
    end
  end

  test "can be completed once" do
    task = Task.create!(title: "x")
    now = Time.utc(2026, 1, 2)
    task.complete!(now:)
    assert_equal now, task.reload.completed_at

    error = assert_raises(AppError) { task.complete! }
    assert_equal "task_already_completed", error.code
  end
end
