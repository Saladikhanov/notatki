// Copy control for code blocks (FR-015). Page script for post pages: no network, no dependencies.
// Adds a button to every figure.code, copies the exact text of its <code>, and announces the result
// in one shared status region. Without the clipboard API it selects the code and says how to copy.
const root = document.querySelector<HTMLElement>('[data-code-strings]');

// Two flat line icons, drawn here so the page loads nothing extra. currentColor follows the theme.
const svg = (paths: string) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
const copyIcon = svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>');
const doneIcon = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>');

if (root) {
  const { copy = 'Copy', copied = 'Copied', manual = 'Press Ctrl+C to copy' } = root.dataset;
  const status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  root.append(status);

  document.querySelectorAll<HTMLElement>('figure.code').forEach((figure) => {
    const pre = figure.querySelector('pre');
    const code = pre?.querySelector('code');
    if (!pre || !code) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code__copy';
    button.innerHTML = copyIcon;
    // The icon has no text, so the name is set here: the word, then the file name to tell blocks apart.
    button.setAttribute('aria-label', `${copy} ${pre.getAttribute('aria-label') ?? ''}`.trim());
    button.title = copy;
    figure.insertBefore(button, pre);

    let timer: number | undefined;
    const done = (ok: boolean, message: string) => {
      button.innerHTML = ok ? doneIcon : copyIcon;
      status.textContent = '';
      // A change of text is what the live region announces; clear first so repeats are read again.
      requestAnimationFrame(() => (status.textContent = message));
      clearTimeout(timer);
      timer = window.setTimeout(() => (button.innerHTML = copyIcon), 2000);
    };

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent ?? '');
        done(true, copied);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        done(false, manual);
      }
    });
  });
}
