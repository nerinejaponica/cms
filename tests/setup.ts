import '@testing-library/jest-dom/vitest'

class VisibleIntersectionObserver {
  private connected = true

  constructor(private callback: IntersectionObserverCallback) {}

  observe(target: Element) {
    queueMicrotask(() => {
      if (!this.connected) return

      const entry = { isIntersecting: true, target } as IntersectionObserverEntry
      this.callback([entry], this as unknown as IntersectionObserver)
    })
  }

  disconnect() {
    this.connected = false
  }
}

globalThis.IntersectionObserver =
  VisibleIntersectionObserver as unknown as typeof IntersectionObserver

HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true
}
HTMLDialogElement.prototype.close = function close() {
  this.open = false
}
