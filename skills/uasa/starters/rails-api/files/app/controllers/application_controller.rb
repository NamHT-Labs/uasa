class ApplicationController < ActionController::API
  rescue_from AppError do |error|
    render_error(error.status, error.code, error.message)
  end

  rescue_from ActiveRecord::RecordNotFound do |error|
    name = error.model.to_s.underscore
    render_error(404, "#{name}_not_found", "There is no such #{name.humanize(capitalize: false)}.")
  end

  rescue_from ActiveRecord::RecordInvalid do |error|
    details = error.record.errors.map { |problem| { path: problem.attribute, message: problem.message } }
    render_error(422, "#{error.record.model_name.singular}_invalid", "The record is not valid.", details)
  end

  rescue_from ActionController::ParameterMissing, ActionDispatch::Http::Parameters::ParseError do
    render_error(400, "invalid_request", "The request is not valid.")
  end

  private

  def render_error(status, code, message, details = nil)
    render json: { error: { code:, message:, details: }.compact }, status:
  end
end
