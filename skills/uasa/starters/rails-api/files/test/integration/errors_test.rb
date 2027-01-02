require "test_helper"

# What no controller answers. config/initializers/api.rb does.
class ErrorsTest < ActionDispatch::IntegrationTest
  test "an unknown address and a wrong method have the usual body" do
    as_in_production do
      get "/nothing"
      assert_error 404, "route_not_found"

      delete tasks_path
      assert_error 404, "route_not_found"
    end
  end

  test "an unexpected exception does not show its text" do
    with_routing do |routes|
      routes.draw { get "boom" => ->(_env) { raise "secret detail" } }
      as_in_production { get "/boom" }

      assert_error 500, "internal_error"
      assert_not_includes response.body, "secret detail"
    end
  end

  test "the health check does not fill the log" do
    assert_equal rails_health_check_path, Rails.application.config.silence_healthcheck_path
  end

  private

  # Tests show a debug page instead of what a client gets.
  def as_in_production
    env = Rails.application.env_config
    before = env.dup
    env.merge!("action_dispatch.show_exceptions" => :all, "action_dispatch.show_detailed_exceptions" => false)
    yield
  ensure
    env.merge!(before)
  end

  def assert_error(status, code)
    assert_response status
    assert_equal "application/json", response.media_type
    assert_equal code, response.parsed_body.dig("error", "code")
  end
end
