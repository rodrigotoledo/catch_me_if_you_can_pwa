class DashboardController < ApplicationController
  def index
  end

  def ping
    ActionCable.server.broadcast(
      "notifications",
      {
        message: params[:message].presence || "Dashboard ping",
        at: Time.current.iso8601(3)
      }
    )

    head :ok
  end

  def stress_ping
    StressBroadcastJob.perform_later(10_000)
    head :ok
  end

  def turbo_message
    TurboMessageService.broadcast(params[:message])
    head :ok
  end
end
