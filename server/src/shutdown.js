let performShutdown = null;

export function initShutdown(handler) {
  performShutdown = handler;
}

export function triggerShutdown() {
  setTimeout(() => {
    if (performShutdown) {
      performShutdown();
      return;
    }
    process.exit(0);
  }, 100);
}
