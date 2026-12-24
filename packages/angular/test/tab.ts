import { server, userEvent } from 'vitest/browser';

/** Moves focus on by keyboard. Safari's Tab skips buttons and links unless Option is held. */
export function tab() {
  return userEvent.keyboard(
    server.browser === 'webkit' ? '{Alt>}{Tab}{/Alt}' : '{Tab}'
  );
}
