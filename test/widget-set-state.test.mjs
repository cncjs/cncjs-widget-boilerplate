import assert from 'node:assert/strict';
import test from 'node:test';
import { setWidgetState } from '../src/lib/widget.js';

test('sends only boolean widget state fields to the parent', () => {
  const previousWindow = globalThis.window;
  const messages = [];
  globalThis.window = {
    location: { search: '?token=test-token' },
    parent: { postMessage: (...args) => messages.push(args) }
  };
  try {
    setWidgetState({ expanded: false });
    setWidgetState({ fullscreen: true });
    setWidgetState({ expanded: true, fullscreen: false, unrelated: true });
    setWidgetState({ expanded: 'false', fullscreen: null });
    setWidgetState(null);
    assert.deepEqual(messages, [
      [{ token: 'test-token', action: { type: 'widget:setState', payload: { expanded: false } } }, '*'],
      [{ token: 'test-token', action: { type: 'widget:setState', payload: { fullscreen: true } } }, '*'],
      [{ token: 'test-token', action: { type: 'widget:setState', payload: { expanded: true, fullscreen: false } } }, '*']
    ]);
  } finally {
    globalThis.window = previousWindow;
  }
});

test('does not send a message when the widget runs outside an iframe', () => {
  const previousWindow = globalThis.window;
  const window = { location: { search: '?token=test-token' } };
  window.parent = window;
  window.postMessage = () => assert.fail('unexpected message');
  globalThis.window = window;
  try {
    setWidgetState({ fullscreen: true });
  } finally {
    globalThis.window = previousWindow;
  }
});
