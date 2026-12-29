class Task < ApplicationRecord
  MAX_TITLE_LENGTH = 200

  normalizes :title, with: ->(title) { title.strip }
  validates :title, presence: true, length: { maximum: MAX_TITLE_LENGTH }

  scope :oldest_first, -> { order(:created_at, :id) }

  def complete!(now: Time.current)
    raise AppError.new(:conflict, "task_already_completed", "The task is already completed.") if completed_at

    update!(completed_at: now)
  end
end
