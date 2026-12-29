class CreateTasks < ActiveRecord::Migration[8.1]
  def change
    create_table :tasks do |t|
      t.string :title, null: false, limit: 200
      t.datetime :completed_at

      t.timestamps
    end
  end
end
