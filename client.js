/**
 * Sidebar global-panel fold.
 *
 * The host renders the plugin / schedule / context entries as `nav[aria-label]`
 * with a `*panelList` class between "New session" and the workspace region.
 * This module inserts one toggle row above that list and hides the list from a
 * remembered localStorage flag, so the sidebar can be reduced to New session +
 * workspace without touching host files.
 */
window.__ModuleLoader__.load({
  id: 'dsh-sidebar-fold',
  factory() {
    const STORAGE_KEY = 'dsh.sidebar.globalPanelsCollapsed';
    const BTN_ID = 'dsh-sidebar-fold-toggle';
    const STYLE_ID = 'dsh-sidebar-fold-style';

    const ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">'
      + '<rect x="2" y="3" width="12" height="2.2" rx="1.1" fill="currentColor"/>'
      + '<rect x="2" y="7" width="12" height="2.2" rx="1.1" fill="currentColor"/>'
      + '<rect x="2" y="11" width="7" height="2.2" rx="1.1" fill="currentColor"/>'
      + '</svg>';
    const CHEVRON = '<span class="dsh-fold-chev" aria-hidden="true">'
      + '<svg viewBox="0 0 12 12" width="12" height="12" fill="none">'
      + '<path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>'
      + '</svg></span>';

    const CSS = [
      '#dsh-sidebar-fold-toggle{display:flex;align-items:center;gap:6px;width:100%;min-height:30px;',
      'margin:0 0 2px;padding:7px 9px;box-sizing:border-box;border:none;border-radius:var(--dsw-radius-md,10px);',
      'background:transparent;color:var(--dsw-alias-label-secondary,inherit);font:inherit;font-size:13px;',
      'line-height:22px;text-align:left;cursor:pointer;opacity:.72;flex:none}',
      '@media (hover:hover){#dsh-sidebar-fold-toggle:hover{background-color:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12));',
      'opacity:1;color:var(--dsw-alias-label-primary,inherit)}}',
      '#dsh-sidebar-fold-toggle:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,currentColor);outline-offset:-2px}',
      '#dsh-sidebar-fold-toggle[data-folded="true"]{min-height:26px;opacity:.5}',
      '#dsh-sidebar-fold-toggle[data-folded="true"]:hover{opacity:1}',
      '#dsh-sidebar-fold-toggle svg{flex:none}',
      '#dsh-sidebar-fold-toggle .dsh-fold-label{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
      '#dsh-sidebar-fold-toggle .dsh-fold-chev{display:inline-flex;align-items:center;flex:none;transition:transform .15s ease}',
      '#dsh-sidebar-fold-toggle[data-folded="true"] .dsh-fold-chev{transform:rotate(-90deg)}',
    ].join('');

    const isFolded = () => {
      try {
        return window.localStorage.getItem(STORAGE_KEY) === '1';
      } catch {
        return false;
      }
    };
    const setFolded = (value) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, value ? '1' : '0');
      } catch {}
    };
    const findNav = () => document.querySelector('nav[class*="panelList"]');

    const applyState = (nav, button) => {
      if (nav) {
        const desired = isFolded() ? 'none' : '';
        if ((nav.style.display || '') !== desired) nav.style.display = desired;
      }
      if (button) {
        const folded = isFolded() ? 'true' : 'false';
        if (button.dataset.folded !== folded) button.dataset.folded = folded;
        const expanded = folded === 'true' ? 'false' : 'true';
        if (button.getAttribute('aria-expanded') !== expanded) button.setAttribute('aria-expanded', expanded);
      }
    };

    const ensure = () => {
      const nav = findNav();
      if (!nav || !nav.parentElement) return;
      let button = document.getElementById(BTN_ID);
      if (!button) {
        button = document.createElement('button');
        button.id = BTN_ID;
        button.type = 'button';
        button.innerHTML = ICON + '<span class="dsh-fold-label"></span>' + CHEVRON;
        button.addEventListener('click', () => {
          setFolded(!isFolded());
          applyState(findNav(), document.getElementById(BTN_ID));
        });
      }
      const label = button.querySelector('.dsh-fold-label');
      const title = nav.getAttribute('aria-label') || '';
      if (label && title && label.textContent !== title) label.textContent = title;
      if (title && button.getAttribute('aria-label') !== title) button.setAttribute('aria-label', title);
      if (button.parentElement !== nav.parentElement || button.nextElementSibling !== nav) {
        nav.parentElement.insertBefore(button, nav);
      }
      applyState(nav, button);
    };

    return {
      inject: [],
      apply(ctx) {
        const start = () => {
          if (typeof document === 'undefined' || document.body === null) return () => {};
          if (document.getElementById(STYLE_ID) === null) {
            const style = document.createElement('style');
            style.id = STYLE_ID;
            style.textContent = CSS;
            document.head.appendChild(style);
          }
          let queued = false;
          const schedule = () => {
            if (queued) return;
            queued = true;
            window.requestAnimationFrame(() => {
              queued = false;
              try {
                ensure();
              } catch {}
            });
          };
          const observer = new MutationObserver(schedule);
          observer.observe(document.body, { childList: true, subtree: true });
          ensure();
          return () => {
            observer.disconnect();
            const style = document.getElementById(STYLE_ID);
            if (style) style.remove();
            const button = document.getElementById(BTN_ID);
            if (button) button.remove();
            const nav = findNav();
            if (nav) nav.style.display = '';
          };
        };
        if (typeof ctx?.effect === 'function') ctx.effect(start);
        else start();
      },
    };
  },
});
