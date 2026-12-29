class TasksController < ApplicationController
  def index
    render json: { items: Task.oldest_first.map { |task| TaskSerializer.new(task) } }
  end

  def create
    task = Task.create!(title: params.expect(:title))
    render json: TaskSerializer.new(task), status: :created
  end

  def complete
    render json: TaskSerializer.new(Tasks::Complete.call(params.expect(:id)))
  end
end
