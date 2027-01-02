# In production Rails asks this app to answer what no controller did: an unknown address or an unexpected exception.
Rails.application.config.exceptions_app = lambda do |env|
  status = env["PATH_INFO"].delete_prefix("/").to_i
  code, message =
    case status
    when 404 then [ "route_not_found", "There is no such address." ]
    when 500.. then [ "internal_error", "Something went wrong." ]
    else [ "invalid_request", "The request is not valid." ]
    end
  [ status, { "content-type" => "application/json; charset=utf-8" }, [ { error: { code:, message: } }.to_json ] ]
end

# Keeps health checks out of the log. This replaces "/up" of environments/production.rb, which has no route here.
Rails.application.config.silence_healthcheck_path = "/health"
