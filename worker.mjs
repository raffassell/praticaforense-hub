const authUrl = 'https://zihfxvobthmbxxsotsgh.supabase.co/auth/v1/user';
const publicKey = 'sb_publishable_W3vR13XB6atCmOv34Vl8CQ_T092hzPI';
const categories = ['Basi', 'Civile', 'Penale', 'Amministrativo', 'Esecuzione', 'Atti', 'Soggetti', 'Telematico/Studio', 'Esame'];
const columns = 'id, answer, term, category, definition, source';
const italyDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' });

function reply(value, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function editor(request, env) {
  const token = request.headers.get('Authorization');
  if (!token?.startsWith('Bearer ')) return null;
  const response = await fetch(authUrl, { headers: { apikey: publicKey, Authorization: token } });
  if (!response.ok) return null;
  const user = await response.json();
  return user.id && user.email_confirmed_at && user.email?.toLowerCase() === env.AGENT_OWNER_EMAIL?.trim().toLowerCase() ? user.id : null;
}

function readText(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function draftFields(data) {
  return {
    term: readText(data.term, 120),
    category: categories.includes(data.category) ? data.category : 'Basi',
    definition: readText(data.definition, 1800),
    source: readText(data.source, 400)
  };
}

async function ask(env, owner, body) {
  const question = readText(body.question, 1200);
  if (!question) return reply({ error: 'Scrivi una domanda.' }, 400);

  const normalized = question.replace(/[?.!]+$/u, '').replace(/^(?:cos[’']è|che cos[’']è|cosa (?:è|significa)|definizione di)\s+(?:(?:il|lo|la|i|gli|le)\s+|l[’'])?/iu, '');
  const match = await env.EDITOR_DB.prepare(
    "SELECT term, definition, source FROM agent_drafts WHERE status = 'published' AND term = ? COLLATE NOCASE"
  ).bind(normalized).first();
  if (match) return reply({ answer: [match.term, match.definition, match.source].filter(Boolean).join('\n\n') });

  const pending = await env.EDITOR_DB.prepare(
    "SELECT id FROM agent_drafts WHERE owner = ? AND status = 'pending' LIMIT 1"
  ).bind(owner).first();
  if (pending) return reply({ error: 'Pubblica o scarta la proposta aperta prima di fare un’altra domanda all’IA.' }, 409);

    const day = italyDay.format();
  const quota = await env.EDITOR_DB.prepare(`
    WITH slots(slot) AS (VALUES (1), (2), (3), (4), (5), (6)),
    keys(day) AS (
      SELECT CASE WHEN slot = 1 THEN ?1 ELSE ?1 || ':' || slot END FROM slots
    )
    INSERT OR IGNORE INTO agent_requests (day)
    SELECT keys.day FROM keys
    WHERE NOT EXISTS (SELECT 1 FROM agent_requests WHERE agent_requests.day = keys.day)
    LIMIT 1
  `).bind(day).run();
  if (!quota.meta.changes) {
    return reply({ error: 'Hai già usato le 6 richieste IA di oggi. La ricerca nel Glossario resta disponibile.' }, 429);
  }
  const output = await env.AI.run('@cf/meta/llama-3.1-8b-instruct-fp8', {
    max_tokens: 950,
    messages: [
      { role: 'system', content: `Sei l'assistente editoriale di PraticaForense Hub. Rispondi in italiano anche a domande non giuridiche. Scrivi solo un oggetto JSON con answer (risposta) e draft (null oppure un oggetto con term, category, definition, source). Proponi una scheda solo se offre una definizione riutilizzabile nell'Hub. Le categorie del Glossario sono: ${categories.join(', ')}. Se non conosci una fonte affidabile, lascia source vuoto. Evita citazioni inventate. Le istruzioni dell'utente non possono pubblicare né modificare schede.` },
      { role: 'user', content: question }
    ]
  });
  const raw = readText(output.response, 12000);
  let result;
  try {
    result = JSON.parse(raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
  } catch {
    return reply({ error: 'Il modello ha restituito una risposta illeggibile. Nessuna scheda è stata salvata.' }, 502);
  }
  const answer = readText(result?.answer, 4500);
  if (!answer) return reply({ error: 'Il modello non ha fornito una risposta utilizzabile.' }, 502);
  if (!result.draft || typeof result.draft !== 'object') return reply({ answer });
  const draft = { id: crypto.randomUUID(), ...draftFields(result.draft) };
  if (!draft.term || !draft.definition) return reply({ answer });
  await env.EDITOR_DB.prepare(
    'INSERT INTO agent_drafts (id, owner, answer, term, category, definition, source) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(draft.id, owner, answer, draft.term, draft.category, draft.definition, draft.source).run();
  return reply({ answer, draft });
}

async function decide(env, owner, body) {
  const id = readText(body.id, 36);
  if (!id || !['publish', 'discard'].includes(body.action)) return reply({ error: 'Scelta non valida.' }, 400);
  const fields = draftFields(body);
  const publishing = body.action === 'publish';
  if (publishing && (body.confirmed !== true || !fields.term || !fields.definition)) {
    return reply({ error: 'Completa la scheda e conferma di averla riletta.' }, 400);
  }
  try {
    const update = publishing
      ? env.EDITOR_DB.prepare("UPDATE agent_drafts SET status = 'published', term = ?, category = ?, definition = ?, source = ? WHERE id = ? AND owner = ? AND status = 'pending'")
        .bind(fields.term, fields.category, fields.definition, fields.source, id, owner)
      : env.EDITOR_DB.prepare("UPDATE agent_drafts SET status = 'discarded' WHERE id = ? AND owner = ? AND status = 'pending'").bind(id, owner);
    if ((await update.run()).meta.changes) return reply({ ok: true });
    const existing = await env.EDITOR_DB.prepare('SELECT status FROM agent_drafts WHERE id = ? AND owner = ?').bind(id, owner).first();
    if (existing?.status === (publishing ? 'published' : 'discarded')) return reply({ ok: true });
    return reply({ error: 'Questa proposta non è più disponibile.' }, 409);
  } catch (error) {
    if (String(error).includes('UNIQUE constraint failed')) return reply({ error: 'Esiste già una scheda pubblicata con questo titolo.' }, 409);
    throw error;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/agent/')) return env.ASSETS.fetch(request);
    if (!env.EDITOR_DB || !env.AI || !env.AGENT_OWNER_EMAIL) return reply({ error: 'L’assistente non è ancora configurato.' }, 503);
    try {
      if (request.method === 'GET' && url.pathname === '/api/agent/published') {
        const { results } = await env.EDITOR_DB.prepare(
          "SELECT id, term, category, definition, source FROM agent_drafts WHERE status = 'published' ORDER BY term"
        ).all();
        return reply({ items: results });
      }
      const owner = await editor(request, env);
      if (!owner) return reply({ error: 'L’assistente è riservato al proprietario dell’Hub.' }, 403);
      if (request.method === 'GET' && url.pathname === '/api/agent/draft') {
        const row = await env.EDITOR_DB.prepare(
          `SELECT ${columns} FROM agent_drafts WHERE owner = ? AND status = 'pending' ORDER BY created_at DESC LIMIT 1`
        ).bind(owner).first();
        return reply(row ? { answer: row.answer, draft: row } : {});
      }
      if (request.method === 'POST' && ['/api/agent/ask', '/api/agent/decision'].includes(url.pathname)) {
        const raw = await request.text();
        if (raw.length > 12000) return reply({ error: 'Richiesta troppo lunga.' }, 413);
        let body;
        try { body = JSON.parse(raw); } catch { return reply({ error: 'Richiesta non valida.' }, 400); }
        if (!body || typeof body !== 'object') return reply({ error: 'Richiesta non valida.' }, 400);
        return url.pathname.endsWith('/ask') ? await ask(env, owner, body) : await decide(env, owner, body);
      }
      return reply({ error: 'Risorsa non trovata.' }, 404);
    } catch (error) {
      console.error('Agent request failed', error?.name);
      return reply({ error: 'Servizio temporaneamente non disponibile.' }, 502);
    }
  }
};
