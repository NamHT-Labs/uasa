# A failure the caller can expect. The code is part of the API and stays stable.
class AppError < StandardError
  STATUS = { invalid: 422, forbidden: 403, not_found: 404, conflict: 409 }.freeze

  attr_reader :code, :status

  def initialize(kind, code, message)
    super(message)
    @status = STATUS.fetch(kind)
    @code = code
  end
end
