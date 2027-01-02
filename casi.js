(() => {
  const root = document.getElementById('casi-root');
  if (!root) return;
  const TYPES = ['Account social bloccato', 'Contratto creator / sponsor', 'Privacy / GDPR', 'Diffamazione / reputazione', 'Altro'];
  const STATUSES = [['bozza', 'Bozza'], ['in_corso', 'In corso'], ['in_attesa', 'In attesa'], ['chiuso', 'Chiuso']];
  const SECTIONS = [
    ['inquadramento', '1 · Inquadramento giuridico'],
    ['documenti', '2 · Documenti da chiedere al cliente'],
    ['passi', '3 · Passi in ordine'],
    ['tempi', '4 · Tempi e scadenze'],
    ['preventivo', '5 · Preventivo consigliato'],
    ['testi', '6 · Testi pronti'],
    ['limiti', '7 · Limiti da comunicare']
  ];
  const state = { items: [], current: null, busy: false, loaded: false };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const statusLabel = s => (STATUSES.find(([id]) => id === s) || STATUSES[0])[1];

  root.innerHTML = `
    <section class="casi" aria-labelledby="casi-title">
      <header class="casi-head">
        <div><span class="casi-eyebrow">Consulenza sport + tech</span>
          <h2 id="casi-title">Gestione casi</h2>
          <p>Descrivi il caso del cliente in parole tue e ricevi il piano d'azione passo passo: inquadramento, documenti, passi, tempi, preventivo e testi pronti.</p>
        </div>
        <button type="button" class="casi-primary" data-casi-new>＋ Nuovo caso</button>
      </header>
      <div class="casi-privacy"><strong>Privacy.</strong> I casi sono privati nel tuo account. I dati del caso vengono inviati a Gemini solo quando premi “Genera piano d'azione”. Puoi salvare una bozza senza generare nulla.</div>
      <p class="casi-message" data-casi-message role="status"></p>
      <p class="casi-error" data-casi-error role="alert"></p>
      <div class="casi-layout">
        <aside class="casi-archive" aria-labelledby="casi-archive-title">
          <h3 id="casi-archive-title">I miei casi</h3>
          <label>Cerca<input type="search" data-casi-query placeholder="Cliente, tipo, profilo…"></label>
          <div data-casi-list class="casi-list"><p class="casi-empty">Caricamento casi…</p></div>
        </aside>
        <div class="casi-editor" data-casi-editor></div>
      </div>
    </section>`;

  const editor = root.querySelector('[data-casi-editor]');
  const list = root.querySelector('[data-casi-list]');
  const messageEl = root.querySelector('[data-casi-message]');
  const errorEl = root.querySelector('[data-casi-error]');
  const queryEl = root.querySelector('[data-casi-query]');

  function setMessage(message = '', error = '') {
    messageEl.textContent = message;
    errorEl.textContent = error;
  }
  function setBusy(busy, message) {
    state.busy = busy;
    root.querySelectorAll('button, input, select, textarea').forEach(el => {
      if (el === queryEl) return;
      el.disabled = busy;
    });
    if (message) setMessage(message);
  }

  async function api(path = '', { method = 'GET', body, apiKey = false } = {}) {
    const token = await window.pfAgentToken?.();
    if (!token) throw new Error('Accedi di nuovo per usare Gestione casi.');
    const headers = { Authorization: `Bearer ${token}` };
    if (body) headers['Content-Type'] = 'application/json';
    if (apiKey) {
      const key = window.pfGeminiSessionKey?.get() || '';
      if (!key) throw new Error('Collega la tua chiave API Gemini per generare il piano d’azione.');
      headers['X-Gemini-Key'] = key;
    }
    const response = await fetch(`/api/casi${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
    let result = {}; try { result = await response.json(); } catch {}
    if (!response.ok) throw new Error(result.error || 'Operazione non riuscita. Riprova.');
    return result;
  }

  function blank() {
    return { id: '', client: '', type: TYPES[0], profile: '', eventDate: '', description: '', status: 'bozza', plan: null, updatedAt: '' };
  }

  function renderList() {
    const q = queryEl.value.trim().toLowerCase();
    const items = state.items.filter(i => !q || [i.client, i.type, i.profile, statusLabel(i.status)].join(' ').toLowerCase().includes(q));
    list.innerHTML = items.length ? items.map(i => `
      <button type="button" class="casi-card ${state.current?.id === i.id ? 'is-current' : ''}" data-casi-open="${esc(i.id)}">
        <span class="casi-badge">${esc(i.type)}</span>
        <strong>${esc(i.client || 'Cliente senza nome')}</strong>
        <small>${esc(i.profile || '')}${i.eventDate ? ` · ${esc(i.eventDate)}` : ''}</small>
        <em>${statusLabel(i.status)}${i.plan ? ' · piano generato' : ''}</em>
      </button>`).join('')
      : '<p class="casi-empty">Nessun caso trovato. Crea il primo con “Nuovo caso”.</p>';
    list.querySelectorAll('[data-casi-open]').forEach(btn =>
      btn.addEventListener('click', () => openCase(btn.dataset.casiOpen)));
  }

  function planHtml(plan) {
    if (!plan) return '';
    return `<div class="casi-plan"><h3>Piano d'azione</h3>${SECTIONS.map(([key, label]) => `
      <section class="casi-section">
        <h4>${label}</h4>
        <div class="casi-body">${esc(plan[key] || '—')}</div>
        <button type="button" data-casi-copy="${key}">Copia questa sezione</button>
      </section>`).join('')}</div>`;
  }

  function renderEditor() {
    const item = state.current || blank();
    const keyConnected = window.pfGeminiSessionKey?.connected();
    editor.innerHTML = `
      <form data-casi-form>
        <div class="casi-grid">
          <label>Cliente<input name="client" maxlength="160" required value="${esc(item.client)}" placeholder="Es. Mario R. — e-commerce"></label>
          <label>Tipo di caso<select name="type">${TYPES.map(t => `<option ${item.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <label>Profilo / username<input name="profile" maxlength="200" value="${esc(item.profile)}" placeholder="Es. @mario.shop su Instagram"></label>
          <label>Data dell'evento<input name="eventDate" type="date" value="${esc(item.eventDate)}"></label>
          <label>Stato<select name="status">${STATUSES.map(([id, label]) => `<option value="${id}" ${item.status === id ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        </div>
        <label>Cosa è successo, in parole tue
          <textarea name="description" rows="6" maxlength="8000" required placeholder="Es. Account disabilitato per presunta violazione delle policy, vende prodotti beauty, perde circa 300 euro al giorno, ha già fatto 2 reclami automatici senza risposta.">${esc(item.description)}</textarea>
        </label>
        <div class="casi-key">
          <strong>Chiave API Gemini</strong>
          <p>${keyConnected ? 'Chiave collegata per questa sessione, condivisa con Assistente ed Elaborati.' : 'Nessuna chiave collegata. Serve solo per generare il piano; puoi salvare la bozza senza.'}</p>
          ${keyConnected ? '' : `<label>Chiave<input type="password" data-casi-key autocomplete="off" spellcheck="false" maxlength="200" placeholder="Incolla la tua chiave Gemini"></label>
          <button type="button" data-casi-connect-key>Collega per questa sessione</button>`}
        </div>
        <div class="casi-actions">
          <button type="button" data-casi-save>Salva bozza</button>
          <button type="button" class="casi-primary" data-casi-generate>Genera piano d'azione</button>
          ${item.id ? '<button type="button" class="casi-danger" data-casi-delete>Elimina caso</button>' : ''}
        </div>
      </form>
      ${planHtml(item.plan)}`;
    bindEditor();
    renderList();
    if (state.busy) setBusy(true);
  }

  function formData() {
    const form = editor.querySelector('[data-casi-form]');
    const data = {};
    for (const el of form.elements) if (el.name) data[el.name] = el.value;
    return data;
  }

  async function save() {
    const data = formData();
    if (!data.client.trim() || !data.description.trim()) throw new Error('Compila almeno cliente e descrizione del caso.');
    const id = state.current?.id;
    const result = id
      ? await api(`/${id}`, { method: 'PUT', body: data })
      : await api('', { method: 'POST', body: data });
    state.current = result.item;
    upsert(result.item);
    return result.item;
  }

  function upsert(item) {
    const idx = state.items.findIndex(i => i.id === item.id);
    if (idx >= 0) state.items[idx] = item; else state.items.unshift(item);
    state.items.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  }

  async function openCase(id) {
    try {
      setBusy(true, 'Apro il caso…');
      const result = await api(`/${id}`);
      state.current = result.item;
      setMessage('');
      renderEditor();
    } catch (e) { setMessage('', e.message); }
    finally { setBusy(false); renderEditor(); }
  }

  function bindEditor() {
    editor.querySelector('[data-casi-connect-key]')?.addEventListener('click', () => {
      const value = editor.querySelector('[data-casi-key]').value.trim();
      if (!/^[!-~]{20,200}$/.test(value)) { setMessage('', 'Controlla il formato della chiave Gemini.'); return; }
      window.pfGeminiSessionKey?.set(value);
      renderEditor();
      setMessage('Chiave collegata per questa sessione.');
    });
    editor.querySelector('[data-casi-save]')?.addEventListener('click', async () => {
      try { setBusy(true, 'Salvo la bozza…'); await save(); renderEditor(); setMessage('Bozza salvata nel tuo account.'); }
      catch (e) { setMessage('', e.message); }
      finally { setBusy(false); }
    });
    editor.querySelector('[data-casi-generate]')?.addEventListener('click', async () => {
      try {
        if (!window.pfGeminiSessionKey?.connected()) throw new Error('Collega la tua chiave API Gemini per generare il piano d’azione.');
        setBusy(true, 'Salvo il caso e genero il piano con Gemini…');
        const item = await save();
        const result = await api(`/${item.id}/generate`, { method: 'POST', body: {}, apiKey: true });
        state.current = result.item;
        upsert(result.item);
        renderEditor();
        setMessage('Piano d’azione generato e salvato nel caso.');
      } catch (e) { setMessage('', e.message); }
      finally { setBusy(false); }
    });
    editor.querySelector('[data-casi-delete]')?.addEventListener('click', async () => {
      if (!confirm('Eliminare definitivamente questo caso?')) return;
      try {
        setBusy(true, 'Elimino il caso…');
        await api(`/${state.current.id}`, { method: 'DELETE' });
        state.items = state.items.filter(i => i.id !== state.current.id);
        state.current = blank();
        renderEditor();
        setMessage('Caso eliminato.');
      } catch (e) { setMessage('', e.message); }
      finally { setBusy(false); }
    });
    editor.querySelectorAll('[data-casi-copy]').forEach(btn => btn.addEventListener('click', async () => {
      const text = state.current?.plan?.[btn.dataset.casiCopy] || '';
      try { await navigator.clipboard.writeText(text); setMessage('Sezione copiata.'); }
      catch { setMessage('', 'Copia non riuscita: seleziona il testo a mano.'); }
    }));
  }

  root.querySelector('[data-casi-new]').addEventListener('click', () => {
    state.current = blank();
    renderEditor();
    setMessage('Nuovo caso: compila i dati e genera il piano.');
    editor.querySelector('[name=client]')?.focus();
  });
  queryEl.addEventListener('input', renderList);
  document.addEventListener('pf-gemini-key', () => renderEditor());

  (async () => {
    state.current = blank();
    renderEditor();
    try {
      const result = await api('');
      state.items = result.items || [];
      state.loaded = true;
      renderList();
    } catch (e) {
      list.innerHTML = '<p class="casi-empty">Casi non caricati. Controlla di essere connessa col tuo account.</p>';
      setMessage('', e.message);
    }
  })();
})();
