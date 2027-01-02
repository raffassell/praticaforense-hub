const authUrl = 'https://zihfxvobthmbxxsotsgh.supabase.co/auth/v1/user';
const publicKey = 'sb_publishable_W3vR13XB6atCmOv34Vl8CQ_T092hzPI';
const categories = ['Basi', 'Civile', 'Penale', 'Amministrativo', 'Esecuzione', 'Atti', 'Soggetti', 'Telematico/Studio', 'Esame'];
const columns = 'id, answer, term, category, definition, source';
const geminiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const elaboratiKinds = ['Atto', 'Parere'];
const elaboratiSubjects = ['Civile', 'Penale', 'Amministrativo', 'Altro'];
const elaboratiStatuses = ['bozza', 'elaborato', 'salvato'];
const elaboratiMimes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const ELABORATI_MAX_PAGES = 20;
const ELABORATI_MAX_TOTAL_BYTES = 12 * 1024 * 1024;
const ELABORATI_MAX_IMAGE_BYTES = 1536 * 1024;
const ELABORATI_MAX_PDF_BYTES = 8 * 1024 * 1024;
const ELABORATI_CHUNK_CHARS = 180000;
const elaboratiSchemaReady = new WeakMap();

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

async function ensureElaboratiSchema(db) {
  if (!elaboratiSchemaReady.has(db)) {
    elaboratiSchemaReady.set(db, (async () => {
      const statements = [
        `CREATE TABLE IF NOT EXISTS elaborati_corretti (
          id TEXT PRIMARY KEY, owner TEXT NOT NULL, title TEXT NOT NULL,
          kind TEXT NOT NULL CHECK (kind IN ('Atto', 'Parere')),
          subject TEXT NOT NULL CHECK (subject IN ('Civile', 'Penale', 'Amministrativo', 'Altro')),
          exam_date TEXT NOT NULL DEFAULT '', grade TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'bozza' CHECK (status IN ('bozza', 'elaborato', 'salvato')),
          keep_originals INTEGER NOT NULL DEFAULT 1 CHECK (keep_originals IN (0, 1)),
          transcription TEXT NOT NULL DEFAULT '', corrections TEXT NOT NULL DEFAULT '',
          mistakes TEXT NOT NULL DEFAULT '', clean_version TEXT NOT NULL DEFAULT '',
          summary TEXT NOT NULL DEFAULT '', uncertain TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
        `CREATE INDEX IF NOT EXISTS elaborati_owner_updated ON elaborati_corretti (owner, updated_at DESC)`,
        `CREATE TABLE IF NOT EXISTS elaborati_pagine (
          id TEXT PRIMARY KEY, elaborato_id TEXT NOT NULL REFERENCES elaborati_corretti(id) ON DELETE CASCADE,
          owner TEXT NOT NULL, position INTEGER NOT NULL, filename TEXT NOT NULL,
          mime TEXT NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
          byte_size INTEGER NOT NULL, chunk_count INTEGER NOT NULL,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE (elaborato_id, position))`,
        `CREATE INDEX IF NOT EXISTS elaborati_pagine_owner ON elaborati_pagine (owner, elaborato_id, position)`,
        `CREATE TABLE IF NOT EXISTS elaborati_chunk (
          page_id TEXT NOT NULL REFERENCES elaborati_pagine(id) ON DELETE CASCADE,
          owner TEXT NOT NULL, idx INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (page_id, idx))`,
        `CREATE INDEX IF NOT EXISTS elaborati_chunk_owner ON elaborati_chunk (owner, page_id, idx)`
      ];
      for (const sql of statements) await db.prepare(sql).run();
    })().catch(error => {
      elaboratiSchemaReady.delete(db);
      throw error;
    }));
  }
  return elaboratiSchemaReady.get(db);
}

function elaboratoFields(data, partial = false) {
  const has = key => Object.prototype.hasOwnProperty.call(data || {}, key);
  const fields = {};
  if (!partial || has('title')) fields.title = readText(data.title, 180);
  if (!partial || has('kind')) fields.kind = elaboratiKinds.includes(data.kind) ? data.kind : '';
  if (!partial || has('subject')) fields.subject = elaboratiSubjects.includes(data.subject) ? data.subject : '';
  if (!partial || has('examDate')) {
    const value = readText(data.examDate, 10);
    fields.exam_date = !value || /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
  }
  if (!partial || has('grade')) fields.grade = readText(data.grade, 40);
  if (!partial || has('notes')) fields.notes = readText(data.notes, 4000);
  if (has('status')) fields.status = elaboratiStatuses.includes(data.status) ? data.status : '';
  if (has('keepOriginals')) fields.keep_originals = data.keepOriginals ? 1 : 0;
  const textLimits = {
    transcription: 45000, corrections: 20000, mistakes: 20000,
    cleanVersion: 45000, summary: 10000, uncertain: 10000
  };
  const columns = {
    transcription: 'transcription', corrections: 'corrections', mistakes: 'mistakes',
    cleanVersion: 'clean_version', summary: 'summary', uncertain: 'uncertain'
  };
  for (const [key, max] of Object.entries(textLimits)) {
    if (has(key)) fields[columns[key]] = readText(data[key], max);
  }
  return fields;
}

function publicElaborato(row) {
  if (!row) return null;
  return {
    id: row.id, title: row.title, kind: row.kind, subject: row.subject,
    examDate: row.exam_date, grade: row.grade, notes: row.notes, status: row.status,
    keepOriginals: Boolean(row.keep_originals), transcription: row.transcription,
    corrections: row.corrections, mistakes: row.mistakes, cleanVersion: row.clean_version,
    summary: row.summary, uncertain: row.uncertain, pageCount: Number(row.page_count || 0),
    totalBytes: Number(row.total_bytes || 0), createdAt: row.created_at, updatedAt: row.updated_at
  };
}

async function getOwnedElaborato(db, owner, id, detail = false) {
  const columns = detail
    ? 'e.*, (SELECT COUNT(*) FROM elaborati_pagine p WHERE p.elaborato_id = e.id AND p.owner = e.owner) AS page_count, (SELECT COALESCE(SUM(byte_size),0) FROM elaborati_pagine p WHERE p.elaborato_id = e.id AND p.owner = e.owner) AS total_bytes'
    : 'e.id, e.title, e.kind, e.subject, e.exam_date, e.grade, e.notes, e.status, e.keep_originals, e.created_at, e.updated_at, (SELECT COUNT(*) FROM elaborati_pagine p WHERE p.elaborato_id = e.id AND p.owner = e.owner) AS page_count, (SELECT COALESCE(SUM(byte_size),0) FROM elaborati_pagine p WHERE p.elaborato_id = e.id AND p.owner = e.owner) AS total_bytes';
  return db.prepare(`SELECT ${columns} FROM elaborati_corretti e WHERE e.id = ? AND e.owner = ?`).bind(id, owner).first();
}

function decodeBase64(value) {
  if (typeof value !== 'string' || !value || value.length % 4 === 1 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return null;
  try {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch { return null; }
}

function hasValidSignature(mime, bytes) {
  if (!bytes?.length) return false;
  if (mime === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/png') return [137,80,78,71,13,10,26,10].every((v, i) => bytes[i] === v);
  if (mime === 'image/webp') return String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
  if (mime === 'application/pdf') return String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-';
  return false;
}

async function readJsonBody(request, maxChars = 120000) {
  const raw = await request.text();
  if (raw.length > maxChars) return { error: reply({ error: 'Richiesta troppo grande.' }, 413) };
  try {
    const body = JSON.parse(raw);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('invalid');
    return { body };
  } catch { return { error: reply({ error: 'Richiesta non valida.' }, 400) }; }
}

async function geminiElaborato(key, elaborato, pages) {
  const properties = {
    transcription: { type: 'string' }, corrections: { type: 'string' },
    mistakes: { type: 'string' }, cleanVersion: { type: 'string' },
    summary: { type: 'string' }, uncertain: { type: 'string' }
  };
  const prompt = `Analizza le pagine di un ${elaborato.kind.toLowerCase()} di diritto ${elaborato.subject.toLowerCase()} scritto da una praticante e corretto alla scuola forense.
Restituisci solo JSON conforme allo schema, in italiano.
- transcription: trascrizione fedele del testo originale dell'elaborato, pagina per pagina, senza incorporare le correzioni del docente. Segna [illeggibile] o [incerto: ...] dove non sei sicuro; non inventare.
- corrections: correzioni, annotazioni, voti e commenti del docente, distinti chiaramente e riferiti al passaggio/pagina quando possibile. Se non ci sono correzioni visibili, dillo.
- mistakes: errori concettuali, strutturali, stilistici e formali da non ripetere, in elenco pratico.
- cleanVersion: versione pulita e corretta dell'elaborato, incorporando le correzioni certe e senza aggiungere fatti o norme non presenti/necessarie; segnala [da verificare] i punti incerti.
- summary: sintesi breve e valutazione presente sulle pagine, se leggibile.
- uncertain: elenco dei passaggi incerti/illeggibili e delle scelte interpretative.
Non attribuire al docente parole non visibili e non presentare come certe le letture dubbie.`;
  const parts = [{ text: prompt }, ...pages.map(page => ({
    inlineData: { mimeType: page.mime, data: page.data }
  }))];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  let response;
  try {
    response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      redirect: 'manual', signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: { type: 'object', properties, required: Object.keys(properties) },
          maxOutputTokens: 14000
        }
      })
    });
  } catch {
    if (controller.signal.aborted) return { error: 'Gemini non ha risposto entro 90 secondi. Le pagine restano salvate: riprova.', status: 504 };
    return { error: 'Il Worker non è riuscito a connettersi a Gemini. Le pagine restano salvate.', status: 502 };
  } finally { clearTimeout(timer); }
  if ([400, 401, 403].includes(response.status)) return { error: 'Google ha rifiutato la richiesta. Controlla che la chiave sia valida e abilitata per Gemini.', status: 403 };
  if (response.status === 429) return { error: 'La tua chiave Gemini ha raggiunto un limite di utilizzo. Riprova più tardi.', status: 429 };
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = typeof data?.error?.message === 'string'
      ? data.error.message.replaceAll(key, '[chiave rimossa]').slice(0, 240) : 'Errore Gemini non dettagliato.';
    return { error: `Elaborazione Gemini non riuscita. ${message}`, status: 502 };
  }
  const data = await response.json().catch(() => null);
  const candidate = data?.candidates?.[0];
  const finishReason = candidate?.finishReason || data?.promptFeedback?.blockReason;
  if (finishReason === 'MAX_TOKENS') return { error: 'Elaborato troppo lungo per una singola elaborazione. Dividi le pagine in due elaborati.', status: 422 };
  if (['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII'].includes(finishReason)) return { error: 'Gemini ha bloccato l’elaborazione di queste pagine.', status: 422 };
  const text = (candidate?.content?.parts || []).filter(part => !part.thought).map(part => part.text || '').join('').trim()
    .replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    const result = JSON.parse(text);
    const fields = elaboratoFields(result, true);
    if (!fields.transcription && !fields.clean_version) throw new Error('empty');
    return { fields };
  } catch {
    return { error: 'Gemini non ha restituito un’elaborazione utilizzabile. Le pagine restano salvate: riprova.', status: 502 };
  }
}

async function elaboratiApi(request, env, url) {
  if (!env.EDITOR_DB) return reply({ error: 'Archivio elaborati non ancora configurato.' }, 503);
  const user = await getUser(request, env);
  if (!user) return reply({ error: 'Accedi con il tuo account per usare Elaborati corretti.' }, 401);
  const db = env.EDITOR_DB;
  await ensureElaboratiSchema(db);
  const segments = url.pathname.split('/').filter(Boolean); // api, elaborati, id?, pages?, pageId?
  const id = segments[2] || '';
  const action = segments[3] || '';
  const pageId = segments[4] || '';

  if (!id && request.method === 'GET') {
    const { results } = await db.prepare(`
      SELECT e.id, e.title, e.kind, e.subject, e.exam_date, e.grade, e.notes, e.status,
        e.keep_originals, e.created_at, e.updated_at,
        (SELECT COUNT(*) FROM elaborati_pagine p WHERE p.elaborato_id = e.id AND p.owner = e.owner) AS page_count,
        (SELECT COALESCE(SUM(byte_size),0) FROM elaborati_pagine p WHERE p.elaborato_id = e.id AND p.owner = e.owner) AS total_bytes
      FROM elaborati_corretti e WHERE e.owner = ? ORDER BY e.updated_at DESC LIMIT 200
    `).bind(user.id).all();
    return reply({ items: results.map(publicElaborato), limits: {
      maxPages: ELABORATI_MAX_PAGES, maxTotalBytes: ELABORATI_MAX_TOTAL_BYTES,
      maxImageBytes: ELABORATI_MAX_IMAGE_BYTES, maxPdfBytes: ELABORATI_MAX_PDF_BYTES
    }});
  }

  if (!id && request.method === 'POST') {
    const parsed = await readJsonBody(request);
    if (parsed.error) return parsed.error;
    const fields = elaboratoFields(parsed.body);
    if (!fields.title || !fields.kind || !fields.subject || fields.exam_date === null) {
      return reply({ error: 'Compila titolo, tipo e materia con valori validi.' }, 400);
    }
    const newId = crypto.randomUUID();
    await db.prepare(`
      INSERT INTO elaborati_corretti (id, owner, title, kind, subject, exam_date, grade, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(newId, user.id, fields.title, fields.kind, fields.subject, fields.exam_date, fields.grade, fields.notes).run();
    return reply({ item: publicElaborato(await getOwnedElaborato(db, user.id, newId, true)) }, 201);
  }

  if (!uuid.test(id)) return reply({ error: 'Elaborato non trovato.' }, 404);
  const existing = await getOwnedElaborato(db, user.id, id, true);
  if (!existing) return reply({ error: 'Elaborato non trovato.' }, 404);

  if (!action && request.method === 'GET') {
    const { results: pages } = await db.prepare(`
      SELECT id, position, filename, mime, byte_size, created_at
      FROM elaborati_pagine WHERE elaborato_id = ? AND owner = ? ORDER BY position
    `).bind(id, user.id).all();
    return reply({ item: publicElaborato(existing), pages: pages.map(page => ({
      id: page.id, position: page.position, filename: page.filename, mime: page.mime,
      byteSize: page.byte_size, createdAt: page.created_at
    }))});
  }

  if (!action && request.method === 'PATCH') {
    const parsed = await readJsonBody(request, 180000);
    if (parsed.error) return parsed.error;
    const fields = elaboratoFields(parsed.body, true);
    if (fields.title === '' || fields.kind === '' || fields.subject === '' || fields.status === '' || fields.exam_date === null) {
      return reply({ error: 'Alcuni campi non sono validi.' }, 400);
    }
    const entries = Object.entries(fields);
    if (!entries.length) return reply({ error: 'Nessuna modifica da salvare.' }, 400);
    const assignments = entries.map(([column]) => `${column} = ?`).join(', ');
    await db.prepare(`UPDATE elaborati_corretti SET ${assignments}, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND owner = ?`)
      .bind(...entries.map(([, value]) => value), id, user.id).run();
    if (fields.keep_originals === 0) {
      await db.batch([
        db.prepare('DELETE FROM elaborati_chunk WHERE owner = ? AND page_id IN (SELECT id FROM elaborati_pagine WHERE elaborato_id = ? AND owner = ?)').bind(user.id, id, user.id),
        db.prepare('DELETE FROM elaborati_pagine WHERE elaborato_id = ? AND owner = ?').bind(id, user.id)
      ]);
    }
    return reply({ item: publicElaborato(await getOwnedElaborato(db, user.id, id, true)) });
  }

  if (!action && request.method === 'DELETE') {
    await db.batch([
      db.prepare('DELETE FROM elaborati_chunk WHERE owner = ? AND page_id IN (SELECT id FROM elaborati_pagine WHERE elaborato_id = ? AND owner = ?)').bind(user.id, id, user.id),
      db.prepare('DELETE FROM elaborati_pagine WHERE elaborato_id = ? AND owner = ?').bind(id, user.id),
      db.prepare('DELETE FROM elaborati_corretti WHERE id = ? AND owner = ?').bind(id, user.id)
    ]);
    return reply({ ok: true });
  }

  if (action === 'pages' && !pageId && request.method === 'POST') {
    const parsed = await readJsonBody(request, 12 * 1024 * 1024);
    if (parsed.error) return parsed.error;
    const { filename, mime, data } = parsed.body;
    const safeFilename = readText(filename, 180).replace(/[\\/\0]/g, '_') || 'pagina';
    if (!elaboratiMimes.includes(mime) || typeof data !== 'string') {
      return reply({ error: 'Formato non supportato. Usa JPG, PNG, WebP o PDF.' }, 415);
    }
    const bytes = decodeBase64(data);
    if (!bytes || !hasValidSignature(mime, bytes)) return reply({ error: 'Il file non corrisponde al formato dichiarato.' }, 415);
    const maxBytes = mime === 'application/pdf' ? ELABORATI_MAX_PDF_BYTES : ELABORATI_MAX_IMAGE_BYTES;
    if (bytes.length > maxBytes) {
      return reply({ error: mime === 'application/pdf'
        ? 'PDF troppo grande: massimo 8 MB.' : 'Immagine troppo grande dopo la compressione: massimo 1,5 MB.' }, 413);
    }
    if (Number(existing.page_count) >= ELABORATI_MAX_PAGES) return reply({ error: `Massimo ${ELABORATI_MAX_PAGES} pagine per elaborato.` }, 413);
    if (Number(existing.total_bytes) + bytes.length > ELABORATI_MAX_TOTAL_BYTES) {
      return reply({ error: 'Limite totale di 12 MB per elaborato raggiunto.' }, 413);
    }
    const newPageId = crypto.randomUUID();
    const chunks = [];
    for (let offset = 0; offset < data.length; offset += ELABORATI_CHUNK_CHARS) chunks.push(data.slice(offset, offset + ELABORATI_CHUNK_CHARS));
    const position = Number(existing.page_count);
    await db.batch([
      db.prepare(`INSERT INTO elaborati_pagine
        (id, elaborato_id, owner, position, filename, mime, byte_size, chunk_count)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(newPageId, id, user.id, position, safeFilename, mime, bytes.length, chunks.length),
      ...chunks.map((chunk, idx) => db.prepare(
        'INSERT INTO elaborati_chunk (page_id, owner, idx, data) VALUES (?, ?, ?, ?)'
      ).bind(newPageId, user.id, idx, chunk)),
      db.prepare('UPDATE elaborati_corretti SET keep_originals = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND owner = ?').bind(id, user.id)
    ]);
    return reply({ page: { id: newPageId, position, filename: safeFilename, mime, byteSize: bytes.length } }, 201);
  }

  if (action === 'pages' && pageId === 'order' && request.method === 'PATCH') {
    const parsed = await readJsonBody(request, 20000);
    if (parsed.error) return parsed.error;
    const ids = Array.isArray(parsed.body.ids) ? parsed.body.ids : [];
    const { results } = await db.prepare(
      'SELECT id FROM elaborati_pagine WHERE elaborato_id = ? AND owner = ?'
    ).bind(id, user.id).all();
    const owned = new Set(results.map(row => row.id));
    if (ids.length !== owned.size || new Set(ids).size !== ids.length || ids.some(page => !owned.has(page))) {
      return reply({ error: 'Ordine pagine non valido.' }, 400);
    }
    await db.batch([
      ...ids.map((page, index) => db.prepare(
        'UPDATE elaborati_pagine SET position = ? WHERE id = ? AND elaborato_id = ? AND owner = ?'
      ).bind(-1000 - index, page, id, user.id)),
      ...ids.map((page, index) => db.prepare(
        'UPDATE elaborati_pagine SET position = ? WHERE id = ? AND elaborato_id = ? AND owner = ?'
      ).bind(index, page, id, user.id)),
      db.prepare('UPDATE elaborati_corretti SET updated_at = CURRENT_TIMESTAMP WHERE id = ? AND owner = ?').bind(id, user.id)
    ]);
    return reply({ ok: true });
  }

  if (action === 'pages' && uuid.test(pageId) && request.method === 'GET') {
    const page = await db.prepare(
      'SELECT id, filename, mime, byte_size FROM elaborati_pagine WHERE id = ? AND elaborato_id = ? AND owner = ?'
    ).bind(pageId, id, user.id).first();
    if (!page) return reply({ error: 'Pagina non trovata.' }, 404);
    const { results: chunks } = await db.prepare(
      'SELECT data FROM elaborati_chunk WHERE page_id = ? AND owner = ? ORDER BY idx'
    ).bind(pageId, user.id).all();
    const bytes = decodeBase64(chunks.map(chunk => chunk.data).join(''));
    if (!bytes || bytes.length !== page.byte_size) return reply({ error: 'Pagina archiviata non leggibile.' }, 502);
    const safeName = page.filename.replace(/["\r\n]/g, '_');
    return new Response(bytes, { headers: {
      'Content-Type': page.mime, 'Content-Length': String(bytes.length),
      'Content-Disposition': `inline; filename="${safeName}"`,
      'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'
    }});
  }

  if (action === 'pages' && uuid.test(pageId) && request.method === 'DELETE') {
    const page = await db.prepare(
      'SELECT position FROM elaborati_pagine WHERE id = ? AND elaborato_id = ? AND owner = ?'
    ).bind(pageId, id, user.id).first();
    if (!page) return reply({ error: 'Pagina non trovata.' }, 404);
    await db.batch([
      db.prepare('DELETE FROM elaborati_chunk WHERE page_id = ? AND owner = ?').bind(pageId, user.id),
      db.prepare('DELETE FROM elaborati_pagine WHERE id = ? AND elaborato_id = ? AND owner = ?').bind(pageId, id, user.id),
      db.prepare('UPDATE elaborati_pagine SET position = position - 1 WHERE elaborato_id = ? AND owner = ? AND position > ?')
        .bind(id, user.id, page.position),
      db.prepare('UPDATE elaborati_corretti SET updated_at = CURRENT_TIMESTAMP WHERE id = ? AND owner = ?').bind(id, user.id)
    ]);
    return reply({ ok: true });
  }

  if (action === 'elaborate' && request.method === 'POST') {
    const key = request.headers.get('X-Gemini-Key') || '';
    if (!/^[!-~]{20,200}$/.test(key)) return reply({ error: 'Collega la tua chiave API Gemini per elaborare le pagine.' }, 400);
    const { results: pageRows } = await db.prepare(`
      SELECT id, mime, byte_size FROM elaborati_pagine
      WHERE elaborato_id = ? AND owner = ? ORDER BY position
    `).bind(id, user.id).all();
    if (!pageRows.length) return reply({ error: 'Carica almeno una foto o un PDF prima di elaborare.' }, 400);
    const pages = [];
    for (const page of pageRows) {
      const { results: chunks } = await db.prepare(
        'SELECT data FROM elaborati_chunk WHERE page_id = ? AND owner = ? ORDER BY idx'
      ).bind(page.id, user.id).all();
      pages.push({ mime: page.mime, data: chunks.map(chunk => chunk.data).join('') });
    }
    const result = await geminiElaborato(key, existing, pages);
    if (result.error) return reply({ error: result.error }, result.status);
    const f = result.fields;
    await db.prepare(`
      UPDATE elaborati_corretti SET transcription = ?, corrections = ?, mistakes = ?,
        clean_version = ?, summary = ?, uncertain = ?, status = 'elaborato',
        updated_at = CURRENT_TIMESTAMP WHERE id = ? AND owner = ?
    `).bind(f.transcription || '', f.corrections || '', f.mistakes || '', f.clean_version || '',
      f.summary || '', f.uncertain || '', id, user.id).run();
    return reply({ item: publicElaborato(await getOwnedElaborato(db, user.id, id, true)) });
  }

  return reply({ error: 'Risorsa non trovata.' }, 404);
}


// ===== Gestione casi (consulenza sport + tech) =====
const casiTypes = ['Account social bloccato', 'Contratto creator / sponsor', 'Privacy / GDPR', 'Diffamazione / reputazione', 'Altro'];
const casiStatuses = ['bozza', 'in_corso', 'in_attesa', 'chiuso'];
const casiPlanKeys = ['inquadramento', 'documenti', 'passi', 'tempi', 'preventivo', 'testi', 'limiti'];
const casiSchemaReady = new WeakMap();

async function ensureCasiSchema(db) {
  if (!casiSchemaReady.has(db)) {
    casiSchemaReady.set(db, (async () => {
      await db.batch([
        db.prepare(`CREATE TABLE IF NOT EXISTS gestione_casi (
          id TEXT PRIMARY KEY, owner TEXT NOT NULL, client TEXT NOT NULL,
          type TEXT NOT NULL, profile TEXT NOT NULL DEFAULT '',
          event_date TEXT NOT NULL DEFAULT '', description TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'bozza', plan TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`),
        db.prepare('CREATE INDEX IF NOT EXISTS gestione_casi_owner_updated ON gestione_casi (owner, updated_at DESC)')
      ]);
    })().catch(error => { casiSchemaReady.delete(db); throw error; }));
  }
  return casiSchemaReady.get(db);
}

function casoFields(data) {
  const eventDate = readText(data.eventDate, 10);
  return {
    client: readText(data.client, 160),
    type: casiTypes.includes(data.type) ? data.type : '',
    profile: readText(data.profile, 200),
    event_date: !eventDate || /^\d{4}-\d{2}-\d{2}$/.test(eventDate) ? eventDate : null,
    description: readText(data.description, 8000),
    status: casiStatuses.includes(data.status) ? data.status : 'bozza'
  };
}

function publicCaso(row) {
  if (!row) return null;
  let plan = null;
  if (row.plan) { try { plan = JSON.parse(row.plan); } catch {} }
  return {
    id: row.id, client: row.client, type: row.type, profile: row.profile,
    eventDate: row.event_date, description: row.description, status: row.status,
    plan, createdAt: row.created_at, updatedAt: row.updated_at
  };
}

async function geminiCaso(key, caso) {
  const properties = Object.fromEntries(casiPlanKeys.map(k => [k, { type: 'string' }]));
  const prompt = `Sei l'assistente operativo di Raffaella Lo Presti, giurista e consulente legale d'impresa specializzata in diritto sportivo e diritto digitale. Raffaella NON è avvocato e NON è abilitata al patrocinio sostitutivo: svolge solo consulenza stragiudiziale (contratti, privacy, compliance, reclami alle piattaforme). Per diffide formali collegate a contenzioso e per ogni fase giudiziaria serve un avvocato partner che firma.

Caso da gestire:
- Cliente: ${caso.client}
- Tipo: ${caso.type}
- Profilo/username: ${caso.profile || 'non indicato'}
- Data dell'evento: ${caso.event_date || 'non indicata'}
- Descrizione: ${caso.description}

Restituisci solo JSON conforme allo schema, in italiano, concreto e operativo, con elenchi puntati brevi dentro ogni campo:
- inquadramento: inquadramento giuridico essenziale con norme applicabili (es. Digital Services Act art. 20 per account bloccati, GDPR, diritto d'immagine, contratti), punti di forza e criticità, cosa verificare prima di agire. Segnala [da verificare] le norme o i fatti incerti, non inventare riferimenti.
- documenti: elenco dei documenti e delle informazioni da chiedere subito al cliente.
- passi: passi in ordine numerato, dal primo all'ultimo, indicando per ciascuno chi lo fa (Raffaella, cliente, avvocato partner) e con quale canale (reclamo interno, PEC, email, piattaforma).
- tempi: tempi stimati di ogni fase, scadenze e solleciti, cosa dire al cliente sui tempi.
- preventivo: preventivo consigliato in euro con struttura base fissa + eventuale bonus di successo, acconto 50% prima di iniziare, saldo alla conclusione, regime forfettario senza IVA. Prezzi coerenti con una consulente all'inizio: revisione contratto 300-600, contratto da zero 600-1200, recupero account base 400 + bonus 400, pacchetto privacy 1500-3000, assistenza mensile 500-1500.
- testi: testi pronti da copiare e adattare: bozza del reclamo o dell'atto principale, email al cliente con richiesta documenti e preventivo, checklist operativa. Usa segnaposto [tra parentesi quadre] per i dati mancanti.
- limiti: limiti da comunicare al cliente prima di iniziare: obbligazione di mezzi e non di risultato, esito mai garantito perché decide un terzo, acconto non rimborsabile, fase giudiziaria solo con avvocato partner, eventuali rischi specifici del caso.
Non promettere mai il risultato. Non presentare Raffaella come avvocato.`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  let response;
  try {
    response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      redirect: 'manual', signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: { type: 'object', properties, required: casiPlanKeys },
          maxOutputTokens: 12000
        }
      })
    });
  } catch {
    if (controller.signal.aborted) return { error: 'Gemini non ha risposto entro 90 secondi. Il caso resta salvato: riprova.', status: 504 };
    return { error: 'Il Worker non è riuscito a connettersi a Gemini. Il caso resta salvato.', status: 502 };
  } finally { clearTimeout(timer); }
  if ([400, 401, 403].includes(response.status)) return { error: 'Google ha rifiutato la richiesta. Controlla che la chiave sia valida e abilitata per Gemini.', status: 403 };
  if (response.status === 429) return { error: 'La tua chiave Gemini ha raggiunto un limite di utilizzo. Riprova più tardi.', status: 429 };
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = typeof data?.error?.message === 'string'
      ? data.error.message.replaceAll(key, '[chiave rimossa]').slice(0, 240) : 'Errore Gemini non dettagliato.';
    return { error: `Generazione piano non riuscita. ${message}`, status: 502 };
  }
  const data = await response.json().catch(() => null);
  const candidate = data?.candidates?.[0];
  const finishReason = candidate?.finishReason || data?.promptFeedback?.blockReason;
  if (finishReason === 'MAX_TOKENS') return { error: 'Piano troppo lungo per una singola generazione. Accorcia la descrizione e riprova.', status: 422 };
  if (['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII'].includes(finishReason)) return { error: 'Gemini ha bloccato la generazione per questo caso.', status: 422 };
  const text = (candidate?.content?.parts || []).filter(part => !part.thought).map(part => part.text || '').join('').trim()
    .replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    const result = JSON.parse(text);
    const plan = {};
    for (const k of casiPlanKeys) plan[k] = readText(result[k], 20000);
    if (!plan.inquadramento || !plan.passi) throw new Error('empty');
    return { plan };
  } catch {
    return { error: 'Gemini non ha restituito un piano utilizzabile. Il caso resta salvato: riprova.', status: 502 };
  }
}

async function casiApi(request, env, url) {
  if (!env.EDITOR_DB) return reply({ error: 'Gestione casi non ancora configurata.' }, 503);
  const user = await getUser(request, env);
  if (!user) return reply({ error: 'Accedi con il tuo account per usare Gestione casi.' }, 401);
  const db = env.EDITOR_DB;
  await ensureCasiSchema(db);
  const segments = url.pathname.split('/').filter(Boolean); // api, casi, id?, action?
  const id = segments[2] || '';
  const action = segments[3] || '';

  if (!id && request.method === 'GET') {
    const { results } = await db.prepare(
      'SELECT * FROM gestione_casi WHERE owner = ? ORDER BY updated_at DESC LIMIT 200'
    ).bind(user.id).all();
    return reply({ items: results.map(publicCaso) });
  }
  if (!id && request.method === 'POST') {
    const parsed = await readJsonBody(request, 30000);
    if (parsed.error) return parsed.error;
    const f = casoFields(parsed.body);
    if (!f.client || !f.type || !f.description || f.event_date === null) {
      return reply({ error: 'Compila cliente, tipo di caso e descrizione con valori validi.' }, 400);
    }
    const newId = crypto.randomUUID();
    await db.prepare(`INSERT INTO gestione_casi (id, owner, client, type, profile, event_date, description, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(newId, user.id, f.client, f.type, f.profile, f.event_date, f.description, f.status).run();
    const row = await db.prepare('SELECT * FROM gestione_casi WHERE id = ? AND owner = ?').bind(newId, user.id).first();
    return reply({ item: publicCaso(row) }, 201);
  }
  if (!uuid.test(id)) return reply({ error: 'Caso non trovato.' }, 404);
  const existing = await db.prepare('SELECT * FROM gestione_casi WHERE id = ? AND owner = ?').bind(id, user.id).first();
  if (!existing) return reply({ error: 'Caso non trovato.' }, 404);

  if (!action && request.method === 'GET') return reply({ item: publicCaso(existing) });
  if (!action && request.method === 'PUT') {
    const parsed = await readJsonBody(request, 30000);
    if (parsed.error) return parsed.error;
    const f = casoFields(parsed.body);
    if (!f.client || !f.type || !f.description || f.event_date === null) {
      return reply({ error: 'Compila cliente, tipo di caso e descrizione con valori validi.' }, 400);
    }
    await db.prepare(`UPDATE gestione_casi SET client = ?, type = ?, profile = ?, event_date = ?,
      description = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND owner = ?`)
      .bind(f.client, f.type, f.profile, f.event_date, f.description, f.status, id, user.id).run();
    const row = await db.prepare('SELECT * FROM gestione_casi WHERE id = ? AND owner = ?').bind(id, user.id).first();
    return reply({ item: publicCaso(row) });
  }
  if (!action && request.method === 'DELETE') {
    await db.prepare('DELETE FROM gestione_casi WHERE id = ? AND owner = ?').bind(id, user.id).run();
    return reply({ ok: true });
  }
  if (action === 'generate' && request.method === 'POST') {
    const key = request.headers.get('X-Gemini-Key') || '';
    if (!/^[!-~]{20,200}$/.test(key)) return reply({ error: 'Collega la tua chiave API Gemini per generare il piano.' }, 400);
    const result = await geminiCaso(key, existing);
    if (result.error) return reply({ error: result.error }, result.status);
    await db.prepare(`UPDATE gestione_casi SET plan = ?, status = CASE WHEN status = 'bozza' THEN 'in_corso' ELSE status END,
      updated_at = CURRENT_TIMESTAMP WHERE id = ? AND owner = ?`)
      .bind(JSON.stringify(result.plan), id, user.id).run();
    const row = await db.prepare('SELECT * FROM gestione_casi WHERE id = ? AND owner = ?').bind(id, user.id).first();
    return reply({ item: publicCaso(row) });
  }
  return reply({ error: 'Risorsa non trovata.' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/casi')) {
      try { return await casiApi(request, env, url); }
      catch (error) {
        console.error('Casi request failed', error?.name);
        return reply({ error: 'Gestione casi temporaneamente non disponibile.' }, 502);
      }
    }
    if (url.pathname.startsWith('/api/elaborati')) {
      try { return await elaboratiApi(request, env, url); }
      catch (error) {
        console.error('Elaborati request failed', error?.name);
        return reply({ error: 'Archivio elaborati temporaneamente non disponibile.' }, 502);
      }
    }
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
