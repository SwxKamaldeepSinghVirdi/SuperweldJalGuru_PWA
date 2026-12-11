import { createRoot, type Root } from 'react-dom/client';
import { QueryChatFrame } from './QueryChatFrame';
import '../index.css';
import './frame.css';

/**
 * Standalone entry for the embeddable JalGuru query chat.
 *
 * Mount target: `#chat-bot` (or any element with `[data-jalguru-chat]`).
 * The build is separate from the main SPA build (see vite.chat.config.ts) so
 * `/query` and the rest of the app stay untouched.
 */

const mountedRoots = new WeakMap<HTMLElement, Root>();

function mount(el: HTMLElement): Root | null {
  const existing = mountedRoots.get(el);
  if (existing) return existing;

  const root = createRoot(el);
  root.render(<QueryChatFrame />);
  mountedRoots.set(el, root);
  return root;
}

function unmount(el: HTMLElement): void {
  const root = mountedRoots.get(el);
  if (!root) return;
  root.unmount();
  mountedRoots.delete(el);
}

function autoMount(): void {
  document
    .querySelectorAll<HTMLElement>('#chat-bot, [data-jalguru-chat]')
    .forEach((el) => mount(el));
}

declare global {
  interface Window {
    JalGuruChat?: {
      mount: typeof mount;
      unmount: typeof unmount;
      version: string;
    };
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', autoMount, { once: true });
} else {
  autoMount();
}

window.JalGuruChat = { mount, unmount, version: '1.0.0' };
