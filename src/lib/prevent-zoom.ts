const zoomKeys = ["+", "=", "-", "_"];

function isZoomKeyHeld(event: WheelEvent | KeyboardEvent) {
  return event.ctrlKey ? true : event.metaKey;
}

function stopWheelZoom(event: WheelEvent) {
  // A trackpad pinch arrives as a wheel event with Ctrl held down.
  if (isZoomKeyHeld(event)) event.preventDefault();
}

function stopKeyZoom(event: KeyboardEvent) {
  if (isZoomKeyHeld(event) && zoomKeys.includes(event.key))
    event.preventDefault();
}

function stopGesture(event: Event) {
  event.preventDefault();
}

export function preventZoom() {
  window.addEventListener("wheel", stopWheelZoom, { passive: false });
  window.addEventListener("keydown", stopKeyZoom);
  // Only Safari sends this one, for a trackpad pinch.
  window.addEventListener("gesturestart", stopGesture);

  return () => {
    window.removeEventListener("wheel", stopWheelZoom);
    window.removeEventListener("keydown", stopKeyZoom);
    window.removeEventListener("gesturestart", stopGesture);
  };
}
