(() => {
  const dialog = document.getElementById('jalguru-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const frame = dialog.querySelector('iframe');
  const external = dialog.querySelector('.jalguru-dialog__external');
  const close = dialog.querySelector('.jalguru-dialog__close');
  let launcher;

  for (const link of document.querySelectorAll('[data-jalguru-launch]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
  }

  // The theme copies its mobile menu after initialization.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest('a[data-jalguru-launch]');
    if (!link) return;
    event.preventDefault();
    if (dialog.open) return;

    if (link.closest('#mobile-menu') && window.jQuery && typeof window.jQuery.sidr === 'function') {
      window.jQuery.sidr('close', 'mobile-menu');
    }

    launcher = link;
    external.href = link.href;
    frame.src = link.href;
    dialog.showModal();
  });

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    frame.removeAttribute('src');
    launcher?.focus({ preventScroll: true });
  });
})();
