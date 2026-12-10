(() => {
  const launcher = document.getElementById('agent-launcher');
  const dialog = document.getElementById('agent-chat');
  const question = document.getElementById('agent-question');
  const answer = document.getElementById('agent-answer');
  const status = document.getElementById('agent-status');
  const askForm = document.getElementById('agent-ask');
  const draftForm = document.getElementById('agent-draft');
  const { term, category, definition, source, confirmed } = draftForm.elements;
  let draftId;
  let busy = false;

  async function api(endpoint, body) {
    const headers = {};
    if (endpoint !== 'published') {
      const token = await window.pfAgentToken();
      if (!token) throw new Error('Accedi di nuovo per usare l’assistente.');
      headers.Authorization = `Bearer ${token}`;
    }
    if (body) headers['Content-Type'] = 'application/json';
    const response = await fetch(`/api/agent/${endpoint}`, {
      headers, method: body ? 'POST' : 'GET', body: body && JSON.stringify(body)
    });
    let result;
    try { result = await response.json(); } catch { result = {}; }
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
      throw new Error(result.error || 'L’assistente non è ancora attivo su questo sito.');
    }
    return result;
  }

  async function refreshPublished() {
    try {
      const { items } = await api('published');
      window.pfUpdateAgentGlossary(items);
    } catch {
      // Il Glossario locale resta utilizzabile anche in assenza del Worker.
    }
  }

  function showResult(result) {
    answer.textContent = result.answer || '';
    draftId = result.draft?.id;
    draftForm.hidden = !draftId;
    if (!draftId) return;
    term.value = result.draft.term;
    category.value = result.draft.category;
    definition.value = result.draft.definition;
    source.value = result.draft.source;
    confirmed.checked = false;
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    const buttons = [...dialog.querySelectorAll('button[type="submit"], [data-discard]')];
    buttons.forEach(button => { button.disabled = true; });
    status.textContent = 'Operazione in corso…';
    try {
      status.textContent = await action() || '';
    } catch (error) {
      status.textContent = error.message;
    } finally {
      busy = false;
      buttons.forEach(button => { button.disabled = false; });
    }
  }

  launcher.addEventListener('click', () => {
    dialog.showModal();
    question.focus();
    if (!draftId) run(async () => { const result = await api('draft'); if (result.draft) showResult(result); });
  });
  document.getElementById('agent-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => launcher.focus());

  askForm.addEventListener('submit', event => {
    event.preventDefault();
    run(async () => {
      const existing = window.pfFindGlossaryTerm(question.value);
      if (existing) {
        answer.textContent = [existing.term, existing.desc, existing.ref].filter(Boolean).join('\n\n');
        return 'Voce già presente nel Glossario.';
      }
      if (draftId) return 'Pubblica o scarta la proposta aperta prima di fare un’altra domanda all’IA.';
      showResult(await api('ask', { question: question.value }));
    });
  });
  draftForm.addEventListener('input', event => {
    if (event.target !== confirmed) confirmed.checked = false;
  });
  draftForm.addEventListener('submit', event => {
    event.preventDefault();
    run(async () => {
      await api('decision', {
        id: draftId, action: 'publish', confirmed: confirmed.checked,
        term: term.value, category: category.value, definition: definition.value, source: source.value
      });
      draftId = null;
      draftForm.hidden = true;
      await refreshPublished();
      return 'Scheda pubblicata nel Glossario.';
    });
  });
  draftForm.querySelector('[data-discard]').addEventListener('click', () => run(async () => {
    await api('decision', { id: draftId, action: 'discard' });
    draftId = null;
    draftForm.hidden = true;
    return 'Proposta scartata.';
  }));

  document.addEventListener('pf-authenticated', () => { launcher.hidden = false; refreshPublished(); });
  document.addEventListener('pf-login-required', () => {
    if (dialog.open) dialog.close();
    launcher.hidden = true;
    question.value = '';
    showResult({});
  });
})();
