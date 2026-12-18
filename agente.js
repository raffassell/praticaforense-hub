(() => {
  const launcher = document.getElementById('agent-launcher');
  const homeLauncher = document.getElementById('agent-home');
  let opener = launcher;
  const dialog = document.getElementById('agent-chat');
  const question = document.getElementById('agent-question');
  const answer = document.getElementById('agent-answer');
  const status = document.getElementById('agent-status');
  const askForm = document.getElementById('agent-ask');
  const draftForm = document.getElementById('agent-draft');
  const { term, category, definition, source, confirmed } = draftForm.elements;
  const history = document.getElementById('agent-history');
  const deleteButton = document.getElementById('agent-delete');
  const keyInput = document.getElementById('agent-key');
  const keyState = document.getElementById('agent-key-state');
  let key = '';
  let conversation = '';
  let draftId;
  let busy = false;
  let session = new AbortController();
  let pending;

  async function api(endpoint, { body, method = body ? 'POST' : 'GET', apiKey } = {}) {
    const headers = {};
    const signal = session.signal;
    if (endpoint !== 'published') {
      const token = await window.pfAgentToken();
      if (!token) throw new Error('Accedi di nuovo per usare l’assistente.');
      headers.Authorization = `Bearer ${token}`;
    }
    if (body) headers['Content-Type'] = 'application/json';
    if (apiKey) headers['X-Gemini-Key'] = apiKey;
    const response = await fetch(`/api/agent/${endpoint}`, {
      headers, method, body: body && JSON.stringify(body), signal
    });
    let result;
    try { result = await response.json(); } catch { result = {}; }
    signal.throwIfAborted();
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
      throw new Error(result.error || 'L’assistente non è ancora attivo su questo sito.');
    }
    return result;
  }

  function rememberKey(value) {
    key = value;
    keyInput.value = '';
    keyState.textContent = key ? 'Chiave collegata per questa sessione.' : 'Nessuna chiave collegata.';
    document.dispatchEvent(new CustomEvent('pf-gemini-key', { detail: { connected: Boolean(key) } }));
  }

  // Condivisa solo in memoria con Elaborati corretti: mai localStorage/sessionStorage.
  window.pfGeminiSessionKey = {
    get: () => key,
    set: value => rememberKey(value || ''),
    connected: () => Boolean(key)
  };

  function showTurn(turn) {
    const article = document.createElement('article');
    for (const [label, value] of [['Tu', turn.question], ['Assistente', turn.answer]]) {
      const line = document.createElement('p');
      const name = document.createElement('strong');
      name.textContent = label;
      line.append(name, document.createTextNode(`\n${value}`));
      article.append(line);
    }
    answer.append(article);
    answer.scrollTop = answer.scrollHeight;
  }

  async function loadHistory() {
    const result = await api('history');
    history.replaceChildren(new Option('Nuova conversazione', ''));
    for (const thread of result.threads) history.add(new Option(thread.title, thread.id));
    history.value = conversation;
    showDraft(result.draft);
  }

  async function loadConversation(id) {
    const result = id ? await api(`conversation?id=${encodeURIComponent(id)}`) : { turns: [] };
    conversation = id;
    pending = undefined;
    history.value = id;
    deleteButton.hidden = !id;
    answer.replaceChildren();
    for (const turn of result.turns) showTurn(turn);
  }

  async function refreshPublished() {
    try {
      const { items } = await api('published');
      window.pfUpdateAgentGlossary(items);
    } catch {
      // Il Glossario locale resta utilizzabile anche in assenza del Worker.
    }
  }

  function showDraft(draft) {
    draftId = draft?.id;
    draftForm.hidden = !draftId;
    if (!draftId) return;
    term.value = draft.term;
    category.value = draft.category;
    definition.value = draft.definition;
    source.value = draft.source;
    confirmed.checked = false;
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    const controls = [...dialog.querySelectorAll('button[type="submit"], [data-discard], #agent-history, #agent-new, #agent-delete')];
    controls.forEach(button => { button.disabled = true; });
    status.textContent = 'Operazione in corso…';
    try {
      status.textContent = await action() || '';
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = error.message;
    } finally {
      busy = false;
      controls.forEach(button => { button.disabled = false; });
    }
  }

  function openChat(event) {
    opener = event.currentTarget;
    dialog.showModal();
    question.focus();
    run(loadHistory);
  }
  launcher.addEventListener('click', openChat);
  homeLauncher?.addEventListener('click', openChat);
  document.getElementById('agent-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { if (!opener.hidden) opener.focus(); });

  document.getElementById('agent-key-form').addEventListener('submit', event => {
    event.preventDefault();
    const value = keyInput.value.trim();
        if (!/^[!-~]{20,200}$/.test(value)) {
      keyState.textContent = 'Controlla il formato della chiave Gemini.';
      return;
    }
    rememberKey(value);
    question.focus();
  });
  document.getElementById('agent-forget-key').addEventListener('click', () => rememberKey(''));
  history.addEventListener('change', () => run(() => loadConversation(history.value)));
  document.getElementById('agent-new').addEventListener('click', () => run(() => loadConversation('')));
  deleteButton.addEventListener('click', () => {
    if (!window.confirm('Eliminare questa conversazione e i suoi messaggi?')) return;
    run(async () => {
      await api(`conversation?id=${encodeURIComponent(conversation)}`, { method: 'DELETE' });
      await loadConversation('');
      await loadHistory();
      return 'Conversazione eliminata.';
    });
  });
  askForm.addEventListener('submit', event => {
    event.preventDefault();
    run(async () => {
      const text = question.value.trim();
      if (!text) return 'Scrivi una domanda.';
      const existing = window.pfFindGlossaryTerm(text);
      const glossaryAnswer = existing ? [existing.term, existing.desc, existing.ref].filter(Boolean).join('\n\n') : '';
      if (!glossaryAnswer && !key) return 'Collega la tua chiave API Gemini per fare una domanda nuova.';
      if (pending?.question !== text) pending = { id: crypto.randomUUID(), conversation: conversation || crypto.randomUUID(), question: text };
      const result = await api('ask', { body: { ...pending, glossaryAnswer }, apiKey: glossaryAnswer ? '' : key });
      conversation = pending.conversation;
      pending = undefined;
      showTurn({ question: text, answer: result.answer });
      if (result.draft) showDraft(result.draft);
      question.value = '';
      deleteButton.hidden = false;
      await loadHistory();
      return result.fromGlossary ? 'Risposta dal Glossario.' : '';
    });
  });
  draftForm.addEventListener('input', event => {
    if (event.target !== confirmed) confirmed.checked = false;
  });
  draftForm.addEventListener('submit', event => {
    event.preventDefault();
    run(async () => {
      await api('decision', { body: {
        id: draftId, action: 'publish', confirmed: confirmed.checked,
        term: term.value, category: category.value, definition: definition.value, source: source.value
      } });
      draftId = null;
      draftForm.hidden = true;
      await refreshPublished();
      return 'Scheda pubblicata nel Glossario.';
    });
  });
  draftForm.querySelector('[data-discard]').addEventListener('click', () => run(async () => {
    await api('decision', { body: { id: draftId, action: 'discard' } });
    draftId = null;
    draftForm.hidden = true;
    return 'Proposta scartata.';
  }));

  document.addEventListener('pf-authenticated', () => {
    launcher.hidden = false;
    if (homeLauncher) homeLauncher.hidden = false;
    refreshPublished();
  });
  document.addEventListener('pf-login-required', () => {
    session.abort();
    session = new AbortController();
    launcher.hidden = true;
    if (homeLauncher) homeLauncher.hidden = true;
    if (dialog.open) dialog.close();
    rememberKey('');
    question.value = '';
    history.replaceChildren(new Option('Nuova conversazione', ''));
    loadConversation('');
    showDraft(null);
  });
})();
