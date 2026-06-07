# AnyCable configuration
# ActionCable broadcasts via Redis so AnyCable-Go can receive them

Rails.application.configure do
  config.action_cable.adapter = :redis
  config.action_cable.redis = {
    url: ENV.fetch("REDIS_URL") { "redis://localhost:6379/1" }
  }
end
