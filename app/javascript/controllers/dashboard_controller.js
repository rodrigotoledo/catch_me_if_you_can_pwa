import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["list", "empty", "badge", "stressButton"]
  static values = {
    stressPingUrl: String,
    pingUrl: String
  }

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

  async stressPing(event) {
    event.preventDefault()
    if (this.stressTestActive) return

    this.startStressTest()

    try {
      const response = await fetch(this.stressPingUrlValue, {
        method: "POST",
        headers: this.requestHeaders()
      })

      if (!response.ok) throw new Error(`HTTP ${response.status}`)
    } catch (error) {
      this.stressTestActive = false
      this.setBadge("rejected", `Failed: ${error.message}`, "red")
      this.toggleStressButton(false)
    }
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
    item.innerHTML = `
      <p class="font-medium text-gray-900">Stress test complete</p>
      <p class="mt-1 text-gray-600">${this.receivedCount} messages in ${elapsedMs}ms (~${rate}/s)</p>
    `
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

    item.innerHTML = `
      <span class="font-mono text-xs text-gray-400">${time}</span>
      <p class="mt-0.5 text-gray-900">${this.escapeHtml(text)}${this.escapeHtml(value)}</p>
    `

    this.listTarget.prepend(item)
  }

  toggleStressButton(disabled) {
    if (this.hasStressButtonTarget) this.stressButtonTarget.disabled = disabled
  }

  requestHeaders() {
    const token = document.querySelector('meta[name="csrf-token"]')?.content
    return {
      "X-CSRF-Token": token,
      Accept: "application/json"
    }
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

  escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
  }
}
