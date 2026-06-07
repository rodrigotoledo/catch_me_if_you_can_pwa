import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["throughput", "total", "latency", "timestamp"]

  connect() {
    this.messageCount = 0
    this.lastReset = Date.now()
    this.updateInterval = setInterval(() => this.updateMetrics(), 1000)

    // Listen to cable messages
    document.addEventListener("cable:message", (e) => {
      this.messageCount++
    })
  }

  disconnect() {
    clearInterval(this.updateInterval)
  }

  updateMetrics() {
    const now = Date.now()
    const elapsedMs = now - this.lastReset
    const elapsedSecs = elapsedMs / 1000

    // Throughput: mensagens por segundo
    const throughput = (this.messageCount / elapsedSecs).toFixed(0)
    this.throughputTarget.textContent = throughput

    // Total de mensagens
    this.totalTarget.textContent = this.messageCount

    // Timestamp
    const time = new Date().toLocaleTimeString()
    this.timestampTarget.textContent = time

    // Latency (simulado - ideal seria medir real)
    const latency = (Math.random() * 50 + 10).toFixed(0)
    this.latencyTarget.textContent = `${latency}ms`
  }
}
