class TurboMessageService
  def self.broadcast(message = nil)
    new(message).broadcast_to_all
  end

  def initialize(message = nil)
    @message = message.presence || "Turbo Stream message"
  end

  def broadcast_to_all
    message_data = {
      message: @message,
      at: Time.current.iso8601(3),
      source: "turbo_stream"
    }

    Turbo::StreamsChannel.broadcast_action_to(
      "notifications_turbo_stream",
      action: :prepend,
      target: "dashboard-list",
      partial: "dashboard/turbo_message",
      locals: { message: message_data }
    )
  end
end
