// Trasforma gli elenchi numerati scritti in un unico paragrafo in voci separate.
const splitEnumeratedParagraph = (paragraph) => {
  if (paragraph.dataset.ratioSplit === 'true') return;
  const clone = paragraph.cloneNode(true);
  const lead = clone.querySelector(':scope > strong:first-child');
  const leadHtml = lead ? lead.outerHTML : '';
  if (lead) lead.remove();
  const body = clone.innerHTML.trim();
  if (!/(?:^|\s)1\)\s/.test(body) || !/(?:^|;)\s*2\)\s/.test(body)) return;
  const parts = body.split(/(?:^|;)\s*\d+\)\s*/).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return;
  const wrapper = document.createElement('div');
  wrapper.className = 'ratio-enumerated';
  wrapper.innerHTML = `${leadHtml ? `<p class="ratio-enumerated-lead">${leadHtml}</p>` : ''}<ol>${parts.map((part) => `<li>${part.replace(/;$/, '')}</li>`).join('')}</ol>`;
  paragraph.replaceWith(wrapper);
};

const enhanceRatioBlocks = (root = document) => {
  root.querySelectorAll?.('.hub-section-body p').forEach(splitEnumeratedParagraph);
};

enhanceRatioBlocks();
new MutationObserver((mutations) => {
  mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) enhanceRatioBlocks(node);
  }));
}).observe(document.body, { childList: true, subtree: true });

/* Controlli di lettura approvati: dimensione testo e modalità Focus.
   Sono aggiunti senza modificare sezioni, contenuti o funzioni esistenti. */
const initReadingControls = () => {
  const utilityBar = document.querySelector('#hub-toolbar > div > div:first-child > div:last-child');
  if (!utilityBar || document.getElementById('hub-reading-controls')) return;

  const scales = [0.95, 1, 1.1, 1.2];
  let scaleIndex = Number.parseInt(localStorage.getItem('pf-reading-scale-index') || '1', 10);
  if (!Number.isInteger(scaleIndex) || scaleIndex < 0 || scaleIndex >= scales.length) scaleIndex = 1;

  const controls = document.createElement('div');
  controls.id = 'hub-reading-controls';
  controls.className = 'hub-reading-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Controlli di lettura');
  controls.innerHTML = `
    <button type="button" id="hub-text-smaller" aria-label="Riduci dimensione del testo">A−</button>
    <button type="button" id="hub-text-larger" aria-label="Aumenta dimensione del testo">A+</button>
    <button type="button" id="hub-focus-toggle" aria-pressed="false">Focus</button>`;

  const exit = document.createElement('button');
  exit.type = 'button';
  exit.id = 'hub-focus-exit';
  exit.textContent = 'Esci da Focus';
  document.body.append(exit);
  utilityBar.prepend(controls);

  const smaller = controls.querySelector('#hub-text-smaller');
  const larger = controls.querySelector('#hub-text-larger');
  const focusToggle = controls.querySelector('#hub-focus-toggle');

  const applyScale = () => {
    document.documentElement.style.setProperty('--reading-scale', String(scales[scaleIndex]));
    smaller.disabled = scaleIndex === 0;
    larger.disabled = scaleIndex === scales.length - 1;
    smaller.setAttribute('aria-disabled', String(smaller.disabled));
    larger.setAttribute('aria-disabled', String(larger.disabled));
    localStorage.setItem('pf-reading-scale-index', String(scaleIndex));
  };
  const setFocus = (enabled) => {
    document.body.classList.toggle('hub-focus', enabled);
    focusToggle.setAttribute('aria-pressed', String(enabled));
    if (enabled) exit.focus({ preventScroll: true });
    else focusToggle.focus({ preventScroll: true });
  };

  smaller.addEventListener('click', () => { scaleIndex = Math.max(0, scaleIndex - 1); applyScale(); });
  larger.addEventListener('click', () => { scaleIndex = Math.min(scales.length - 1, scaleIndex + 1); applyScale(); });
  focusToggle.addEventListener('click', () => setFocus(true));
  exit.addEventListener('click', () => setFocus(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.classList.contains('hub-focus')) setFocus(false);
  });
  applyScale();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initReadingControls, { once: true });
} else {
  initReadingControls();
}

/* Restyle editoriale approvato: top bar, accento persistente e footer.
   Aggiunge solo elementi di presentazione e collegamenti a sezioni esistenti. */
const initEditorialChrome = () => {
  if (!document.getElementById('hub-topbar')) {
    const topbar = document.createElement('div');
    topbar.id = 'hub-topbar';
    topbar.innerHTML = '<span>Pratica Forense Hub</span><span aria-hidden="true">·</span><strong>Studio, pratica ed esame in un unico spazio</strong>';
    document.body.prepend(topbar);
  }

  const utilityBar = document.querySelector('#hub-toolbar > div > div:first-child > div:last-child');
  if (utilityBar && !document.getElementById('hub-accent-controls')) {
    const accentControls = document.createElement('div');
    accentControls.id = 'hub-accent-controls';
    accentControls.className = 'hub-accent-controls';
    accentControls.setAttribute('role', 'group');
    accentControls.setAttribute('aria-label', 'Colore di accento');
    accentControls.innerHTML = `
      <button type="button" data-accent="terracotta" aria-pressed="true">Terracotta</button>
      <button type="button" data-accent="blue" aria-pressed="false">Blu</button>`;
    utilityBar.prepend(accentControls);

    const applyAccent = (accent) => {
      const value = accent === 'blue' ? 'blue' : 'terracotta';
      document.documentElement.dataset.accent = value;
      localStorage.setItem('pf-accent', value);
      accentControls.querySelectorAll('button').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.accent === value));
      });
    };
    accentControls.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-accent]');
      if (button) applyAccent(button.dataset.accent);
    });
    applyAccent(localStorage.getItem('pf-accent') || 'terracotta');
  }

  const main = document.getElementById('hub-main');
  if (main && !document.getElementById('hub-footer')) {
    const footer = document.createElement('footer');
    footer.id = 'hub-footer';
    footer.innerHTML = `
      <div class="hub-footer-inner">
        <div class="hub-footer-brand">
          <span class="hub-footer-mark" aria-hidden="true">§</span>
          <div><strong>PraticaForense Hub</strong><p>La tua scrivania digitale per la pratica legale e l’Esame di Stato.</p></div>
        </div>
        <nav aria-label="Collegamenti rapidi nel footer">
          <h2>Studio</h2>
          <button type="button" data-footer-tab="codici">Codici</button>
          <button type="button" data-footer-tab="ripasso">Ripasso esame</button>
          <button type="button" data-footer-tab="palestra">Palestra Esame</button>
          <button type="button" data-footer-tab="glossario">Glossario</button>
        </nav>
        <nav aria-label="Strumenti nel footer">
          <h2>Pratica</h2>
          <button type="button" data-footer-tab="scrivania">Scrivania 2.0</button>
          <button type="button" data-footer-tab="atti">Atti &amp; Pareri</button>
          <button type="button" data-footer-tab="udienze">Udienze</button>
          <button type="button" data-footer-tab="roadmap">Guide</button>
        </nav>
        <nav aria-label="Percorsi nel footer">
          <h2>Percorsi</h2>
          <a href="#atlante">Atlante dei procedimenti</a>
          <a href="#studio/simulatore">Casi guidati</a>
          <a href="#atlante/da-zero/1">Parti da zero</a>
          <a href="#studio/scadenze">Scadenze</a>
        </nav>
      </div>
      <div class="hub-footer-bottom"><span>PraticaForense Hub</span><span>Contenuti e strumenti personali di studio</span></div>`;
    main.after(footer);
    footer.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-footer-tab]');
      if (button && typeof window.switchTab === 'function') window.switchTab(button.dataset.footerTab);
    });
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEditorialChrome, { once: true });
} else {
  initEditorialChrome();
}
