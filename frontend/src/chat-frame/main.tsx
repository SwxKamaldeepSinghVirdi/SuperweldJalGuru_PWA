import { createRoot, type Root } from 'react-dom/client';
import { QueryChatFrame } from './QueryChatFrame';
import './frame.css';

/**
 * Standalone entry for the embeddable JalGuru query chat.
 *
 * Mount target: `#chat-bot` (or any element with `[data-jalguru-chat]`).
 * The build is separate from the main SPA build (see vite.chat.config.ts) so
 * `/query` and the rest of the app stay untouched.
 *
 * Cross-origin embed: the host page can set `data-jalguru-origin` on the mount
 * element, or set `window.JalGuruChatConfig = { origin: "https://..." }`
 * before the script loads. This base URL is used for the iframe and the
 * "Open Website" link so they resolve to the app, not the host page.
 */

interface JalGuruChatConfig {
  origin?: string;
}

declare global {
  interface Window {
    JalGuruChatConfig?: JalGuruChatConfig;
  }
}

const mountedRoots = new WeakMap<HTMLElement, Root>();

function resolveBase(el: HTMLElement): string {
  const configured =
    el.dataset.jalguruOrigin || window.JalGuruChatConfig?.origin || '';
  return (configured || window.location.origin).replace(/\/+$/, '');
}

function resolveVariant(el: HTMLElement): 'hero' | 'floating' {
  return el.dataset.jalguruVariant === 'floating' ? 'floating' : 'hero';
}

function mount(el: HTMLElement): Root | null {
  const existing = mountedRoots.get(el);
  if (existing) return existing;

  const isEmbed = Boolean(
    el.dataset.jalguruOrigin || window.JalGuruChatConfig?.origin,
  );
  const root = createRoot(el);
  root.render(
    <QueryChatFrame
      baseUrl={resolveBase(el)}
      variant={resolveVariant(el)}
      isEmbed={isEmbed}
    />,
  );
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
