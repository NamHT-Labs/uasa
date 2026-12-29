Rails.application.routes.draw do
  get "health" => "rails/health#show", as: :rails_health_check

  resources :tasks, only: %i[index create] do
    post :complete, on: :member
  end
end
