/* ==========================================================================
   PRATICAFORENSE HUB — UPGRADE v3
   (Login Supabase + RLS + Editor Atti + Scheda Glossario + Iter & Procura)
   ========================================================================== */
(function () {
  const SUPABASE_BASE = 'https://zihfxvobthmbxxsotsgh.supabase.co';
  const SUPABASE_URL = SUPABASE_BASE + '/rest/v1';
  const SUPABASE_AUTH = SUPABASE_BASE + '/auth/v1';
  const SUPABASE_KEY = 'sb_publishable_W3vR13XB6atCmOv34Vl8CQ_T092hzPI';
  const SESSION_KEY = 'pf_sb_session_v1';

  let sbSession = null;
  let accountRequests = new AbortController();
  const personalChanges = { udienze: 0, massime: 0, glossario_custom: 0 };
  const pendingWrites = new Set();
  let refreshingSession;

  let customGlossaryTerms = [];
  let agentGlossaryTerms = [];
  let glossaryEditor = false;
  let glossarySession = 0;
  let editingTerm;
  let glossaryBusy = false;
  const glossaryOverrides = new Map();
  const glossaryCategories = ['Basi', 'Civile', 'Penale', 'Amministrativo', 'Esecuzione', 'Atti', 'Soggetti', 'Telematico/Studio', 'Esame'];

  const GLOSSARY_EXAMPLES = {
    rg: 'Es. "R.G. 1842/2026" è il numero con cui controlli la causa sul portale PST.',
    pct: 'Es. Salvi l\'atto da Word in PDF, lo firmi con la chiavetta e lo depositi via Consolle.',
    cartabia: 'Es. Se notifichi la citazione il 1° marzo, la 1ª udienza non può essere prima di fine giugno (+120 gg liberi).',
    cu: 'Es. Per una causa da € 15.000 paghi il Contributo Unificato via PagoPA prima di iscrivere a ruolo.',
    precetto: 'Es. Dopo la sentenza, notifichi il precetto dando 10 giorni per pagare prima del pignoramento.',
    partecivile: 'Es. La vittima di una truffa si costituisce parte civile in udienza preliminare per chiedere i danni.',
    art408: 'Es. Se il PM chiede l\'archiviazione della tua querela, hai 20 giorni per fare opposizione al GIP.',
    fumus: 'Es. Chiedi un art. 700 c.p.c. per bloccare subito lavori che stanno danneggiando il muro del vicino.'
  };

  function getAuthHeaders() {
    return {
      apikey: SUPABASE_KEY,
      Authorization: 'Bearer ' + (sbSession ? sbSession.access_token : SUPABASE_KEY),
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    };
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) sbSession = JSON.parse(raw);
    } catch (e) {
      sbSession = null;
    }
  }

  function saveSession(data) {
    sbSession = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + ((data.expires_in || 3600) - 60) * 1000,
      email: (data.user && data.user.email) || ''
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sbSession));
  }

  function clearSession() {
    sbSession = null;
    localStorage.removeItem(SESSION_KEY);
  }

  async function ensureValidSession() {
    const previous = sbSession;
    if (!previous?.refresh_token) return false;
    if (Date.now() < previous.expires_at) return true;
    if (refreshingSession?.previous === previous) return refreshingSession.promise;
    const promise = (async () => {
      try {
        const res = await fetch(`${SUPABASE_AUTH}/token?grant_type=refresh_token`, {
          method: 'POST',
          headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: previous.refresh_token })
        });
        if (sbSession !== previous) return false;
        if (!res.ok) {
          if (res.status < 500) clearSession();
          return false;
        }
        const data = await res.json();
        if (sbSession !== previous) return false;
        saveSession(data);
        return true;
      } catch {
        return false;
      }
    })();
    refreshingSession = { previous, promise };
    try { return await promise; }
    finally { if (refreshingSession?.promise === promise) refreshingSession = null; }
  }

  async function activateAccount() {
    const session = sbSession;
    const response = await fetch(`${SUPABASE_AUTH}/user`, { headers: getAuthHeaders() });
    const user = response.ok ? await response.json() : null;
    if (session !== sbSession || !/^[0-9a-f-]{36}$/i.test(user?.id || '')) return false;
    accountRequests.abort();
    accountRequests = new AbortController();
    setPersonalAccount(user.id);
    document.getElementById('pf-login-overlay')?.classList.add('hidden');
    addLogoutButton();
    syncFromSupabase();
    return true;
  }

  function showLoginOverlay() {
    accountRequests.abort();
    accountRequests = new AbortController();
    setPersonalAccount(null);
    document.getElementById('pf-legacy-backup')?.remove();
    document.getElementById('pf-logout-btn')?.remove();
    for (const id of ['udienza-form', 'massima-form', 'glossary-owner-add']) {
      const element = document.getElementById(id);
      const form = element?.matches('form') ? element : element?.querySelector('form');
      form?.reset();
    }
    document.dispatchEvent(new Event('pf-login-required'));
    let ov = document.getElementById('pf-login-overlay');
    if (ov) { ov.classList.remove('hidden'); return; }
    ov = document.createElement('div');
    ov.id = 'pf-login-overlay';
    ov.className = 'fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4';
    ov.innerHTML = `
      <div class="w-full max-w-sm bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
        <div class="text-center space-y-1">
          <div class="w-11 h-11 mx-auto rounded-xl bg-slate-900 dark:bg-amber-500 text-amber-400 dark:text-slate-950 flex items-center justify-center font-serif font-bold text-lg">PF</div>
          <h2 class="font-serif text-xl font-bold text-slate-900 dark:text-white">PraticaForense Hub</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">Accesso riservato — inserisci le tue credenziali</p>
        </div>
        <form id="pf-login-form" class="space-y-3.5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Email</label>
            <input type="email" id="pf-login-email" required autocomplete="email" placeholder="tua@email.it"
              class="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Password</label>
            <input type="password" id="pf-login-pass" required autocomplete="current-password" placeholder="••••••••"
              class="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500" />
          </div>
          <p id="pf-login-err" class="hidden text-xs font-semibold text-rose-600 dark:text-rose-400"></p>
          <button type="submit" id="pf-login-btn"
            class="w-full py-2.5 rounded-xl text-sm font-semibold bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 hover:opacity-90 transition">
            Accedi
          </button>
        </form>
      </div>`;
    document.body.appendChild(ov);

    document.getElementById('pf-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('pf-login-err');
      const btn = document.getElementById('pf-login-btn');
      errEl.classList.add('hidden');
      btn.disabled = true;
      btn.textContent = 'Accesso in corso...';
      try {
        const res = await fetch(`${SUPABASE_AUTH}/token?grant_type=password`, {
          method: 'POST',
          headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: document.getElementById('pf-login-email').value.trim(),
            password: document.getElementById('pf-login-pass').value
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error_description || data.msg || 'Email o password errati.');
        saveSession(data);
        if (!(await activateAccount())) throw new Error('Sessione non verificata.');
        showToast('Accesso effettuato!');
      } catch (err) {
        errEl.textContent = 'Credenziali non valide. Riprova.';
        errEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Accedi';
      }
    });
  }

  function addLogoutButton() {
    document.dispatchEvent(new Event('pf-authenticated'));
    if (document.getElementById('pf-logout-btn')) return;
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (!themeBtn || !themeBtn.parentElement) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pf-logout-btn';
    btn.title = 'Esci dall\'account';
    btn.className = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-100 transition';
    btn.textContent = 'Esci';
    btn.onclick = () => {
      clearSession();
      showLoginOverlay();
      showToast('Disconnesso.');
    };
    themeBtn.parentElement.appendChild(btn);
  }

  async function initUpgrades() {
    // 1. Sposta "Guide" al 3° posto (subito dopo Codici)
    const btnCodici = document.querySelector('button[data-tab="codici"]');
    const btnRoadmap = document.querySelector('button[data-tab="roadmap"]');
    if (btnCodici && btnRoadmap) {
      btnCodici.insertAdjacentElement('afterend', btnRoadmap);
    }

    // 2. Crea una scheda dedicata "Glossario" subito dopo "Guide"
    const fullGlossaryEl = document.getElementById('full-glossary-section');
    const mainEl = document.querySelector('main');
    if (btnRoadmap && fullGlossaryEl && mainEl && !document.getElementById('tab-glossario')) {
      const btnGlossario = document.createElement('button');
      btnGlossario.type = 'button';
      btnGlossario.dataset.tab = 'glossario';
      btnGlossario.onclick = () => window.switchTab('glossario');
      btnGlossario.className = 'nav-pill shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition';
      btnGlossario.innerHTML = `
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
        </svg>
        Glossario`;
      btnRoadmap.insertAdjacentElement('afterend', btnGlossario);

      const secGlossario = document.createElement('section');
      secGlossario.id = 'tab-glossario';
      secGlossario.className = 'tab-panel hidden animate-fade hub-section';
      secGlossario.setAttribute('aria-labelledby', 'glossario-title');
      secGlossario.innerHTML = `
        <header class="hub-section-header"><h2 id="glossario-title">Glossario</h2></header>
        <div class="hub-section-body"></div>`;
      secGlossario.querySelector('.hub-section-body').appendChild(fullGlossaryEl);
      mainEl.appendChild(secGlossario);

      window.openFullGlossary = function () { window.switchTab('glossario'); };
    }

    // 3. Rimuove la sezione "Roadmap della Pratica Forense (6 Fasi)"
    document.querySelectorAll('#tab-roadmap h2').forEach(h2 => {
      if (h2.textContent.includes('Roadmap della Pratica Forense')) {
        const card = h2.closest('#tab-roadmap > .hub-section-body > div');
        if (card) card.remove();
      }
    });

    // 4. Riordina "Iter Processuale" e stacca i "Termini Perentori"
    enhanceIterAndTerms();

    // 5. Separa "Procura alle Liti & Nomina" in una 3ª scheda dentro Atti & PEC
    const btnPec = document.getElementById('subtab-btn-pec');
    const panelPec = document.getElementById('atti-sub-pec');
    const cardProcura = document.getElementById('atti-procura-card');
    if (btnPec && panelPec && cardProcura && !document.getElementById('subtab-btn-procura')) {
      btnPec.textContent = 'Relata PEC';
      const btnProcura = document.createElement('button');
      btnProcura.type = 'button';
      btnProcura.id = 'subtab-btn-procura';
      btnProcura.textContent = 'Procura alle Liti & Nomina';
      btnProcura.className = 'px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      btnProcura.onclick = () => window.switchAttiSubtab('procura');
      btnPec.insertAdjacentElement('afterend', btnProcura);

      cardProcura.id = 'atti-sub-procura';
      cardProcura.classList.add('hidden');
      panelPec.insertAdjacentElement('afterend', cardProcura);
    }

    // 6. Migliora Font e Foglio Legale dell'Editor Atti
    const oldPre = document.getElementById('modal-tpl-preview');
    if (oldPre && oldPre.tagName === 'PRE') {
      const legend = document.createElement('div');
      legend.className = 'flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2';
      legend.innerHTML = `
        <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-slate-900 dark:bg-white inline-block"></span> Parte fissa di rito</span>
        <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-amber-200 border border-amber-400 inline-block"></span> Campo variabile</span>`;
      oldPre.parentNode.insertBefore(legend, oldPre);

      const newDiv = document.createElement('div');
      newDiv.id = 'modal-tpl-preview';
      newDiv.style.fontFamily = "Georgia, 'Times New Roman', serif";
      newDiv.className = 'flex-1 whitespace-pre-wrap text-[14.5px] leading-7 p-6 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 shadow-inner max-h-[540px] overflow-y-auto';
      oldPre.replaceWith(newDiv);
    }

    // 7. Aggiunge il form "+ Nuovo Termine" nel Glossario
    const countEl = document.getElementById('full-glossary-count');
    if (countEl && !document.getElementById('gl-term')) {
      const formWrap = document.createElement('details');
      formWrap.id = 'glossary-owner-add';
      formWrap.hidden = true;
      formWrap.className = 'rounded-xl bg-amber-50/60 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 p-4';
      formWrap.innerHTML = `
        <summary class="font-semibold text-sm text-amber-900 dark:text-amber-300 cursor-pointer select-none">
          + Aggiungi un nuovo termine al Glossario (salvato in cloud)
        </summary>
        <form onsubmit="handleAddGlossaryTerm(event)" class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input type="text" id="gl-term" required placeholder="Termine (es. Decadenza)" class="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white" />
          <select id="gl-cat" class="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white">
            <option value="Civile">Civile</option>
            <option value="Penale">Penale</option>
            <option value="Esecuzione">Esecuzione</option>
            <option value="Atti">Atti</option>
            <option value="Telematico/Studio">Telematico/Studio</option>
            <option value="Basi">Basi</option>
          </select>
          <input type="text" id="gl-ref" placeholder="Riferimento (es. Art. 2964 c.c.)" class="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white" />
          <textarea id="gl-desc" required rows="2" placeholder="Definizione chiara..." class="sm:col-span-2 lg:col-span-3 px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"></textarea>
          <input type="text" id="gl-esempio" placeholder="Esempio pratico (es. Se non ti opponi entro 40 gg...)" class="sm:col-span-2 px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white" />
          <button type="submit" class="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 hover:opacity-90 transition">Salva Termine</button>
        </form>`;
      countEl.parentNode.insertBefore(formWrap, countEl);
    }

    window.renderFullGlossary();

    // 8. Verifica autenticazione Supabase
    loadSession();
    try {
      if (await ensureValidSession() && await activateAccount()) return;
    } catch {
      // Il pannello consente un nuovo tentativo se la verifica non è raggiungibile.
    }
    showLoginOverlay();
  }

  function enhanceIterAndTerms() {
    const iterH2 = Array.from(document.querySelectorAll('#tab-roadmap h2'))
      .find(h => h.textContent.includes('Iter Processuale'));
    if (!iterH2) return;
    const iterCard = iterH2.closest('#tab-roadmap > .hub-section-body > div');
    if (!iterCard || iterCard.dataset.enhanced) return;
    iterCard.dataset.enhanced = '1';

    const badges = [
      { label: 'BASI', cls: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200' },
      { label: 'CIVILE', cls: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300' },
      { label: 'PENALE', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300' },
      { label: 'ESECUZIONE', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300' },
      { label: 'ATTI', cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300' },
      { label: 'REDAZIONE', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' },
      { label: 'ESEMPI', cls: 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300' }
    ];

    iterCard.querySelectorAll('details').forEach((det, idx) => {
      det.classList.add('shadow-sm');
      const summarySpan = det.querySelector('summary > span:first-child');
      if (summarySpan && badges[idx]) {
        const b = badges[idx];
        summarySpan.innerHTML = `<span class="inline-block mr-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider align-middle ${b.cls}">${b.label}</span>${summarySpan.textContent}`;
      }
      const body = det.querySelector(':scope > div');
      if (body && (idx === 1 || idx === 2 || idx === 3)) {
        body.classList.remove('space-y-2.5', 'space-y-3');
        body.classList.add('space-y-3', 'pt-4');
        body.querySelectorAll(':scope > p').forEach(p => {
          p.className = 'p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 border-l-4 border-l-amber-500/80 leading-relaxed';
        });
      }
    });

    const termsH3 = Array.from(iterCard.querySelectorAll('h3'))
      .find(h => h.textContent.includes('Termini Perentori'));
    if (termsH3) {
      const termsBlock = termsH3.parentElement;
      const newTermsCard = document.createElement('div');
      newTermsCard.className = 'bg-white dark:bg-[#111827] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 space-y-5';
      newTermsCard.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300 mb-1.5">SCADENZE TASSATIVE</span>
            <h2 class="font-serif text-2xl font-bold text-slate-900 dark:text-white">Tabella Riepilogativa dei Termini Perentori</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Tutte le scadenze vitali divise per ambito, con filtri rapidi.</p>
          </div>
          <div id="terms-filter-bar" class="flex flex-wrap gap-2"></div>
        </div>`;

      const tableWrap = termsBlock.querySelector('div.overflow-x-auto');
      if (tableWrap) {
        tableWrap.querySelectorAll('tbody tr').forEach(tr => {
          const tds = tr.querySelectorAll('td');
          if (tds.length >= 3) {
            tds[0].className = 'py-4 px-4 font-semibold text-slate-900 dark:text-white text-xs sm:text-sm';
            tds[1].className = 'py-4 px-4 whitespace-nowrap';
            tds[1].innerHTML = `<span class="inline-block px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30">${tds[1].textContent.trim()}</span>`;
            const amb = tds[2].textContent.trim();
            const isPen = amb.toLowerCase().includes('penale');
            const isEsec = amb.toLowerCase().includes('esecuzione');
            tr.dataset.ambito = isPen ? 'Penale' : (isEsec ? 'Esecuzione' : 'Civile');
            const ambCls = isPen
              ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
              : (isEsec ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300');
            tds[2].className = 'py-4 px-4';
            tds[2].innerHTML = `<span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${ambCls}">${amb}</span>`;
          }
        });
        newTermsCard.appendChild(tableWrap);
      }

      termsBlock.remove();
      iterCard.insertAdjacentElement('afterend', newTermsCard);

      const filterBar = newTermsCard.querySelector('#terms-filter-bar');
      const renderTermFilters = (active) => {
        filterBar.innerHTML = ['Tutti', 'Civile', 'Penale', 'Esecuzione'].map(cat => `
          <button type="button" data-cat="${cat}" class="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
            active === cat
              ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 border-slate-900 dark:border-amber-500'
              : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-500'
          }">${cat}</button>`).join('');
        filterBar.querySelectorAll('button').forEach(btn => {
          btn.onclick = () => {
            const c = btn.dataset.cat;
            newTermsCard.querySelectorAll('tbody tr').forEach(tr => {
              tr.classList.toggle('hidden', c !== 'Tutti' && tr.dataset.ambito !== c);
            });
            renderTermFilters(c);
          };
        });
      };
      renderTermFilters('Tutti');
    }
  }

  window.switchAttiSubtab = function (view) {
    const map = {
      templates: { btn: 'subtab-btn-templates', panel: 'atti-sub-templates' },
      pec: { btn: 'subtab-btn-pec', panel: 'atti-sub-pec' },
      procura: { btn: 'subtab-btn-procura', panel: 'atti-sub-procura' }
    };
    Object.keys(map).forEach(k => {
      const btn = document.getElementById(map[k].btn);
      const panel = document.getElementById(map[k].panel);
      if (!btn || !panel) return;
      if (k === view) {
        btn.className = 'px-4 py-2 rounded-lg text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm transition';
        panel.classList.remove('hidden');
      } else {
        btn.className = 'px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
        panel.classList.add('hidden');
      }
    });
  };

  window.updateTemplatePreview = function () {
    const tpl = uiState.activeTemplate;
    if (!tpl) return;
    const rawValues = {};
    const markedValues = {};
    tpl.fields.forEach(f => {
      const el = document.getElementById('tpl-in-' + f.key);
      const val = el ? el.value : f.def;
      rawValues[f.key] = val;
      markedValues[f.key] = `§§VAR_START§§${val}§§VAR_END§§`;
    });

    const rendered = tpl.render(markedValues, uiState.entityMode);
    const html = escapeHtml(rendered)
      .replace(/§§VAR_START§§([\s\S]*?)§§VAR_END§§/g,
        '<span class="bg-amber-100 dark:bg-amber-500/25 text-amber-950 dark:text-amber-200 px-1 rounded border-b border-amber-400">$1</span>')
      .replace(/^((?:ILL\.M[OA]|ECC\.M[OA]|AL |ALLA |ATTO DI |COMPARSA DI |RICORSO |ISTANZA |PARERE |FATTO E DIRITTO|PREMESSO|ESPOSIZIONE|MOTIVI|CITA|CHIEDE|INTIMA E FA PRECETTO|DENUNCIA - QUERELA|DICHIARA|APPELLO|CONCLUSIONI|P\.Q\.M\.|ALLEGATI).*)$/gm,
        '<strong class="font-bold text-slate-950 dark:text-white tracking-wide">$1</strong>');

    const previewEl = document.getElementById('modal-tpl-preview');
    previewEl.innerHTML = html;
    previewEl.dataset.plainText = tpl.render(rawValues, uiState.entityMode);
  };

  window.downloadActiveTemplate = function (ext) {
    if (!uiState.activeTemplate) return;
    const el = document.getElementById('modal-tpl-preview');
    downloadFile(el.dataset.plainText || el.innerText, uiState.activeTemplate.title, ext);
  };

  window.pfAgentToken = async () => (await ensureValidSession()) ? sbSession.access_token : null;

  window.pfUpdateAgentGlossary = function (items) {
    if (!Array.isArray(items)) return;
    agentGlossaryTerms = items.map(item => ({
      id: item.id, kind: 'agent', term: item.term, cat: item.category, desc: item.definition, ref: item.source
    }));
    window.renderFullGlossary();
  };

  window.pfFindGlossaryTerm = function (question) {
    const normalize = value => value.toLocaleLowerCase('it').normalize('NFD')
      .replace(/\p{M}/gu, '').replace(/[’']/g, "'").replace(/[?.!]+$/u, '').trim();
    const query = normalize(question).replace(/^(?:cos'e|che cos'e|cosa (?:e|significa)|definizione di)\s+(?:(?:il|lo|la|i|gli|le)\s+|l')?/u, '');
    return glossaryTerms().find(item => normalize(item.term) === query);
  };

  window.renderFullGlossary = function () {
    const cats = ['Tutti', ...glossaryCategories];
    document.getElementById('full-glossary-filters').innerHTML = cats.map(c => {
      const active = uiState.fullGlossaryFilter === c;
      return `<button type="button" onclick="setFullGlossaryFilter('${c}')" class="px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
        active
          ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 border-slate-900 dark:border-amber-500'
          : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-500'
      }">${c}</button>`;
    }).join('');

    const all = glossaryTerms();
    const q = (document.getElementById('full-glossary-search').value || '').toLowerCase().trim();
    const list = all.filter(g => {
      const matchCat = uiState.fullGlossaryFilter === 'Tutti' || g.cat === uiState.fullGlossaryFilter;
      const matchQ = !q || g.term.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q) || (g.ref || '').toLowerCase().includes(q) || (g.esempio || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    }).sort((a, b) => a.term.localeCompare(b.term, 'it', { sensitivity: 'base' }));

    const countEl = document.getElementById('full-glossary-count');
    if (countEl) countEl.textContent = `${list.length} di ${all.length} termini (${customGlossaryTerms.length} aggiunti da te)`;

    const grid = document.getElementById('full-glossary-grid');
    if (list.length === 0) {
      grid.innerHTML = '<div class="col-span-full text-center py-8 text-sm text-slate-500">Nessun termine trovato.</div>';
      return;
    }

    grid.innerHTML = list.map(g => {
      const ex = g.esempio ?? GLOSSARY_EXAMPLES[g.id] ?? '';
      return `
      <div class="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <strong class="text-sm text-slate-900 dark:text-white">${escapeHtml(g.term)}</strong>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">${escapeHtml(g.cat)}</span>
          </div>
          ${g.ref ? `<div class="text-[11px] font-mono text-slate-500 dark:text-slate-400">${escapeHtml(g.ref)}</div>` : ''}
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(g.desc)}</p>
          ${ex ? `<p class="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-500/10 rounded-lg px-2.5 py-1.5"><strong>Esempio:</strong> ${escapeHtml(ex)}</p>` : ''}
          ${g.note ? `<p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-l-2 border-amber-400/70 pl-2.5">${escapeHtml(g.note)}</p>` : ''}
        </div>
        ${glossaryEditor ? `<footer class="mt-auto flex flex-wrap justify-end gap-x-3 gap-y-1 pt-3">
          <button type="button" data-glossary-action="edit" data-kind="${g.kind}" data-id="${escapeHtml(g.sbId ?? g.id)}" class="text-xs font-semibold underline">Modifica</button>
          <button type="button" data-glossary-action="delete" data-kind="${g.kind}" data-id="${escapeHtml(g.sbId ?? g.id)}" class="text-xs font-semibold text-rose-700 dark:text-rose-300 underline">Elimina</button>
        </footer>` : ''}
      </div>`;
    }).join('');
  };

  function updatePersonalRows(table, remote) {
    const byId = new Map(remote.map(row => [String(row.id), row]));
    const editableFields = table === 'udienze'
      ? ['semestre', 'data', 'autorita', 'rg', 'parti', 'attivita']
      : ['materia', 'estremi', 'titolo', 'tags', 'testo', 'note'];
    const local = appState[table].filter(row => row.localBackup).flatMap(row => {
      const match = byId.get(String(row.id));
      if (!match) return [row];
      const same = editableFields.every(key => JSON.stringify(row[key] ?? null) === JSON.stringify(match[key] ?? null));
      return same ? [] : [{ ...row, id: `backup_${crypto.randomUUID()}` }];
    });
    const defaults = table === 'massime' && remote.length === 0
      ? appState.massime.filter(row => !row.localBackup && DEFAULT_MASSIME.some(item => item.id === row.id)) : [];
    appState[table] = [...remote, ...local, ...defaults];
    if (table === 'udienze') renderUdienze(); else renderMassime();
  }

  async function syncFromSupabase() {
    const signal = accountRequests.signal;
    if (!personalStorageKey) return;
    const headers = getAuthHeaders();
    await Promise.all(Object.keys(personalChanges).map(async table => {
      const revision = personalChanges[table];
      try {
        const response = await fetch(`${SUPABASE_URL}/${table}?order=id.desc`, { headers, signal });
        if (!response.ok) return;
        const rows = await response.json();
        if (signal.aborted || revision !== personalChanges[table] || !Array.isArray(rows)) return;
        if (table === 'glossario_custom') {
          customGlossaryTerms = rows.map(x => ({
            id: 'custom_' + x.id, sbId: x.id, kind: 'manual',
            term: x.term, cat: x.cat, ref: x.ref || '', desc: x.descrizione, esempio: x.esempio || '', note: x.note || ''
          }));
          window.renderFullGlossary();
        } else {
          updatePersonalRows(table, rows);
          saveState();
        }
      } catch (error) {
        if (error.name !== 'AbortError') console.warn('Sincronizzazione Supabase non riuscita.');
      }
    }));
  }

  async function writePersonalRow(table, { id, row, form, onSave }) {
    const account = personalStorageKey;
    const signal = accountRequests.signal;
    if (!account) return;
    const lock = `${account}:${table}:${id ?? 'new'}`;
    if (pendingWrites.has(lock)) return;
    pendingWrites.add(lock);
    const button = form?.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    try {
      if (!(await ensureValidSession())) {
        if (!signal.aborted) showLoginOverlay();
        return;
      }
      if (signal.aborted) return;
      const url = new URL(`${SUPABASE_URL}/${table}`);
      if (id !== undefined) url.searchParams.set('id', `eq.${id}`);
      const res = await fetch(url, {
        method: id === undefined ? 'POST' : 'DELETE', headers: getAuthHeaders(),
        body: row ? JSON.stringify(row) : undefined, signal
      });
      if (!res.ok) throw new Error('Scrittura rifiutata');
      const [saved] = await res.json();
      if (!saved) throw new Error('Nessuna riga confermata');
      if (signal.aborted) return;
      personalChanges[table]++;
      form?.reset();
      onSave(saved);
      saveState();
    } catch {
      if (!signal.aborted) showToast(id === undefined
        ? 'Salvataggio cloud non confermato. I campi compilati sono ancora disponibili.'
        : 'Eliminazione cloud non confermata. La voce è ancora visibile.');
    } finally {
      if (button) button.disabled = false;
      pendingWrites.delete(lock);
    }
  }

  window.handleAddUdienza = function (event) {
    event.preventDefault();
    const row = {
      semestre: Number(document.getElementById('ud-sem').value),
      data: document.getElementById('ud-data').value,
      autorita: document.getElementById('ud-autorita').value.trim(),
      rg: document.getElementById('ud-rg').value.trim(),
      parti: document.getElementById('ud-parti').value.trim(),
      attivita: document.getElementById('ud-attivita').value.trim()
    };
    writePersonalRow('udienze', { row, form: event.target, onSave(saved) {
      appState.udienze = [saved, ...appState.udienze.filter(item => String(item.id) !== String(saved.id))];
      document.getElementById('ud-data').value = new Date().toISOString().split('T')[0];
      renderUdienze();
      showToast('Udienza salvata in cloud.');
    } });
  };

  window.handleAddMassima = function (event) {
    event.preventDefault();
    const row = {
      materia: document.getElementById('mas-materia').value,
      estremi: document.getElementById('mas-estremi').value.trim(),
      titolo: document.getElementById('mas-titolo').value.trim(),
      tags: (document.getElementById('mas-tags').value || '').split(',').map(t => t.trim()).filter(Boolean),
      testo: document.getElementById('mas-testo').value.trim(),
      note: document.getElementById('mas-note').value.trim()
    };
    writePersonalRow('massime', { row, form: event.target, onSave(saved) {
      appState.massime = [saved, ...appState.massime.filter(item => String(item.id) !== String(saved.id))];
      renderMassime();
      showToast('Massima salvata in cloud.');
    } });
  };

  function deletePersonalRow(table, id) {
    if (!personalStorageKey) return;
    const record = appState[table].find(row => String(row.id) === String(id));
    if (!record) return;
    function remove() {
      appState[table] = appState[table].filter(row => String(row.id) !== String(id));
      if (table === 'udienze') renderUdienze(); else renderMassime();
      showToast('Voce rimossa.');
    }
    if (record.localBackup || (table === 'massime' && DEFAULT_MASSIME.some(item => item.id === record.id))) {
      personalChanges[table]++;
      remove();
      saveState();
    } else {
      writePersonalRow(table, { id, onSave: remove });
    }
  }

  window.deleteUdienza = id => deletePersonalRow('udienze', id);
  window.deleteMassima = id => deletePersonalRow('massime', id);

  document.querySelector('main').addEventListener('click', event => {
    const button = event.target.closest('[data-delete-udienza], [data-delete-massima], [data-copy-massima]');
    if (!button || !personalStorageKey) return;
    if (button.dataset.deleteUdienza !== undefined) window.deleteUdienza(button.dataset.deleteUdienza);
    if (button.dataset.deleteMassima !== undefined) window.deleteMassima(button.dataset.deleteMassima);
    if (button.dataset.copyMassima !== undefined) copyMassimaCitation(button.dataset.copyMassima);
  });

  window.handleAddGlossaryTerm = function (e) {
    e.preventDefault();
    if (!glossaryEditor) return;
    const row = {
      term: document.getElementById('gl-term').value.trim(),
      cat: document.getElementById('gl-cat').value,
      ref: document.getElementById('gl-ref').value.trim(),
      descrizione: document.getElementById('gl-desc').value.trim(),
      esempio: document.getElementById('gl-esempio').value.trim()
    };
    writePersonalRow('glossario_custom', { row, form: e.target, onSave(x) {
      customGlossaryTerms.unshift({
        id: 'custom_' + x.id, sbId: x.id, kind: 'manual',
        term: x.term, cat: x.cat, ref: x.ref || '', desc: x.descrizione, esempio: x.esempio || '', note: ''
      });
      window.renderFullGlossary();
      showToast('Nuovo termine salvato in cloud.');
    } });
  };

  window.pfBaseGlossaryTerms = () => GLOSSARY_TERMS.flatMap(term => {
    const override = glossaryOverrides.get(term.id);
    if (override?.hidden) return [];
    return [{ ...term, kind: 'base', ...(override ? {
      term: override.term, cat: override.category, desc: override.definition, ref: override.source, esempio: override.example
    } : {}) }];
  });

  function glossaryTerms() {
    return [...customGlossaryTerms, ...agentGlossaryTerms, ...window.pfBaseGlossaryTerms()];
  }

  function renderGlossaryViews() {
    window.renderFullGlossary();
    renderHomeGlossary();
  }

  async function glossaryApi(endpoint, body) {
    const signal = accountRequests.signal;
    const token = await window.pfAgentToken();
    if (!token) throw new Error('Accedi di nuovo per gestire il Glossario.');
    signal.throwIfAborted();
    const response = await fetch(`/api/agent/${endpoint}`, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body), signal
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Impossibile aggiornare il Glossario.');
    return data;
  }

  const glossaryDialog = document.getElementById('glossary-editor');
  const glossaryForm = glossaryDialog.querySelector('form');
  const glossaryStatus = document.getElementById('glossary-editor-status');
  for (const category of glossaryCategories) glossaryForm.elements.category.add(new Option(category, category));
  document.getElementById('glossary-editor-close').onclick = () => glossaryDialog.close();

  async function saveGlossary(term, action, values = {}) {
    if (glossaryBusy || !glossaryEditor) return;
    glossaryBusy = true;
    const submit = glossaryForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    glossaryStatus.textContent = 'Salvataggio…';
    const session = glossarySession;
    try {
      const id = String(term.sbId ?? term.id);
      await glossaryApi('glossary-edit', { kind: term.kind, id, action, ...values });
      if (session !== glossarySession) return;
      if (term.kind === 'base') glossaryOverrides.set(id, { ...values, hidden: action === 'delete' });
      else {
        const list = term.kind === 'manual' ? customGlossaryTerms : agentGlossaryTerms;
        const index = list.findIndex(item => item.id === term.id);
        if (index >= 0) {
          if (action === 'delete') list.splice(index, 1);
          else list[index] = { ...list[index], term: values.term.trim(), cat: values.category, desc: values.definition.trim(),
            ref: values.source.trim(), esempio: values.example?.trim() };
        }
      }
      if (glossaryDialog.open) glossaryDialog.close();
      renderGlossaryViews();
      showToast(action === 'delete' ? 'Voce eliminata dal Glossario.' : 'Modifiche salvate.');
    } catch (error) {
      if (session !== glossarySession) return;
      if (glossaryDialog.open) glossaryStatus.textContent = error.message;
      else showToast(error.message);
    } finally {
      submit.disabled = false;
      glossaryBusy = false;
    }
  }

  document.getElementById('full-glossary-grid').addEventListener('click', event => {
    const button = event.target.closest('[data-glossary-action]');
    if (!button || !glossaryEditor || glossaryBusy) return;
    const term = glossaryTerms().find(item => item.kind === button.dataset.kind && String(item.sbId ?? item.id) === button.dataset.id);
    if (!term) return;
    if (button.dataset.glossaryAction === 'delete') {
      if (window.confirm(`Eliminare «${term.term}» dal Glossario?`)) saveGlossary(term, 'delete');
      return;
    }
    editingTerm = term;
    const fields = glossaryForm.elements;
    fields.term.value = term.term;
    fields.category.value = glossaryCategories.includes(term.cat) ? term.cat : 'Basi';
    fields.definition.value = term.desc;
    fields.source.value = term.ref || '';
    fields.example.value = term.esempio ?? GLOSSARY_EXAMPLES[term.id] ?? '';
    document.getElementById('glossary-editor-example').classList.toggle('hidden', term.kind === 'agent');
    glossaryStatus.textContent = '';
    glossaryDialog.showModal();
  });

  glossaryForm.addEventListener('submit', event => {
    event.preventDefault();
    saveGlossary(editingTerm, 'edit', Object.fromEntries(new FormData(glossaryForm)));
  });

  document.addEventListener('pf-authenticated', async () => {
    const session = ++glossarySession;
    try {
      const { editor } = await glossaryApi('glossary-access');
      if (session !== glossarySession) return;
      glossaryEditor = editor === true;
      const add = document.getElementById('glossary-owner-add');
      if (add) add.hidden = !glossaryEditor;
      if (glossaryEditor && (readLocalJSON(LEGACY_STORAGE_KEY) || localStorage.getItem('pf_pratica_start_date'))
          && !document.getElementById('pf-legacy-backup')) {
        const button = document.createElement('button');
        button.type = 'button';
        button.id = 'pf-legacy-backup';
        button.className = 'rounded-xl border border-slate-300 px-3 py-2 text-sm';
        button.textContent = 'Esporta backup della versione precedente';
        button.addEventListener('click', exportLegacyPersonalBackup);
        document.getElementById('pf-logout-btn')?.before(button);
      }
      renderGlossaryViews();
    } catch {
      // I comandi restano nascosti se non si riesce a verificare il proprietario.
    }
  });

  document.addEventListener('pf-login-required', () => {
    glossarySession++;
    glossaryEditor = false;
    customGlossaryTerms = [];
    const add = document.getElementById('glossary-owner-add');
    if (add) add.hidden = true;
    if (glossaryDialog.open) glossaryDialog.close();
    renderGlossaryViews();
  });

  fetch('/api/agent/glossary-overrides').then(response => response.ok ? response.json() : null).then(data => {
    if (!data) return;
    for (const item of data.overrides) glossaryOverrides.set(item.id, item);
    renderGlossaryViews();
  }).catch(() => {});

  window.addEventListener('storage', event => {
    if (event.key !== SESSION_KEY || event.newValue) return;
    clearSession();
    showLoginOverlay();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUpgrades);
  } else {
    initUpgrades();
  }
})();
