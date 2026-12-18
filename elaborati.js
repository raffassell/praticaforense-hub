(() => {
  const root = document.getElementById('elaborati-root');
  if (!root) return;
  const MAX_PAGES = 20;
  const MAX_TOTAL = 12 * 1024 * 1024;
  const MAX_IMAGE = 1536 * 1024;
  const MAX_PDF = 8 * 1024 * 1024;
  const state = {
    items: [], loaded: false, busy: false, current: null, serverPages: [],
    pending: [], objectUrls: new Map(), tab: 'foto', query: '', kind: 'Tutti',
    subject: 'Tutti', status: 'Tutti', sort: 'recenti', message: '', error: ''
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const bytesLabel = bytes => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes/1024).toFixed(0)} KB` : `${(bytes/1048576).toFixed(1)} MB`;
  const today = () => new Date().toISOString().slice(0, 10);

  root.innerHTML = `
    <section class="elaborati" aria-labelledby="elaborati-title">
      <header class="elaborati-head">
        <div><span class="elaborati-eyebrow">Archivio privato</span>
          <h2 id="elaborati-title">Elaborati corretti</h2>
          <p>Carica le foto o il PDF di un atto o parere corretto alla scuola forense. Puoi salvarlo come bozza, farlo trascrivere e analizzare, rivedere tutto e conservarlo nel tuo Hub.</p>
        </div>
        <button type="button" class="elaborati-primary" data-elab-new>＋ Nuovo elaborato</button>
      </header>
      <div class="elaborati-privacy"><strong>Privacy.</strong> Gli elaborati sono privati nel tuo account. Le foto vengono inviate a Gemini solo quando premi “Elabora con Gemini”. Puoi salvare una bozza senza elaborare e, alla fine, scegliere se conservare foto + testo oppure solo il testo.</div>
      <ol class="elaborati-steps"><li>1 · Carica pagine</li><li>2 · Ordina e descrivi</li><li>3 · Elabora</li><li>4 · Rivedi e salva</li></ol>
      <p class="elaborati-message" data-elab-message role="status"></p>
      <p class="elaborati-error" data-elab-error role="alert"></p>
      <div class="elaborati-layout">
        <aside class="elaborati-archive" aria-labelledby="elaborati-archive-title">
          <h3 id="elaborati-archive-title">I miei elaborati</h3>
          <label>Cerca<input type="search" data-elab-query placeholder="Titolo, materia, voto…"></label>
          <div class="elaborati-filter-grid">
            <label>Tipo<select data-elab-kind><option>Tutti</option><option>Atto</option><option>Parere</option></select></label>
            <label>Materia<select data-elab-subject><option>Tutti</option><option>Civile</option><option>Penale</option><option>Amministrativo</option><option>Altro</option></select></label>
            <label>Stato<select data-elab-status><option value="Tutti">Tutti</option><option value="bozza">Bozza</option><option value="elaborato">Da rivedere</option><option value="salvato">Salvato</option></select></label>
            <label>Ordina<select data-elab-sort><option value="recenti">Più recenti</option><option value="data">Data elaborato</option><option value="voto">Voto</option></select></label>
          </div>
          <div data-elab-list class="elaborati-list"><p>Caricamento archivio…</p></div>
        </aside>
        <div class="elaborati-editor" data-elab-editor></div>
      </div>
    </section>`;

  const editor = root.querySelector('[data-elab-editor]');
  const list = root.querySelector('[data-elab-list]');
  const messageEl = root.querySelector('[data-elab-message]');
  const errorEl = root.querySelector('[data-elab-error]');

  function setMessage(message = '', error = '') {
    state.message = message; state.error = error;
    messageEl.textContent = message; errorEl.textContent = error;
  }
  function setBusy(busy, message) {
    state.busy = busy;
    root.querySelectorAll('button, input, select, textarea').forEach(el => {
      if (el.matches('[data-elab-query],[data-elab-kind],[data-elab-subject],[data-elab-status],[data-elab-sort]')) return;
      el.disabled = busy;
    });
    if (message) setMessage(message);
  }

  async function api(path = '', { method = 'GET', body, apiKey = false, binary = false } = {}) {
    const token = await window.pfAgentToken?.();
    if (!token) throw new Error('Accedi di nuovo per usare Elaborati corretti.');
    const headers = { Authorization: `Bearer ${token}` };
    if (body) headers['Content-Type'] = 'application/json';
    if (apiKey) {
      const key = window.pfGeminiSessionKey?.get() || '';
      if (!key) throw new Error('Collega la tua chiave API Gemini per elaborare le pagine.');
      headers['X-Gemini-Key'] = key;
    }
    const response = await fetch(`/api/elaborati${path}`, {
      method, headers, body: body ? JSON.stringify(body) : undefined
    });
    if (binary) {
      if (!response.ok) {
        let result = {}; try { result = await response.json(); } catch {}
        throw new Error(result.error || 'Pagina non disponibile.');
      }
      return response.blob();
    }
    let result = {}; try { result = await response.json(); } catch {}
    if (!response.ok) throw new Error(result.error || 'Operazione non riuscita. Riprova.');
    return result;
  }

  function blankItem() {
    return { id: '', title: '', kind: 'Parere', subject: 'Civile', examDate: today(), grade: '', notes: '',
      status: 'bozza', keepOriginals: true, transcription: '', corrections: '', mistakes: '',
      cleanVersion: '', summary: '', uncertain: '', pageCount: 0, totalBytes: 0 };
  }
  function revokePending() {
    state.pending.forEach(page => URL.revokeObjectURL(page.url));
    state.pending = [];
  }
  function revokeServerUrls() {
    state.objectUrls.forEach(url => URL.revokeObjectURL(url));
    state.objectUrls.clear();
  }
  function newElaborato() {
    revokePending(); revokeServerUrls();
    state.current = blankItem(); state.serverPages = []; state.tab = 'foto';
    renderEditor(); setMessage('Nuovo elaborato: carica le pagine e compila i dati.');
    editor.querySelector('[name=title]')?.focus();
  }

  function filteredItems() {
    const q = state.query.trim().toLowerCase();
    const items = state.items.filter(item =>
      (state.kind === 'Tutti' || item.kind === state.kind) &&
      (state.subject === 'Tutti' || item.subject === state.subject) &&
      (state.status === 'Tutti' || item.status === state.status) &&
      (!q || [item.title,item.kind,item.subject,item.grade,item.notes,item.examDate].join(' ').toLowerCase().includes(q)));
    return items.sort((a,b) => state.sort === 'data'
      ? String(b.examDate).localeCompare(String(a.examDate))
      : state.sort === 'voto'
        ? String(b.grade).localeCompare(String(a.grade), 'it', {numeric:true})
        : String(b.updatedAt).localeCompare(String(a.updatedAt)));
  }
  function statusLabel(status) { return status === 'salvato' ? 'Salvato' : status === 'elaborato' ? 'Da rivedere' : 'Bozza'; }
  function renderList() {
    const items = filteredItems();
    list.innerHTML = items.length ? items.map(item => `
      <button type="button" class="elaborati-card ${state.current?.id === item.id ? 'is-current' : ''}" data-elab-open="${esc(item.id)}">
        <span class="elaborati-badge">${esc(item.kind)} · ${esc(item.subject)}</span>
        <strong>${esc(item.title)}</strong>
        <small>${esc(item.examDate || 'Data non indicata')}${item.grade ? ` · Voto ${esc(item.grade)}` : ''} · ${item.pageCount} pagine</small>
        <em>${statusLabel(item.status)}</em>
      </button>`).join('') : '<p class="elaborati-empty">Nessun elaborato trovato. Crea il primo con “Nuovo elaborato”.</p>';
  }

  function pagePreview(page, source, index) {
    const url = page.url || state.objectUrls.get(page.id) || '';
    const media = page.mime === 'application/pdf'
      ? (url ? `<object data="${esc(url)}" type="application/pdf" aria-label="Anteprima PDF ${esc(page.filename)}"><a href="${esc(url)}" target="_blank" rel="noopener">Apri PDF</a></object>` : '<div class="elaborati-pdf">PDF</div>')
      : (url ? `<img src="${esc(url)}" alt="Pagina ${index+1}: ${esc(page.filename)}">` : '<div class="elaborati-pdf">Caricamento…</div>');
    return `<article class="elaborati-page">
      <div class="elaborati-page-media">${media}</div>
      <strong>Pagina ${index+1}</strong><small>${esc(page.filename)} · ${bytesLabel(page.byteSize || page.size || 0)}${source === 'pending' ? ' · da caricare' : ''}</small>
      <div class="elaborati-page-actions">
        <button type="button" data-elab-move="${source}:${index}:-1" ${index===0?'disabled':''}>← Prima</button>
        <button type="button" data-elab-move="${source}:${index}:1">Dopo →</button>
        ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">Apri</a>` : ''}
        <button type="button" data-elab-remove="${source}:${index}">Elimina</button>
      </div></article>`;
  }

  function renderEditor() {
    const item = state.current || blankItem();
    const allPages = [...state.serverPages.map((p,i)=>pagePreview(p,'server',i)),
      ...state.pending.map((p,i)=>pagePreview(p,'pending',state.serverPages.length+i))].join('');
    const keyConnected = window.pfGeminiSessionKey?.connected();
    const tabs = [['foto','Foto originali'],['trascrizione','Trascrizione'],['correzioni','Correzioni del docente'],
      ['errori','Errori da non ripetere'],['pulita','Versione pulita'],['note','Note e voto']];
    editor.innerHTML = `
      <form data-elab-form>
        <div class="elaborati-editor-head"><div><span class="elaborati-badge">${esc(statusLabel(item.status))}</span>
          <h3>${item.id ? esc(item.title) : 'Nuovo elaborato corretto'}</h3></div>
          ${item.id ? '<button type="button" class="elaborati-danger" data-elab-delete>Elimina elaborato</button>' : ''}
        </div>
        <div class="elaborati-meta">
          <label class="wide">Titolo<input name="title" maxlength="180" required value="${esc(item.title)}" placeholder="Es. Parere civile – preliminare di preliminare"></label>
          <label>Tipo<select name="kind"><option ${item.kind==='Atto'?'selected':''}>Atto</option><option ${item.kind==='Parere'?'selected':''}>Parere</option></select></label>
          <label>Materia<select name="subject">${['Civile','Penale','Amministrativo','Altro'].map(s=>`<option ${item.subject===s?'selected':''}>${s}</option>`).join('')}</select></label>
          <label>Data<input name="examDate" type="date" value="${esc(item.examDate)}"></label>
          <label>Voto<input name="grade" maxlength="40" value="${esc(item.grade)}" placeholder="Es. 24/30"></label>
        </div>
        <div class="elaborati-upload" data-elab-drop>
          <strong>Foto o PDF delle pagine corrette</strong>
          <p>Massimo 20 pagine e 12 MB totali dopo la compressione. Le foto vengono ridimensionate sul dispositivo; PDF massimo 8 MB. HEIC viene convertito se il browser riesce a leggerlo.</p>
          <label class="elaborati-file">Scegli foto o PDF
            <input type="file" data-elab-files multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif,application/pdf">
          </label>
          <span>oppure trascina qui i file</span>
        </div>
        <div class="elaborati-pages">${allPages || '<p class="elaborati-empty">Nessuna pagina caricata.</p>'}</div>
        <div class="elaborati-key">
          <div><strong>Chiave API Gemini</strong><p data-elab-key-state>${keyConnected ? 'Chiave collegata per questa sessione, condivisa con l’Assistente.' : 'Nessuna chiave collegata. Serve solo per elaborare; puoi salvare la bozza senza.'}</p></div>
          <label>Chiave<input type="password" data-elab-key autocomplete="off" spellcheck="false" maxlength="200" placeholder="Incolla solo se non è già collegata"></label>
          <button type="button" data-elab-connect-key>Collega per questa sessione</button>
          ${keyConnected ? '<button type="button" data-elab-forget-key>Scollega</button>' : ''}
        </div>
        <nav class="elaborati-tabs" aria-label="Scheda elaborato">
          ${tabs.map(([id,label])=>`<button type="button" data-elab-tab="${id}" aria-pressed="${state.tab===id}">${label}</button>`).join('')}
        </nav>
        <section class="elaborati-tabpanel">
          ${state.tab==='foto' ? `<h4>Foto originali</h4><p>${state.serverPages.length + state.pending.length} pagine. Usa Prima/Dopo per correggere l’ordine prima di elaborare.</p>` : ''}
          ${state.tab==='trascrizione' ? `<label>Trascrizione modificabile<textarea name="transcription" rows="16" maxlength="45000" placeholder="Dopo l’elaborazione qui trovi la trascrizione fedele, con i passaggi incerti segnalati.">${esc(item.transcription)}</textarea></label>
            <label>Passaggi incerti<textarea name="uncertain" rows="5" maxlength="10000">${esc(item.uncertain)}</textarea></label>` : ''}
          ${state.tab==='correzioni' ? `<label>Correzioni e annotazioni del docente<textarea name="corrections" rows="14" maxlength="20000" placeholder="Correzioni distinte dal tuo testo originale.">${esc(item.corrections)}</textarea></label>
            <label>Sintesi / valutazione<textarea name="summary" rows="6" maxlength="10000">${esc(item.summary)}</textarea></label>` : ''}
          ${state.tab==='errori' ? `<label>Errori da non ripetere<textarea name="mistakes" rows="14" maxlength="20000">${esc(item.mistakes)}</textarea></label>` : ''}
          ${state.tab==='pulita' ? `<label>Versione pulita corretta<textarea name="cleanVersion" rows="18" maxlength="45000">${esc(item.cleanVersion)}</textarea></label>` : ''}
          ${state.tab==='note' ? `<label>Note personali<textarea name="notes" rows="8" maxlength="4000">${esc(item.notes)}</textarea></label>
            <label class="elaborati-check"><input type="checkbox" name="keepOriginals" ${item.keepOriginals?'checked':''}> Conserva anche foto/PDF originali nell’archivio privato</label>
            <p>Se deselezioni e salvi nell’archivio, le pagine originali vengono eliminate e resta solo il testo.</p>` : ''}
          ${!['trascrizione','correzioni','errori','pulita','note'].includes(state.tab) ? '' : ''}
          <div hidden>
            ${state.tab!=='trascrizione'?`<textarea name="transcription">${esc(item.transcription)}</textarea><textarea name="uncertain">${esc(item.uncertain)}</textarea>`:''}
            ${state.tab!=='correzioni'?`<textarea name="corrections">${esc(item.corrections)}</textarea><textarea name="summary">${esc(item.summary)}</textarea>`:''}
            ${state.tab!=='errori'?`<textarea name="mistakes">${esc(item.mistakes)}</textarea>`:''}
            ${state.tab!=='pulita'?`<textarea name="cleanVersion">${esc(item.cleanVersion)}</textarea>`:''}
            ${state.tab!=='note'?`<textarea name="notes">${esc(item.notes)}</textarea><input type="checkbox" name="keepOriginals" ${item.keepOriginals?'checked':''}>`:''}
          </div>
        </section>
        <div class="elaborati-actions">
          <button type="button" data-elab-save-draft>Salva bozza</button>
          <button type="button" class="elaborati-primary" data-elab-elaborate>Elabora con Gemini</button>
          <button type="button" class="elaborati-primary" data-elab-save-final>Salva nell’archivio</button>
          ${item.id ? '<button type="button" data-elab-export="txt">Esporta TXT</button><button type="button" data-elab-export="doc">Esporta Word</button>' : ''}
        </div>
      </form>`;
    bindEditor();
    renderList();
    if (state.busy) setBusy(true);
  }

  function formData() {
    const form = editor.querySelector('[data-elab-form]');
    const data = {};
    // Leggi direttamente i controlli: FormData escluderebbe quelli disabilitati durante upload/elaborazione.
    for (const element of form.elements) {
      if (!element.name || element.type === 'file') continue;
      data[element.name] = element.type === 'checkbox' ? element.checked : element.value;
    }
    data.keepOriginals = Boolean(form.elements.keepOriginals?.checked);
    return data;
  }
  function syncCurrentFromForm() {
    if (!state.current) state.current = blankItem();
    Object.assign(state.current, formData());
  }

  async function loadArchive(selectId = '') {
    const result = await api('');
    state.items = result.items; state.loaded = true;
    renderList();
    if (selectId) await openItem(selectId, false);
    else if (!state.current) { state.current = blankItem(); renderEditor(); }
  }
  async function openItem(id, announce = true) {
    revokePending(); revokeServerUrls();
    const result = await api(`/${encodeURIComponent(id)}`);
    state.current = result.item; state.serverPages = result.pages; state.tab = 'foto';
    renderEditor();
    await loadServerPreviews();
    if (announce) setMessage('Elaborato aperto.');
  }
  async function loadServerPreviews() {
    for (const page of state.serverPages) {
      if (state.objectUrls.has(page.id)) continue;
      try {
        const blob = await api(`/${state.current.id}/pages/${page.id}`, {binary:true});
        state.objectUrls.set(page.id, URL.createObjectURL(blob));
      } catch {}
    }
    if (state.current?.id) renderEditor();
  }

  async function compressImage(file) {
    let bitmap;
    try { bitmap = await createImageBitmap(file); }
    catch {
      throw new Error(/heic|heif/i.test(file.type + file.name)
        ? `“${file.name}” è HEIC/HEIF e questo browser non riesce a leggerlo. Convertilo in JPG o aprilo da un dispositivo che lo supporta.`
        : `“${file.name}” non è un’immagine leggibile.`);
    }
    const maxSide = 2000;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close?.();
    for (const quality of [0.86,0.76,0.66,0.56,0.46]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/jpeg',quality));
      if (blob && blob.size <= MAX_IMAGE) return blob;
    }
    throw new Error(`“${file.name}” resta troppo grande dopo la compressione. Riduci la risoluzione o dividila.`);
  }
  async function addFiles(files) {
    const incoming = [...files];
    if (!incoming.length) return;
    setBusy(true, 'Preparo le pagine…');
    try {
      for (const file of incoming) {
        if (state.serverPages.length + state.pending.length >= MAX_PAGES) throw new Error(`Massimo ${MAX_PAGES} pagine per elaborato.`);
        let blob = file, mime = file.type, name = file.name;
        if (mime === 'application/pdf' || /\.pdf$/i.test(name)) {
          mime = 'application/pdf';
          if (file.size > MAX_PDF) throw new Error(`“${name}” supera 8 MB.`);
          const head = new TextDecoder().decode(await file.slice(0,5).arrayBuffer());
          if (head !== '%PDF-') throw new Error(`“${name}” non sembra un PDF valido.`);
        } else if (/^image\/(jpeg|png|webp|heic|heif)$/.test(mime) || /\.(jpe?g|png|webp|heic|heif)$/i.test(name)) {
          blob = await compressImage(file); mime = 'image/jpeg';
          name = name.replace(/\.[^.]+$/, '') + '.jpg';
        } else throw new Error(`Formato non supportato: “${name}”. Usa JPG, PNG, WebP, HEIC leggibile o PDF.`);
        const total = state.serverPages.reduce((sum,p)=>sum+p.byteSize,0) + state.pending.reduce((sum,p)=>sum+p.size,0) + blob.size;
        if (total > MAX_TOTAL) throw new Error('Limite totale di 12 MB per elaborato raggiunto.');
        state.pending.push({ blob, mime, filename:name, size:blob.size, url:URL.createObjectURL(blob) });
      }
      syncCurrentFromForm(); renderEditor();
      setMessage(`${incoming.length} pagina/e aggiunta/e. Controlla l’ordine, poi salva o elabora.`);
    } catch (error) {
      syncCurrentFromForm(); renderEditor(); setMessage('', error.message);
    } finally { setBusy(false); }
  }

  function blobToBase64(blob) {
    return new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Lettura file non riuscita.'));
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.readAsDataURL(blob);
    });
  }
  async function ensureSavedAndUploaded() {
    syncCurrentFromForm();
    const data = formData();
    if (!data.title.trim()) throw new Error('Inserisci un titolo.');
    if (!state.current.id) {
      const result = await api('', {method:'POST', body:data});
      state.current = result.item;
    } else {
      const result = await api(`/${state.current.id}`, {method:'PATCH', body:{...data, status:state.current.status}});
      state.current = result.item;
    }
    while (state.pending.length) {
      const page = state.pending[0];
      const result = await api(`/${state.current.id}/pages`, {method:'POST', body:{
        filename:page.filename, mime:page.mime, data:await blobToBase64(page.blob)
      }});
      state.serverPages.push(result.page);
      URL.revokeObjectURL(page.url); state.pending.shift();
      renderEditor();
    }
    return state.current;
  }
  async function refreshCurrent() {
    const id = state.current.id;
    const result = await api(`/${id}`);
    state.current = result.item; state.serverPages = result.pages;
    await loadArchive(); renderEditor(); await loadServerPreviews();
  }
  async function run(action, busyMessage) {
    if (state.busy) return;
    setBusy(true, busyMessage);
    try { await action(); }
    catch (error) { setMessage('', error.message); }
    finally { setBusy(false); }
  }

  function bindEditor() {
    const form = editor.querySelector('[data-elab-form]');
    form.addEventListener('submit', event => event.preventDefault());
    const input = editor.querySelector('[data-elab-files]');
    input.addEventListener('change', () => addFiles(input.files));
    const drop = editor.querySelector('[data-elab-drop]');
    ['dragenter','dragover'].forEach(name => drop.addEventListener(name, event => { event.preventDefault(); drop.classList.add('is-drag'); }));
    ['dragleave','drop'].forEach(name => drop.addEventListener(name, event => { event.preventDefault(); drop.classList.remove('is-drag'); }));
    drop.addEventListener('drop', event => addFiles(event.dataTransfer.files));
    editor.querySelectorAll('[data-elab-tab]').forEach(button => button.addEventListener('click', () => {
      syncCurrentFromForm(); state.tab = button.dataset.elabTab; renderEditor();
    }));
    editor.querySelector('[data-elab-connect-key]')?.addEventListener('click', () => {
      const value = editor.querySelector('[data-elab-key]').value.trim();
      if (!/^[!-~]{20,200}$/.test(value)) { setMessage('', 'Controlla il formato della chiave Gemini.'); return; }
      window.pfGeminiSessionKey?.set(value); syncCurrentFromForm(); renderEditor();
      setMessage('Chiave collegata solo per questa sessione.');
    });
    editor.querySelector('[data-elab-forget-key]')?.addEventListener('click', () => {
      window.pfGeminiSessionKey?.set(''); syncCurrentFromForm(); renderEditor(); setMessage('Chiave scollegata.');
    });
    editor.querySelectorAll('[data-elab-move]').forEach(button => button.addEventListener('click', () => run(async () => {
      const [source,indexRaw,deltaRaw] = button.dataset.elabMove.split(':');
      const index = Number(indexRaw), delta = Number(deltaRaw);
      syncCurrentFromForm();
      if (source === 'pending') {
        const target = index + delta;
        if (target < 0 || target >= state.pending.length) return;
        [state.pending[index],state.pending[target]] = [state.pending[target],state.pending[index]];
        renderEditor(); return;
      }
      const target = index + delta;
      if (target < 0 || target >= state.serverPages.length) return;
      [state.serverPages[index],state.serverPages[target]] = [state.serverPages[target],state.serverPages[index]];
      renderEditor();
      await api(`/${state.current.id}/pages/order`, {method:'PATCH', body:{ids:state.serverPages.map(p=>p.id)}});
      setMessage('Ordine pagine aggiornato.');
    }, 'Riordino pagine…')));
    editor.querySelectorAll('[data-elab-remove]').forEach(button => button.addEventListener('click', () => run(async () => {
      const [source,indexRaw] = button.dataset.elabRemove.split(':'); const index = Number(indexRaw);
      syncCurrentFromForm();
      if (source === 'pending') {
        URL.revokeObjectURL(state.pending[index].url); state.pending.splice(index,1); renderEditor(); return;
      }
      if (!confirm('Eliminare questa pagina originale?')) return;
      const page = state.serverPages[index];
      await api(`/${state.current.id}/pages/${page.id}`, {method:'DELETE'});
      if (state.objectUrls.has(page.id)) { URL.revokeObjectURL(state.objectUrls.get(page.id)); state.objectUrls.delete(page.id); }
      state.serverPages.splice(index,1); renderEditor(); await loadArchive(); setMessage('Pagina eliminata.');
    }, 'Elimino pagina…')));
    editor.querySelector('[data-elab-save-draft]')?.addEventListener('click', () => run(async () => {
      await ensureSavedAndUploaded();
      const result = await api(`/${state.current.id}`, {method:'PATCH', body:{...formData(), status:'bozza'}});
      state.current = result.item; await loadArchive(); renderEditor(); await loadServerPreviews();
      setMessage('Bozza salvata nel tuo archivio privato.');
    }, 'Salvo la bozza e carico le pagine…'));
    editor.querySelector('[data-elab-elaborate]')?.addEventListener('click', () => run(async () => {
      if (!window.pfGeminiSessionKey?.connected()) throw new Error('Collega la tua chiave API Gemini per elaborare le pagine.');
      await ensureSavedAndUploaded();
      if (!state.serverPages.length) throw new Error('Carica almeno una foto o un PDF prima di elaborare.');
      setMessage('Gemini sta leggendo le pagine…');
      const result = await api(`/${state.current.id}/elaborate`, {method:'POST', body:{}, apiKey:true});
      state.current = result.item; state.tab = 'trascrizione';
      await loadArchive(); renderEditor(); await loadServerPreviews();
      setMessage('Elaborazione pronta: rivedi trascrizione, correzioni e versione pulita prima di salvare.');
    }, 'Salvo e preparo l’elaborazione…'));
    editor.querySelector('[data-elab-save-final]')?.addEventListener('click', () => run(async () => {
      await ensureSavedAndUploaded();
      const data = formData();
      const result = await api(`/${state.current.id}`, {method:'PATCH', body:{...data, status:'salvato'}});
      state.current = result.item;
      if (!data.keepOriginals) { revokeServerUrls(); state.serverPages = []; }
      await loadArchive(); renderEditor(); await loadServerPreviews();
      setMessage(data.keepOriginals ? 'Elaborato salvato con foto e testo.' : 'Elaborato salvato solo come testo; originali eliminati.');
    }, 'Salvo nell’archivio…'));
    editor.querySelector('[data-elab-delete]')?.addEventListener('click', () => run(async () => {
      if (!confirm('Eliminare definitivamente questo elaborato e le sue pagine?')) return;
      await api(`/${state.current.id}`, {method:'DELETE'});
      revokePending(); revokeServerUrls(); state.current = blankItem(); state.serverPages = [];
      await loadArchive(); renderEditor(); setMessage('Elaborato eliminato.');
    }, 'Elimino elaborato…'));
    editor.querySelectorAll('[data-elab-export]').forEach(button => button.addEventListener('click', () => {
      syncCurrentFromForm(); const item = state.current;
      const text = `${item.title}\n${item.kind} · ${item.subject} · ${item.examDate} · Voto: ${item.grade}\n\nTRASCRIZIONE\n${item.transcription}\n\nCORREZIONI DEL DOCENTE\n${item.corrections}\n\nERRORI DA NON RIPETERE\n${item.mistakes}\n\nVERSIONE PULITA\n${item.cleanVersion}\n\nNOTE\n${item.notes}`;
      const type = button.dataset.elabExport === 'doc' ? 'application/msword' : 'text/plain;charset=utf-8';
      const content = button.dataset.elabExport === 'doc'
        ? `<html><head><meta charset="utf-8"></head><body><pre>${esc(text)}</pre></body></html>` : text;
      const url = URL.createObjectURL(new Blob([content], {type}));
      const a = document.createElement('a'); a.href = url;
      a.download = `${item.title.replace(/[^\p{L}\p{N} -]+/gu,'').trim() || 'elaborato'}.${button.dataset.elabExport}`;
      a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
    }));
  }

  root.querySelector('[data-elab-new]').addEventListener('click', newElaborato);
  root.querySelector('[data-elab-query]').addEventListener('input', event => { state.query = event.target.value; renderList(); });
  root.querySelector('[data-elab-kind]').addEventListener('change', event => { state.kind = event.target.value; renderList(); });
  root.querySelector('[data-elab-subject]').addEventListener('change', event => { state.subject = event.target.value; renderList(); });
  root.querySelector('[data-elab-status]').addEventListener('change', event => { state.status = event.target.value; renderList(); });
  root.querySelector('[data-elab-sort]').addEventListener('change', event => { state.sort = event.target.value; renderList(); });
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-elab-open]');
    if (button) run(() => openItem(button.dataset.elabOpen), 'Apro elaborato…');
  });
  document.addEventListener('pf-gemini-key', () => { if (state.current) { syncCurrentFromForm(); renderEditor(); } });
  document.addEventListener('pf-authenticated', () => { if (!state.loaded) run(() => loadArchive(), 'Carico archivio privato…'); });
  document.addEventListener('pf-login-required', () => {
    revokePending(); revokeServerUrls(); state.items = []; state.loaded = false;
    state.current = blankItem(); state.serverPages = []; renderEditor(); renderList();
    setMessage('Accedi per vedere il tuo archivio privato.');
  });

  function showElaborati() {
    const panel = document.getElementById('atti-sub-elaborati');
    const button = document.getElementById('subtab-btn-elaborati');
    ['templates','pec','procura','mail'].forEach(name => {
      document.getElementById('atti-sub-' + name)?.classList.add('hidden');
      const btn = document.getElementById('subtab-btn-' + name);
      if (btn) btn.className = 'px-4 py-2 rounded-lg text-sm font-semibold transition';
    });
    panel?.classList.remove('hidden');
    if (button) button.className = 'px-4 py-2 rounded-lg text-sm font-semibold transition bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white';
    if (!state.loaded) run(() => loadArchive(), 'Carico archivio privato…');
    panel?.scrollIntoView({behavior:'smooth', block:'start'});
  }
  function installElaboratiSwitch() {
    if (window.switchAttiSubtab?.__elaboratiWrapped) return;
    const previousSwitch = window.switchAttiSubtab;
    const wrappedSwitch = function(view) {
      if (view === 'elaborati') {
        showElaborati();
        return;
      }
      document.getElementById('atti-sub-elaborati')?.classList.add('hidden');
      const button = document.getElementById('subtab-btn-elaborati');
      if (button) button.className = 'px-4 py-2 rounded-lg text-sm font-semibold transition';
      if (typeof previousSwitch === 'function') previousSwitch(view);
    };
    wrappedSwitch.__elaboratiWrapped = true;
    window.switchAttiSubtab = wrappedSwitch;
  }
  installElaboratiSwitch();
  // features.js sostituisce switchAttiSubtab durante il boot ritardato:
  // reinstalla il wrapper sopra la versione definitiva.
  setTimeout(installElaboratiSwitch, 300);
  window.openElaboratiCorretti = () => {
    if (typeof switchTab === 'function') switchTab('atti');
    showElaborati();
  };
  function routeElaborati() {
    if (location.hash === '#elaborati') window.openElaboratiCorretti();
  }
  window.addEventListener('hashchange', routeElaborati);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#elaborati"]');
    if (!link) return;
    event.preventDefault();
    if (location.hash !== '#elaborati') history.pushState(null, '', '#elaborati');
    window.openElaboratiCorretti();
  });
  state.current = blankItem();
  renderEditor(); renderList();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(routeElaborati, 0), {once:true});
  } else routeElaborati();
})();
