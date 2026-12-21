import { useEffect, useRef, useState, type FC } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ExternalLink, MessageSquareText } from 'lucide-react';
import jalguruAvatar from '../assets/images/jalguru-avatar.webp';
import './frame.css';

/**
 * JalGuru launcher for /chat/query.
 *
 * Closed: only a floating "Ask JalGuru" button (the host page supplies the
 * soft branded background).
 *
 * Open: a chat-style panel whose body is an iframe of the real /query form
 * using the existing `?embed=1` mode. The iframe is mounted on first open and
 * kept mounted while closed, so typed text and uploads survive a close/reopen.
 * The panel is non-modal: the page behind stays visible and interactive.
 *
 * The `baseUrl` prop (or `data-jalguru-origin` on the mount element) lets the
 * widget be embedded on a different origin (e.g. WordPress) while the iframe
 * and "Open Website" link point back to the app.
 */
type Props = {
  baseUrl?: string;
  variant?: 'hero' | 'floating';
  isEmbed?: boolean;
};

export const QueryChatFrame: FC<Props> = ({
  baseUrl,
  variant = 'hero',
  isEmbed = false,
}) => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const hasOpenedRef = useRef(false);

  const base = (baseUrl || window.location.origin).replace(/\/+$/, '');

  function openPanel() {
    setMounted(true);
    setOpen(true);
  }

  function closePanel() {
    setOpen(false);
  }

  // Escape closes the panel. Keydown inside the same-origin iframe does not
  // bubble to this document, so listen there too once the frame has loaded.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('keydown', onKeyDown);

    let frameDocument: Document | null = null;
    try {
      frameDocument = frameRef.current?.contentDocument ?? null;
      frameDocument?.addEventListener('keydown', onKeyDown);
    } catch {
      // Cross-origin iframes cannot be inspected; parent handler still works.
    }

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      frameDocument?.removeEventListener('keydown', onKeyDown);
    };
  }, [open, loaded]);

  // Return focus to the launcher after closing (but not on first page load).
  useEffect(() => {
    if (open) {
      hasOpenedRef.current = true;
      return;
    }
    if (hasOpenedRef.current) {
      launcherRef.current?.focus();
    }
  }, [open]);

  // Move focus into the loaded form once the panel is visible.
  useEffect(() => {
    if (!open || !loaded) return;
    const id = window.setTimeout(() => {
      try {
        frameRef.current?.contentWindow?.focus();
      } catch {
        // Cross-document focus can fail in some browsers; ignore.
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [open, loaded]);

  // Lock iframe to exact wrapper pixel dimensions so mobile viewport scaling or
  // WordPress theme rules can never shrink it into a corner.
  useEffect(() => {
    if (!open && !mounted) return;
    const wrap = wrapRef.current;
    const frame = frameRef.current;
    if (!wrap || !frame) return;

    function syncSize() {
      if (!wrap || !frame) return;
      const w = Math.round(wrap.clientWidth);
      const h = Math.round(wrap.clientHeight);
      if (w > 0 && h > 0) {
        frame.setAttribute('width', String(w));
        frame.setAttribute('height', String(h));
        frame.style.setProperty('width', `${w}px`, 'important');
        frame.style.setProperty('height', `${h}px`, 'important');
      }
    }

    syncSize();
    const rafId = window.requestAnimationFrame(syncSize);
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncSize)
        : null;
    ro?.observe(wrap);
    window.addEventListener('resize', syncSize);
    window.addEventListener('orientationchange', syncSize);
    window.visualViewport?.addEventListener('resize', syncSize);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('orientationchange', syncSize);
      window.visualViewport?.removeEventListener('resize', syncSize);
    };
  }, [open, mounted, loaded]);

  const overlay =
    open || mounted ? (
      <div
        className={`jgc-overlay${open ? ' is-open' : ''}`}
        role={open ? 'dialog' : undefined}
        aria-labelledby={open ? 'jgc-title' : undefined}
        aria-hidden={open ? undefined : true}
      >
        <div className="jgc-panel">
          <header className="jgc-panel-head">
            <h2 id="jgc-title" className="jgc-panel-title">
              Ask JalGuru
            </h2>
            <a
              className="jgc-open-link"
              href={`${base}/query`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Open Website</span>
              <ExternalLink className="jgc-open-icon" aria-hidden />
            </a>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close JalGuru"
              className="jgc-close"
            >
              ×
            </button>
          </header>

          <div ref={wrapRef} className="jgc-frame-wrap">
            {!loaded && (
              <div className="jgc-frame-loading" aria-live="polite">
                <span className="jgc-spinner" aria-hidden />
                <span>Loading Ask JalGuru…</span>
              </div>
            )}
            <iframe
              ref={frameRef}
              src={`${base}/query?embed=1`}
              title="JalGuru wastewater treatment assistant"
              className="jgc-frame"
              style={{
                position: 'absolute',
                inset: 0,
                maxWidth: 'none',
                maxHeight: 'none',
                aspectRatio: 'auto',
                border: 0,
              }}
              allow="camera; microphone; clipboard-write"
              onLoad={() => setLoaded(true)}
            />
          </div>
        </div>
      </div>
    ) : null;

  return (
    <>
      {variant === 'hero' ? (
        <button
          ref={launcherRef}
          type="button"
          onClick={openPanel}
          aria-label="Ask JalGuru — Open water treatment assistant chat"
          className={`jgc-hero-card${isEmbed ? ' is-embed' : ''}`}
        >
          <span className="jgc-hero-avatar-wrap">
            <img
              src={`${base}${jalguruAvatar}`}
              alt=""
              width={64}
              height={64}
              className="jgc-hero-avatar"
            />
            <span className="jgc-hero-avatar-dot" aria-hidden />
          </span>

          <span className="jgc-hero-body">
            <span className="jgc-hero-title">Ask JalGuru</span>
            <span className="jgc-hero-subtitle">
              Your Water Treatment Assistant
            </span>
            <span className="jgc-hero-actions">
              <span className="jgc-hero-status">
                <span className="jgc-hero-status-dot" aria-hidden />
                <span>Online</span>
              </span>
              <span className="jgc-hero-cta">
                <span>Chat Now</span>
                <ArrowRight className="jgc-hero-cta-icon" aria-hidden />
              </span>
            </span>
          </span>
        </button>
      ) : (
        !open && (
          <button
            ref={launcherRef}
            type="button"
            onClick={openPanel}
            aria-label="Open Ask JalGuru query chat"
            className="jgc-launcher"
          >
            <img
              src={`${base}${jalguruAvatar}`}
              alt=""
              width={36}
              height={36}
              className="jgc-launcher-avatar"
            />
            <span className="jgc-launcher-label">
              <MessageSquareText className="jgc-launcher-icon" aria-hidden />
              <span>Ask JalGuru</span>
            </span>
          </button>
        )
      )}

      {overlay && createPortal(overlay, document.body)}
    </>
  );
};
