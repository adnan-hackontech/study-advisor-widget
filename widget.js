(() => {
  'use strict';

  const script = document.currentScript;
  if (!script?.src) return;

  let chatUrl;
  let frameUrl;
  try {
    chatUrl = new URL(script.dataset.chatUrl || '.', script.src);
    if (chatUrl.protocol !== 'https:' && chatUrl.protocol !== 'http:') return;
    frameUrl = new URL(chatUrl.href);
    frameUrl.searchParams.set('embed', '1');
    frameUrl.searchParams.set('widget-shell', '1');
    // Version the chat document too so a renamed loader cannot show cached old branding.
    if (!script.dataset.chatUrl) frameUrl.searchParams.set('widget-version', '3');
  } catch {
    return;
  }

  function mount() {
    const tag = 'study-advisor-widget';
    if (!document.body || document.querySelector(tag)) return;

    const host = document.createElement(tag);
    const root = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    const nonce = script.dataset.styleNonce || script.nonce;
    if (nonce) style.nonce = nonce;
    style.textContent = `
      :host {
        all: initial;
        --right: max(16px, env(safe-area-inset-right));
        --bottom: max(16px, env(safe-area-inset-bottom));
        --top: max(12px, env(safe-area-inset-top));
        --left: max(12px, env(safe-area-inset-left));
        position: fixed;
        right: var(--right);
        bottom: var(--bottom);
        z-index: 2147483000;
        direction: ltr;
        font: 14px/1.4 system-ui, sans-serif;
        color: #17243b;
        color-scheme: light;
      }
      *, *::before, *::after { box-sizing: border-box; }
      button { font: inherit; color: inherit; cursor: pointer; }
      button:focus-visible, a:focus-visible { outline: 2px solid #4338ca; outline-offset: 2px; }
      .launcher {
        display: grid; place-items: center; width: 56px; height: 56px;
        border: 1px solid #a5a7ff; border-radius: 50%;
        background: #4338ca; color: white; box-shadow: 0 4px 18px #0005;
      }
      .launcher:hover { background: #3730a3; }
      dialog {
        position: fixed; inset: auto var(--right) calc(var(--bottom) + 68px) auto;
        margin: 0; padding: 0; border: 1px solid #cbd5e5; border-radius: 16px;
        width: min(400px, calc(100% - var(--right) - var(--left)));
        height: min(580px, calc(100vh - var(--bottom) - var(--top) - 68px));
        height: min(580px, calc(100dvh - var(--bottom) - var(--top) - 68px));
        max-width: none; max-height: none;
        background: #f6f8fc; color: inherit; overflow: hidden; box-shadow: 0 12px 36px #16244233;
      }
      dialog[open] { display: flex; flex-direction: column; }
      dialog:modal { inset: calc(var(--top) + var(--viewport-top, 0px)) var(--right)
          calc(var(--bottom) + var(--viewport-bottom, 0px)) var(--left);
        width: auto; height: auto; }
      dialog::backdrop { background: #16244255; }
      .bar {
        flex: none; display: flex; justify-content: space-between; align-items: center;
        gap: 8px; padding: 4px 8px 4px 14px; background: #fff; border-bottom: 1px solid #d9e0ed;
      }
      .actions { display: flex; align-items: center; gap: 8px; }
      .standalone { display: inline-flex; align-items: center; min-height: 32px; color: #4338ca; }
      .close {
        flex: none; display: grid; place-items: center; width: 44px; height: 44px;
        padding: 0; font-size: 25px; line-height: 1; border: 0; border-radius: 8px; background: transparent;
      }
      .close:hover { background: #edf1f8; }
      .placeholder { flex: 1; min-height: 0; display: grid; place-content: center; gap: 6px;
        padding: 14px; overflow: auto; text-align: center; color: #495873; }
      .placeholder strong { color: #17243b; font-size: 17px; }
      iframe { display: block; flex: 1; min-height: 0; width: 100%; border: 0; background: #f6f8fc; }
      [hidden] { display: none !important; }
      .credit { display: flex; flex: none; justify-content: center; align-items: center;
        min-height: 40px; background: #edf1f8; border-top: 1px solid #d9e0ed; }
      .credit a { display: inline-flex; align-items: center; gap: .3em; padding: 7px 12px;
        color: #4338ca; text-underline-offset: 3px; }
    `;

    const launcher = document.createElement('button');
    launcher.type = 'button';
    launcher.className = 'launcher';
    launcher.setAttribute('aria-label', 'Open IIUI AI chat');
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.setAttribute('aria-controls', 'study-advisor-panel');
    launcher.setAttribute('aria-expanded', 'false');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '26');
    svg.setAttribute('height', '26');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('stroke-linecap', 'round');
    const icon = document.createElementNS(svg.namespaceURI, 'path');
    icon.setAttribute('d', 'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M8 9h8m-8 4h5');
    svg.append(icon);
    launcher.append(svg);

    const panel = document.createElement('dialog');
    panel.id = 'study-advisor-panel';
    panel.setAttribute('aria-labelledby', 'study-advisor-title');
    const bar = document.createElement('div');
    bar.className = 'bar';
    const title = document.createElement('strong');
    title.id = 'study-advisor-title';
    title.textContent = 'IIUI AI';
    const actions = document.createElement('div');
    actions.className = 'actions';
    const openTab = document.createElement('a');
    openTab.className = 'standalone';
    openTab.target = '_blank';
    openTab.rel = 'noopener noreferrer';
    openTab.textContent = 'Open in new tab';
    openTab.setAttribute('aria-label', 'Open IIUI AI in a new tab');
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'close';
    close.setAttribute('aria-label', 'Close IIUI AI chat');
    close.textContent = '×';
    actions.append(openTab, close);
    bar.append(title, actions);
    const placeholder = document.createElement('div');
    placeholder.className = 'placeholder';
    placeholder.setAttribute('role', 'status');
    const statusTitle = document.createElement('strong');
    statusTitle.textContent = 'Loading chat…';
    const statusCopy = document.createElement('span');
    statusCopy.textContent = 'Opening IIUI AI.';
    placeholder.append(statusTitle, statusCopy);

    const footer = document.createElement('footer');
    footer.className = 'credit';
    const credit = document.createElement('a');
    credit.href = 'http://hackontech.com/';
    credit.target = '_blank';
    credit.rel = 'noopener noreferrer';
    const brand = document.createElement('strong');
    brand.textContent = 'HackOnTech';
    credit.append('Powered by ', brand);
    footer.append(credit);
    panel.append(bar, placeholder, footer);
    root.append(style, launcher, panel);

    const mobile = window.matchMedia('(max-width: 600px), (max-height: 500px) and (pointer: coarse)');
    let frame;
    let loadTimer;
    const viewport = window.visualViewport;

    // On mobile the keyboard can shrink the visual viewport without resizing the layout viewport.
    function fitMobileViewport() {
      if (!panel.open || !mobile.matches || !viewport) return;
      const visible = viewport.scale === 1;
      const top = visible ? Math.max(0, viewport.offsetTop) : 0;
      const bottom = visible
        ? Math.max(0, document.documentElement.clientHeight - viewport.height - top)
        : 0;
      panel.style.setProperty('--viewport-top', `${top}px`);
      panel.style.setProperty('--viewport-bottom', `${bottom}px`);
    }

    function showPanel() {
      if (mobile.matches) panel.showModal();
      else panel.show();
      fitMobileViewport();
      close.focus({ preventScroll: true });
    }

    function openPanel() {
      if (!frame) {
        openTab.href = chatUrl.href;
        frame = document.createElement('iframe');
        frame.title = 'IIUI AI conversation';
        frame.hidden = true;
        frame.referrerPolicy = 'no-referrer';
        frame.src = frameUrl.href;
        footer.before(frame);
        loadTimer = window.setTimeout(() => {
          statusTitle.textContent = 'Chat couldn’t load here.';
          statusCopy.textContent = 'Select “Open in new tab” to open IIUI AI directly.';
        }, 8000);
      }
      showPanel();
      launcher.setAttribute('aria-expanded', 'true');
      launcher.setAttribute('aria-label', 'Close IIUI AI chat');
    }

    function closePanel() {
      if (!panel.open) return;
      panel.close();
      launcher.setAttribute('aria-expanded', 'false');
      launcher.setAttribute('aria-label', 'Open IIUI AI chat');
      launcher.focus({ preventScroll: true });
    }

    launcher.addEventListener('click', () => (panel.open ? closePanel() : openPanel()));
    close.addEventListener('click', closePanel);
    panel.addEventListener('cancel', (event) => {
      event.preventDefault();
      closePanel();
    });
    root.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !panel.open) return;
      event.preventDefault();
      event.stopPropagation();
      closePanel();
    });
    window.addEventListener('message', (event) => {
      if (!frame || event.source !== frame.contentWindow || event.origin !== frameUrl.origin) return;
      if (event.data === 'study-advisor:close') closePanel();
      if (event.data === 'study-advisor:ready') {
        window.clearTimeout(loadTimer);
        placeholder.hidden = true;
        frame.hidden = false;
      }
    });
    mobile.addEventListener('change', () => {
      if (!panel.open) return;
      panel.close();
      showPanel();
    });
    viewport?.addEventListener('resize', fitMobileViewport);
    viewport?.addEventListener('scroll', fitMobileViewport);
    document.body.append(host);
  }

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
