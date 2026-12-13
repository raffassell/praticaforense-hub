const authUrl = 'https://zihfxvobthmbxxsotsgh.supabase.co/auth/v1/user';
const publicKey = 'sb_publishable_W3vR13XB6atCmOv34Vl8CQ_T092hzPI';
const categories = ['Basi', 'Civile', 'Penale', 'Amministrativo', 'Esecuzione', 'Atti', 'Soggetti', 'Telematico/Studio', 'Esame'];
const columns = 'id, answer, term, category, definition, source';
const geminiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function reply(value, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function getUser(request, env) {
  const token = request.headers.get('Authorization');
  if (!token?.startsWith('Bearer ')) return null;
  const response = await fetch(authUrl, { headers: { apikey: publicKey, Authorization: token } });
  if (!response.ok) return null;
  const user = await response.json();
  if (!user.id || !user.email_confirmed_at) return null;
  const ownerEmail = env.AGENT_OWNER_EMAIL?.trim().toLowerCase();
  return { id: user.id, editor: Boolean(ownerEmail && user.email?.toLowerCase() === ownerEmail) };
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

async function gemini(key, question, history, editor) {
  const prompt = editor
    ? `Rispondi in italiano, anche a domande non giuridiche. Produci JSON con answer (testo) e draft (null o oggetto con term, category, definition, source). Proponi una scheda solo se riutilizzabile. Categorie: ${categories.join(', ')}. Lascia source vuoto se incerto e non inventare fonti.`
    : 'Rispondi in italiano, anche a domande non giuridiche. Produci un oggetto JSON con answer (testo). Evita citazioni inventate.';
  const properties = { answer: { type: 'string' } };
  if (editor) {
    properties.draft = {
      type: 'object',
      nullable: true,
      properties: {
        term: { type: 'string' },
        category: { type: 'string', enum: categories },
        definition: { type: 'string' },
        source: { type: 'string' }
      },
      required: ['term', 'category', 'definition', 'source']
    };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  let response;
  try {
    response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
         redirect: 'manual',
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: prompt }] },
        contents: [
          ...history.flatMap(turn => [
            { role: 'user', parts: [{ text: turn.question }] },
            { role: 'model', parts: [{ text: turn.answer }] }
          ]),
          { role: 'user', parts: [{ text: question }] }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: { type: 'object', properties, required: ['answer'] },
          maxOutputTokens: 3000
        }
      })
    });
  } catch {
    if (controller.signal.aborted) return { error: 'Gemini non ha risposto entro 45 secondi.', status: 504 };
    return { error: 'Il Worker non è riuscito a connettersi a Gemini.', status: 502 };
  } finally {
    clearTimeout(timer);
  }
  if ([400, 401, 403].includes(response.status)) return { error: 'Google ha rifiutato la richiesta. Controlla che la chiave sia valida e abilitata per Gemini.', status: 403 };
  if (response.status === 429) return { error: 'La tua chiave Gemini ha raggiunto un limite di utilizzo.', status: 429 };
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = typeof data?.error?.message === 'string'
      ? data.error.message.replaceAll(key, '[chiave rimossa]').slice(0, 240)
      : 'La risposta a monte non contiene un errore JSON di Gemini.';
    return { error: `Gemini HTTP ${response.status}. ${message}`, status: 502 };
  }
  const data = await response.json().catch(() => null);
  const candidate = data?.candidates?.[0];
  const finishReason = candidate?.finishReason || data?.promptFeedback?.blockReason;
  if (finishReason === 'MAX_TOKENS') {
    return { error: 'Gemini ha raggiunto il limite di risposta. Prova a chiedere una spiegazione più breve.', status: 502 };
  }
  if (['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII'].includes(finishReason)) {
    return { error: 'Gemini ha bloccato la risposta alla domanda.', status: 422 };
  }
  const parts = candidate?.content?.parts || [];
  const text = parts.filter(part => !part.thought).map(part => part.text || '').join('').trim()
    .replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  if (text) {
    try {
      const result = JSON.parse(text);
      const answer = readText(typeof result === 'string' ? result : result?.answer, 4500);
      if (answer) return { answer, draft: result?.draft };
    } catch {
      if (!/^[{["]/.test(text)) return { answer: readText(text, 4500) };
    }
  }
  const detail = /^[A-Z_]{1,40}$/.test(finishReason || '') ? ` (${finishReason})` : '';
  return { error: `Gemini ha risposto senza un testo utilizzabile${detail}.`, status: 502 };
}

async function ask(db, user, body, key) {
  const { conversation, id } = body;
  const question = readText(body.question, 1200);
  if (!question || !uuid.test(conversation || '') || !uuid.test(id || '')) return reply({ error: 'Domanda o conversazione non valida.' }, 400);

  const normalized = question.replace(/[?.!]+$/u, '').replace(/^(?:cos[’']è|che cos[’']è|cosa (?:è|significa)|definizione di)\s+(?:(?:il|lo|la|i|gli|le)\s+|l[’'])?/iu, '');
  const match = await db.prepare(
    "SELECT term, definition, source FROM agent_drafts WHERE status = 'published' AND term = ? COLLATE NOCASE"
  ).bind(normalized).first();
  const localAnswer = match
    ? [match.term, match.definition, match.source].filter(Boolean).join('\n\n')
    : readText(body.glossaryAnswer, 4500);
  if (!localAnswer && !/^[!-~]{20,200}$/.test(key)) return reply({ error: 'Inserisci la tua chiave API Gemini.' }, 400);

  // La stessa richiesta non può invocare Gemini due volte, anche con invii concorrenti.
  const reservation = await db.prepare(
    'INSERT OR IGNORE INTO agent_chat_turns (id, owner, conversation, question) VALUES (?, ?, ?, ?)'
  ).bind(id, user.id, conversation, question).run();
  if (!reservation.meta.changes) {
    const prior = await db.prepare('SELECT question, answer FROM agent_chat_turns WHERE owner = ? AND conversation = ? AND id = ?')
      .bind(user.id, conversation, id).first();
    if (prior?.answer && prior.question === question) return reply({ answer: prior.answer });
    return reply({ error: 'Richiesta già ricevuta. Riapri la conversazione per verificare la risposta.' }, 409);
  }

  let result = { answer: localAnswer };
  if (!localAnswer) {
    const { results } = await db.prepare(
      'SELECT question, answer FROM agent_chat_turns WHERE owner = ? AND conversation = ? AND answer IS NOT NULL ORDER BY seq DESC LIMIT 8'
    ).bind(user.id, conversation).all();
    result = await gemini(key, question, results.reverse(), user.editor);
    if (result.error) {
      await db.prepare('DELETE FROM agent_chat_turns WHERE owner = ? AND id = ? AND answer IS NULL').bind(user.id, id).run();
      return reply({ error: result.error }, result.status);
    }
  }

  const saved = await db.prepare('UPDATE agent_chat_turns SET answer = ? WHERE owner = ? AND id = ?')
    .bind(result.answer, user.id, id).run();
  if (!saved.meta.changes) return reply({ error: 'La conversazione è stata eliminata.' }, 409);
  if (!user.editor || !result.draft || typeof result.draft !== 'object') return reply({ answer: result.answer, fromGlossary: Boolean(localAnswer) });
  const draft = { id: crypto.randomUUID(), ...draftFields(result.draft) };
  if (!draft.term || !draft.definition) return reply({ answer: result.answer });
  const stored = await db.prepare(`
    INSERT INTO agent_drafts (id, owner, answer, term, category, definition, source)
    SELECT ?, ?, ?, ?, ?, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM agent_drafts WHERE owner = ? AND status = 'pending')
  `).bind(draft.id, user.id, result.answer, draft.term, draft.category, draft.definition, draft.source, user.id).run();
  return reply(stored.meta.changes ? { answer: result.answer, draft } : { answer: result.answer });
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

async function changeGlossary(db, request, body) {
  const { kind, id, action } = body;
  const deleting = action === 'delete';
  if (!['edit', 'delete'].includes(action) || typeof id !== 'string' || !/^[a-z0-9_-]{1,100}$/i.test(id)) {
    return reply({ error: 'Voce o azione non valida.' }, 400);
  }
  const fields = draftFields(body);
  const example = readText(body.example, 1800);
  if (!deleting && (!fields.term || !fields.definition || !categories.includes(body.category))) {
    return reply({ error: 'Compila termine, categoria e definizione.' }, 400);
  }

  if (kind === 'base') {
    await db.prepare(`
      INSERT INTO glossary_overrides (id, hidden, term, category, definition, source, example)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET hidden = excluded.hidden, term = excluded.term,
        category = excluded.category, definition = excluded.definition, source = excluded.source, example = excluded.example
    `).bind(id, deleting ? 1 : 0, fields.term, fields.category, fields.definition, fields.source, example).run();
    return reply({ ok: true });
  }
  if (kind === 'agent' && uuid.test(id)) {
    try {
      const statement = deleting
        ? db.prepare("UPDATE agent_drafts SET status = 'discarded' WHERE id = ? AND status = 'published'").bind(id)
        : db.prepare("UPDATE agent_drafts SET term = ?, category = ?, definition = ?, source = ? WHERE id = ? AND status = 'published'")
          .bind(fields.term, fields.category, fields.definition, fields.source, id);
      return (await statement.run()).meta.changes
        ? reply({ ok: true }) : reply({ error: 'Voce non più disponibile.' }, 404);
    } catch (error) {
      if (String(error).includes('UNIQUE constraint failed')) return reply({ error: 'Esiste già una voce pubblicata con questo titolo.' }, 409);
      throw error;
    }
  }
  if (kind === 'manual' && (/^\d+$/.test(id) || uuid.test(id))) {
    const url = new URL('/rest/v1/glossario_custom', authUrl);
    url.searchParams.set('id', `eq.${id}`);
    const response = await fetch(url, {
      method: deleting ? 'DELETE' : 'PATCH',
      headers: {
        apikey: publicKey,
        Authorization: request.headers.get('Authorization'),
        Prefer: 'return=representation',
        'Content-Type': 'application/json'
      },
      body: deleting ? undefined : JSON.stringify({
        term: fields.term, cat: fields.category, descrizione: fields.definition, ref: fields.source, esempio: example
      })
    });
    if (!response.ok) return reply({ error: 'Supabase ha rifiutato la modifica del termine. Verifica le regole del Glossario.' }, response.status);
    const rows = await response.json();
    return rows.length ? reply({ ok: true }) : reply({ error: 'Voce non trovata o accesso negato da Supabase.' }, 404);
  }
  return reply({ error: 'Tipo di voce non valido.' }, 400);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/agent/')) return env.ASSETS.fetch(request);
    if (!env.EDITOR_DB) return reply({ error: 'L’assistente non è ancora configurato.' }, 503);
    try {
      if (request.method === 'GET' && url.pathname === '/api/agent/published') {
        const { results } = await env.EDITOR_DB.prepare(
          "SELECT id, term, category, definition, source FROM agent_drafts WHERE status = 'published' ORDER BY term"
        ).all();
        return reply({ items: results });
      }
      if (request.method === 'GET' && url.pathname === '/api/agent/glossary-overrides') {
        const { results: overrides } = await env.EDITOR_DB.prepare('SELECT * FROM glossary_overrides').all();
        return reply({ overrides });
      }
      const user = await getUser(request, env);
      if (!user) return reply({ error: 'Accedi con il tuo account per usare la chat.' }, 401);
      const db = env.EDITOR_DB;
      const endpoint = url.pathname.slice('/api/agent/'.length);
      if (request.method === 'GET' && endpoint === 'glossary-access') return reply({ editor: user.editor });
      if (request.method === 'GET' && endpoint === 'history') {
        const { results: threads } = await db.prepare(`
          WITH recent AS (
            SELECT conversation, MIN(seq) AS first, MAX(seq) AS latest
            FROM agent_chat_turns WHERE owner = ? AND answer IS NOT NULL
            GROUP BY conversation
          )
          SELECT recent.conversation AS id, substr(turn.question, 1, 80) AS title
          FROM recent JOIN agent_chat_turns turn ON turn.seq = recent.first
          ORDER BY recent.latest DESC
        `).bind(user.id).all();
        const draft = user.editor ? await db.prepare(
          `SELECT ${columns} FROM agent_drafts WHERE owner = ? AND status = 'pending' ORDER BY created_at DESC LIMIT 1`
        ).bind(user.id).first() : null;
        return reply({ threads, draft });
      }
      const conversation = url.searchParams.get('id') || '';
      if (endpoint === 'conversation' && uuid.test(conversation)) {
        if (request.method === 'GET') {
          const { results } = await db.prepare(
            'SELECT question, answer FROM agent_chat_turns WHERE owner = ? AND conversation = ? AND answer IS NOT NULL ORDER BY seq DESC'
          ).bind(user.id, conversation).all();
          return reply({ turns: results.reverse() });
        }
        if (request.method === 'DELETE') {
          await db.prepare('DELETE FROM agent_chat_turns WHERE owner = ? AND conversation = ?').bind(user.id, conversation).run();
          return reply({ ok: true });
        }
      }
      if (request.method === 'POST' && ['ask', 'decision', 'glossary-edit'].includes(endpoint)) {
        if (endpoint !== 'ask' && !user.editor) return reply({ error: 'Solo il proprietario può pubblicare nel Glossario.' }, 403);
        const raw = await request.text();
        if (raw.length > 12000) return reply({ error: 'Richiesta troppo lunga.' }, 413);
        let body;
        try { body = JSON.parse(raw); } catch { return reply({ error: 'Richiesta non valida.' }, 400); }
        if (!body || typeof body !== 'object') return reply({ error: 'Richiesta non valida.' }, 400);
        if (endpoint === 'glossary-edit') return await changeGlossary(db, request, body);
        return endpoint === 'ask'
          ? await ask(db, user, body, request.headers.get('X-Gemini-Key') || '')
          : await decide(env, user.id, body);
      }
      return reply({ error: 'Risorsa non trovata.' }, 404);
    } catch (error) {
      console.error('Agent request failed', error?.name);
      return reply({ error: 'Servizio temporaneamente non disponibile.' }, 502);
    }
  }
};
