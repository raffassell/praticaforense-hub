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

/* Ricerca globale con lente (29 dic 2026): cerca in tutto l'Hub.
   Indice costruito al primo uso: sezioni DOM (esclusi dati privati:
   Udienze, Elaborati, form, chat) + schede Atlante e guide Scrivania
   importate dai dati JS, così anche le fasi non ancora aperte si trovano. */
const initGlobalSearch = () => {
  const nav = document.getElementById('hub-navigation');
  if (!nav || document.getElementById('hub-search-btn')) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'hub-search-btn';
  btn.className = 'hub-search-btn';
  btn.setAttribute('aria-label', 'Cerca in tutto l’Hub');
  btn.title = 'Cerca in tutto l’Hub';
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg><span>Cerca</span>';
  nav.append(btn);
  // Il menu a gruppi viene ricostruito da scrivania.js: tieni la lente in fondo.
  let tries = 0;
  const keepLast = setInterval(() => {
    if (nav.lastElementChild !== btn) nav.append(btn);
    if (++tries > 20) clearInterval(keepLast);
  }, 250);

  const overlay = document.createElement('div');
  overlay.id = 'hub-search-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="hub-search-box" role="dialog" aria-modal="true" aria-label="Ricerca in tutto l’Hub">
      <div class="hub-search-head">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
        <input id="hub-search-input" type="search" placeholder="Cerca una parola in tutto l’Hub… es. archiviazione, 415-bis" autocomplete="off" />
        <button type="button" id="hub-search-close" aria-label="Chiudi ricerca">✕</button>
      </div>
      <div id="hub-search-results" class="hub-search-results">
        <p class="hub-search-hint">Scrivi almeno 2 lettere: cerco in Glossario, Codici, Procedimenti, Atlante, Atti &amp; Pareri, Guide ed Esame.</p>
      </div>
    </div>`;
  document.body.append(overlay);
  const input = overlay.querySelector('#hub-search-input');
  const resultsEl = overlay.querySelector('#hub-search-results');

  const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const groupNames = {
    dashboard: 'Home', scrivania: 'Scrivania', codici: 'Codici', atlante: 'Atlante',
    ripasso: 'Ripasso esame', atti: 'Atti & Pareri', roadmap: 'Guide · Procedimenti',
    glossario: 'Glossario', palestra: 'Palestra Esame', studio: 'Studio guidato'
  };
  let index = null;
  let building = null;

  const highlightIn = (root, query) => {
    if (!root) return;
    root.scrollIntoView({ behavior: 'smooth', block: 'center' });
    root.classList.add('hub-search-hit');
    setTimeout(() => root.classList.remove('hub-search-hit'), 3200);
    const q = norm(query);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const i = norm(node.textContent).indexOf(q);
      if (i < 0) continue;
      const mark = document.createElement('mark');
      mark.className = 'hub-search-mark';
      const after = node.splitText(i);
      after.splitText(query.length);
      mark.append(after.cloneNode());
      after.replaceWith(mark);
      setTimeout(() => mark.replaceWith(document.createTextNode(mark.textContent)), 3200);
      break;
    }
  };

  const buildIndex = async () => {
    const entries = [];
    // 1) Sezioni già nel DOM
    document.querySelectorAll('.tab-panel').forEach((section) => {
      const tab = section.id.replace(/^tab-/, '');
      if (tab === 'udienze') return; // dati personali utente
      const group = groupNames[tab] || tab;
      const blocks = [...section.querySelectorAll('summary, h3, h4, .proc-card, .proc-chip, .proc-box, .practice-card, li, p, td')];
      const seen = new Set();
      blocks.forEach((el) => {
        if (el.closest('form, button, nav, #agent-chat, [id*="elaborati"], .hub-section-header')) return;
        const text = (el.innerText || '').replace(/([a-zàèéìòù0-9])([A-ZÀÈÉÌÒÙ])/g, '$1 $2').replace(/\s+/g, ' ').trim();
        if (text.length < 15 || text.length > 900 || seen.has(text)) return;
        // salta contenitori che duplicano un figlio già indicizzato
        if ([...el.querySelectorAll('p, li, .proc-chip, .proc-box')].some((c) => (c.innerText || '').trim().length > text.length * 0.85)) return;
        seen.add(text);
        const details = el.closest('details');
        const title = (details?.querySelector('summary')?.innerText || section.querySelector('h2')?.innerText || group).replace(/\s+/g, ' ').trim().slice(0, 90);
        entries.push({ group, title, text, norm: norm(text), go: (q) => {
          if (typeof window.switchTab === 'function') window.switchTab(tab);
          let d = el.closest('details');
          while (d) { d.open = true; d = d.parentElement?.closest('details'); }
          setTimeout(() => highlightIn(el, q), 120);
        } });
      });
    });
    // 2) Schede Atlante (tutte le fasi, anche mai aperte) + guide Scrivania
    try {
      const [{ percorsi, lezioni }, { guides }] = await Promise.all([
        import('./percorsi-dati.js?v=20261229-atlante'),
        import('./scrivania-dati.js?v=20261229-atlante')
      ]);
      percorsi.forEach((percorso) => percorso.fasi.forEach((fase) => {
        const fields = [
          ['guida', fase.guida?.senso], ['guida', fase.guida?.udienza], ['guida', fase.guida?.esempio],
          ['guida', fase.guida?.seguito], ['guida', fase.percorso], ['guida', fase.atto],
          ...(fase.verifica || []).map((v) => ['guida', v]),
          ['documento', fase.documento?.titolo + ' — ' + fase.documento?.testo],
          ...(fase.fonti || []).map((f) => ['norme', `Art. ${f.art} — ${f.uso}`]),
          ...(fase.prossime || []).map((p) => ['guida', p.testo || p.esito])
        ];
        fields.forEach(([view, text]) => {
          if (!text) return;
          entries.push({
            group: 'Atlante · ' + percorso.titolo, title: fase.titolo, text, norm: norm(text),
            go: (q) => {
              location.hash = `#atlante/${percorso.id}/${fase.id}`;
              setTimeout(() => {
                document.querySelector(`[data-phase-view="${view}"]`)?.click();
                const root = document.getElementById('atlante-contenuto');
                const target = [...root.querySelectorAll('.proc-card, .proc-chip, .proc-box, .proc-step, .atlas-doc-frame')]
                  .find((el) => norm(el.innerText).includes(norm(q)));
                highlightIn(target || root, q);
              }, 180);
            }
          });
        });
      }));
      lezioni.forEach((lezione, i) => entries.push({
        group: 'Atlante · Parti da zero', title: lezione.titolo,
        text: `${lezione.testo} ${lezione.domanda}`, norm: norm(`${lezione.testo} ${lezione.domanda}`),
        go: (q) => { location.hash = `#atlante/da-zero/${i + 1}`; setTimeout(() => highlightIn(document.getElementById('atlante-contenuto'), q), 180); }
      }));
      guides.forEach((guide) => {
        const text = [guide.title, guide.context, guide.action, guide.example, ...(guide.checks || [])].join(' ');
        entries.push({
          group: 'Studio guidato', title: guide.title, text, norm: norm(text),
          go: (q) => { location.hash = guide.route || `#studio/scheda/${guide.id}`; setTimeout(() => highlightIn(document.querySelector('main'), q), 250); }
        });
      });
    } catch (e) { /* l'indice DOM resta comunque utilizzabile */ }
    return entries;
  };

  const snippet = (entry, q) => {
    const i = entry.norm.indexOf(q);
    const start = Math.max(0, i - 55);
    const raw = entry.text.slice(start, i + q.length + 75);
    const j = norm(raw).indexOf(q);
    return `${start > 0 ? '…' : ''}${esc(raw.slice(0, j))}<mark>${esc(raw.slice(j, j + q.length))}</mark>${esc(raw.slice(j + q.length))}…`;
  };

  let timer = null;
  const runSearch = async () => {
    const q = norm(input.value.trim());
    if (q.length < 2) {
      resultsEl.innerHTML = '<p class="hub-search-hint">Scrivi almeno 2 lettere: cerco in Glossario, Codici, Procedimenti, Atlante, Atti &amp; Pareri, Guide ed Esame.</p>';
      return;
    }
    if (!index) { building = building || buildIndex(); index = await building; }
    const words = q.split(/\s+/).filter(Boolean);
    const hits = index
      .filter((e) => words.every((w) => e.norm.includes(w)))
      .sort((a, b) => (b.norm.startsWith(q) - a.norm.startsWith(q)) || a.text.length - b.text.length)
      .slice(0, 36);
    if (!hits.length) {
      resultsEl.innerHTML = `<p class="hub-search-hint">Nessun risultato per “${esc(input.value.trim())}”. Prova con una parola più corta o con il numero dell’articolo.</p>`;
      return;
    }
    const byGroup = new Map();
    hits.forEach((h) => { if (!byGroup.has(h.group)) byGroup.set(h.group, []); byGroup.get(h.group).push(h); });
    resultsEl.innerHTML = [...byGroup.entries()].map(([group, items]) => `
      <div class="hub-search-group">${esc(group)}</div>
      ${items.map((h) => `<button type="button" class="hub-search-item" data-idx="${index.indexOf(h)}">
        <strong>${esc(h.title)}</strong><span>${snippet(h, words[0])}</span></button>`).join('')}`).join('');
  };

  const open = () => { overlay.hidden = false; document.body.classList.add('hub-search-open'); input.focus(); input.select(); if (input.value.trim().length >= 2) runSearch(); };
  const close = () => { overlay.hidden = true; document.body.classList.remove('hub-search-open'); btn.focus(); };
  btn.addEventListener('click', open);
  overlay.querySelector('#hub-search-close').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) close();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
  });
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(runSearch, 160); });
  resultsEl.addEventListener('click', (e) => {
    const item = e.target.closest('.hub-search-item');
    if (!item || !index) return;
    const entry = index[Number(item.dataset.idx)];
    const q = input.value.trim();
    close();
    entry?.go(q);
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGlobalSearch, { once: true });
} else {
  initGlobalSearch();
}

/* Header compatto (29 dic 2026): tutti i controlli utility in un unico
   dropdown "Impostazioni". Sposta i nodi esistenti (handler/stati intatti);
   Esci e backup precedente, iniettati dopo il login, vengono raccolti
   dall'observer nei gruppi Dati/Account. */
const initSettingsMenu = () => {
  const utilityBar = document.querySelector('#hub-toolbar > div > div:first-child > div:last-child');
  if (!utilityBar || document.getElementById('hub-settings-btn')) return;

  const wrap = document.createElement('div');
  wrap.id = 'hub-settings';
  wrap.className = 'hub-settings';
  wrap.innerHTML = `
    <button type="button" id="hub-settings-btn" aria-haspopup="true" aria-expanded="false" aria-controls="hub-settings-menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
      <span>Impostazioni</span><span aria-hidden="true">▾</span>
    </button>
    <div id="hub-settings-menu" role="menu" aria-label="Impostazioni" hidden>
      <div class="hub-settings-group" data-group="aspetto"><p>Aspetto</p><div class="hub-settings-items"></div></div>
      <div class="hub-settings-group" data-group="lettura"><p>Lettura</p><div class="hub-settings-items"></div></div>
      <div class="hub-settings-group" data-group="dati"><p>Dati</p><div class="hub-settings-items"></div></div>
      <div class="hub-settings-group" data-group="account" hidden><p>Account</p><div class="hub-settings-items"></div></div>
    </div>`;
  utilityBar.append(wrap);
  const btn = wrap.querySelector('#hub-settings-btn');
  const menu = wrap.querySelector('#hub-settings-menu');
  const items = (group) => menu.querySelector(`[data-group="${group}"] .hub-settings-items`);
  const groupEl = (group) => menu.querySelector(`[data-group="${group}"]`);

  const place = (node, group) => {
    if (!node) return;
    items(group).append(node);
    groupEl(group).hidden = false;
  };
  const collect = () => {
    place(document.getElementById('hub-accent-controls'), 'aspetto');
    place(document.getElementById('theme-toggle-btn'), 'aspetto');
    place(document.getElementById('hub-reading-controls'), 'lettura');
    utilityBar.querySelectorAll(':scope > button').forEach((b) => {
      const oc = b.getAttribute('onclick') || '';
      if (oc.includes('exportBackupJSON') || oc.includes('restore-json-input')) place(b, 'dati');
    });
    place(document.getElementById('pf-legacy-backup'), 'dati');
    place(document.getElementById('pf-logout-btn'), 'account');
    const input = document.getElementById('restore-json-input');
    if (input && input.parentElement === utilityBar) items('dati').append(input);
  };
  collect();
  // Esci / backup precedente arrivano dopo il login: raccoglili appena compaiono.
  new MutationObserver(collect).observe(utilityBar, { childList: true });

  const setOpen = (open) => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => setOpen(menu.hidden));
  document.addEventListener('click', (event) => {
    if (!menu.hidden && !wrap.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); }
  });
  menu.addEventListener('click', (event) => {
    const b = event.target.closest('button');
    if (!b) return;
    // Accento e dimensione testo: menu resta aperto per vedere l'effetto.
    if (b.dataset.accent || b.id === 'hub-text-smaller' || b.id === 'hub-text-larger') return;
    setOpen(false);
  });
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSettingsMenu, { once: true });
} else {
  initSettingsMenu();
}
