require "test_helper"

class TasksApiTest < ActionDispatch::IntegrationTest
  test "creates, lists and completes a task" do
    post tasks_path, params: { title: "Write tests" }, as: :json
    assert_response :created
    id = response.parsed_body["id"]

    post complete_task_path(id)
    assert_response :ok
    assert_not_nil response.parsed_body["completed_at"]
    completed = response.parsed_body

    get tasks_path
    assert_equal [ completed ], response.parsed_body["items"]

    post complete_task_path(id)
    assert_error 409, "task_already_completed"
  end

  test "failures have a stable code" do
    post tasks_path, params: {}, as: :json
    assert_error 400, "invalid_request"

    post tasks_path, params: "{bad", headers: { "Content-Type" => "application/json" }
    assert_error 400, "invalid_request"

    post tasks_path, params: { title: "x" * 201 }, as: :json
    assert_error 422, "task_invalid"

    post complete_task_path(0)
    assert_error 404, "task_not_found"
  end

  private

  def assert_error(status, code)
    assert_response status
    assert_equal code, response.parsed_body.dig("error", "code")
  end
end
