class StressPingJob < ApplicationJob
  PING_COUNT = 10_000

  def perform
    PING_COUNT.times do |i|
      ActionCable.server.broadcast(
        "notifications",
        {
          id: i + 1,
          message: "Stress ping ##{i + 1} — #{SecureRandom.alphanumeric(16)}",
          value: rand(0..999_999),
          at: Time.current.iso8601(3)
        }
      )
    end
  end
end
