import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["list", "empty", "badge", "stressButton"]

  static STRESS_COUNT = 10_000

  connect() {
    this.setBadge("connecting", "Connecting…", "amber")
    this.stressTestActive = false
    this.receivedCount = 0
  }

  setConnected() {
    if (this.stressTestActive) return
    this.setBadge("connected", "Connected", "green")
  }

  setDisconnected() {
    if (this.stressTestActive) return
    this.setBadge("disconnected", "Disconnected", "amber")
  }

  setRejected() {
    this.setBadge("rejected", "Subscription rejected", "red")
  }


  startStressTest() {
    this.stressTestActive = true
    this.receivedCount = 0
    this.stressStartedAt = performance.now()
    this.setBadge("sending", `0 / ${this.constructor.STRESS_COUNT}`, "amber")
    this.toggleStressButton(true)
  }

  finishStressTest() {
    const elapsedMs = Math.round(performance.now() - this.stressStartedAt)
    const rate = ((this.receivedCount / elapsedMs) * 1000).toFixed(0)
    this.stressTestActive = false
    this.toggleStressButton(false)
    this.setBadge("connected", `${this.receivedCount} msgs · ${elapsedMs}ms · ~${rate}/s`, "green")

    this.emptyTarget?.remove()
    const item = document.createElement("li")
    item.className = "py-3 text-sm border-t border-gray-100"

    const title = document.createElement("p")
    title.className = "font-medium text-gray-900"
    title.textContent = "Stress test complete"

    const message = document.createElement("p")
    message.className = "mt-1 text-gray-600"
    message.textContent = `${this.receivedCount} messages in ${elapsedMs}ms (~${rate}/s)`

    item.append(title, message)
    this.listTarget.prepend(item)
  }

  append(event) {
    const data = event.detail

    if (this.stressTestActive) {
      this.receivedCount++
      const total = this.constructor.STRESS_COUNT

      if (this.hasEmptyTarget) {
        this.emptyTarget.remove()
      }

      if (this.receivedCount % 250 === 0 || this.receivedCount === total) {
        this.setBadge("sending", `${this.receivedCount} / ${total}`, "amber")
      }

      if (this.receivedCount >= total) this.finishStressTest()
      return
    }

    if (this.hasEmptyTarget) {
      this.emptyTarget.remove()
    }
    this.setConnected()

    const item = document.createElement("li")
    item.className = "py-3 text-sm"

    const time = data.at ? new Date(data.at).toLocaleTimeString() : new Date().toLocaleTimeString()
    const text = data.message || JSON.stringify(data)
    const value = data.value != null ? ` · #${data.value}` : ""

    const timeSpan = document.createElement("span")
    timeSpan.className = "font-mono text-xs text-gray-400"
    timeSpan.textContent = time

    const messageP = document.createElement("p")
    messageP.className = "mt-0.5 text-gray-900"
    messageP.textContent = text + value

    item.append(timeSpan, messageP)
    this.listTarget.prepend(item)
  }

  toggleStressButton(disabled) {
    if (this.hasStressButtonTarget) this.stressButtonTarget.disabled = disabled
  }

  setBadge(_state, label, color) {
    this.badgeTarget.textContent = label
    this.badgeTarget.className = "shrink-0 text-xs font-medium px-2.5 py-1 rounded-full"

    const colors = {
      amber: ["bg-amber-100", "text-amber-800"],
      green: ["bg-green-100", "text-green-800"],
      red: ["bg-red-100", "text-red-800"]
    }

    this.badgeTarget.classList.add(...(colors[color] || colors.amber))
  }

}
