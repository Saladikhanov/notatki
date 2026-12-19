// <share-button>: the Share control of a post (feature 014). No network, no dependencies, no trackers.
// Opens the system share sheet where the browser has one; otherwise copies the link and says "Link copied".
// When neither works it shows the address in the status line, so the reader can copy it by hand.
class ShareButton extends HTMLElement {
  private timer = 0;

  connectedCallback(): void {
    const button = this.querySelector('button');
    if (!button) return;
    button.addEventListener('click', () => void this.share());
  }

  private async share(): Promise<void> {
    const url = this.dataset.url ?? location.href;
    const title = this.dataset.title ?? document.title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
      } catch {
        // The reader closed the sheet (AbortError): nothing to say.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      this.say(this.dataset.copied ?? 'Link copied');
    } catch {
      this.say(`${this.dataset.manual ?? 'Copy the link'}: ${url}`, 8000);
    }
  }

  // The status line is a live region: it is read once, and cleared after a few seconds.
  private say(text: string, ms = 2500): void {
    const status = this.querySelector('.share__status');
    if (!status) return;
    status.textContent = text;
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => (status.textContent = ''), ms);
  }
}

if (!customElements.get('share-button')) customElements.define('share-button', ShareButton);
