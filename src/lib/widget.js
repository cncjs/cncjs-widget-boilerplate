export function setWidgetState(state = {}) {
  const { expanded, fullscreen } = { ...state };
  const payload = {};
  if (typeof expanded === 'boolean') {
    payload.expanded = expanded;
  }
  if (typeof fullscreen === 'boolean') {
    payload.fullscreen = fullscreen;
  }
  if (Object.keys(payload).length === 0 || window.parent === window) {
    return;
  }

  const token = new URLSearchParams(window.location.search).get('token');
  window.parent.postMessage({
    token,
    action: { type: 'widget:setState', payload }
  }, '*');
}
