(() => {
  const button = document.getElementById('editor-settings-toggle');
  const popover = document.getElementById('editor-settings-popover');
  const picker = document.getElementById('code-theme-select');
  if (!button || !popover || !picker) return;

  const storageKey = 'trinh-mo-phong-code-theme';
  const themeIds = new Set(Array.from(picker.options, (option) => option.value));
  let closeTimer = 0;

  const applyTheme = (themeId, persist = false) => {
    const nextTheme = themeIds.has(themeId) ? themeId : 'dracula';
    document.documentElement.dataset.codeTheme = nextTheme;
    picker.value = nextTheme;
    if (persist) {
      try {
        localStorage.setItem(storageKey, nextTheme);
      } catch {
        // Theme still applies for this page when storage is unavailable.
      }
    }
  };

  const closeSettings = (restoreFocus = false) => {
    popover.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (button.getAttribute('aria-expanded') === 'false') popover.hidden = true;
    }, 190);
    if (restoreFocus) button.focus();
  };

  button.addEventListener('click', () => {
    const isOpening = button.getAttribute('aria-expanded') !== 'true';
    window.clearTimeout(closeTimer);
    if (isOpening) {
      popover.hidden = false;
      requestAnimationFrame(() => popover.classList.add('is-open'));
    } else {
      closeSettings();
    }
    button.setAttribute('aria-expanded', String(isOpening));
    if (isOpening) picker.focus();
  });

  picker.addEventListener('change', () => applyTheme(picker.value, true));

  document.addEventListener('pointerdown', (event) => {
    if (!popover.hidden && !event.target.closest('.settings-control')) closeSettings();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !popover.hidden) closeSettings(true);
  });

  let savedTheme = 'dracula';
  try {
    savedTheme = localStorage.getItem(storageKey) || savedTheme;
  } catch {
    // Keep Dracula as the default when storage is unavailable.
  }
  applyTheme(savedTheme);
})();
