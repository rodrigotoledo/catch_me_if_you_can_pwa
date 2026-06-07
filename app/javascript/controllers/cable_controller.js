import { Controller } from "@hotwired/stimulus"
import cable from "cable"

export default class extends Controller {
  static values = { channel: { type: String, default: "NotificationsChannel" } }

  connect() {
    this.subscription = cable.subscriptions.create(this.channelValue, {
      connected: () => {
        this.dispatch("connected", { prefix: "cable" })
      },
      disconnected: () => {
        this.dispatch("disconnected", { prefix: "cable" })
      },
      rejected: () => {
        this.dispatch("rejected", { prefix: "cable" })
      },
      received: (data) => {
        this.dispatch("message", { detail: data, prefix: "cable" })
      }
    })
  }

  disconnect() {
    this.subscription?.unsubscribe()
  }
}
