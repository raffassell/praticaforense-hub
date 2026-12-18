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
