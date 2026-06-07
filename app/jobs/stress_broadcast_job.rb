class StressBroadcastJob < ApplicationJob
  queue_as :default

  def perform(count = 10_000)
    count.times do |i|
      ActionCable.server.broadcast(
        "notifications",
        {
          message: "Stress test message",
          value: i + 1,
          at: Time.current.iso8601(3)
        }
      )
    end
  end
end
