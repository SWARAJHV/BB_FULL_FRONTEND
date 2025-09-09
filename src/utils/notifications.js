// Small helper to show toasts from children
export function showToast(setToast, message, kind = "info") {
  const TOAST_DURATION = 3500;

  // Clear any existing timeout before setting a new one
  if (showToast.timeoutId) {
    clearTimeout(showToast.timeoutId);
  }

  // Show the toast notif
  setToast({ message, kind });



  // Hide after duration
  showToast.timeoutId = setTimeout(() => {
    setToast(null);
    showToast.timeoutId = null; // cleanup
  }, TOAST_DURATION);
}
