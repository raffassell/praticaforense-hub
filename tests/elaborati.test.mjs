import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker.mjs';

class Statement {
  constructor(db, sql, values = []) { this.db = db; this.sql = sql; this.values = values; }
  bind(...values) { return new Statement(this.db, this.sql, values); }
  async first() { return this.db.prepare(this.sql).get(...this.values) || null; }
  async all() { return { results: this.db.prepare(this.sql).all(...this.values) }; }
  async run() {
    const result = this.db.prepare(this.sql).run(...this.values);
    return { meta: { changes: Number(result.changes) } };
  }
}
class D1Mock {
  constructor() { this.db = new DatabaseSync(':memory:'); this.db.exec('PRAGMA foreign_keys=ON'); }
  prepare(sql) { return new Statement(this.db, sql); }
  async batch(statements) {
    this.db.exec('BEGIN');
    try {
      const out = [];
      for (const statement of statements) out.push(await statement.run());
      this.db.exec('COMMIT');
      return out;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
}

const db = new D1Mock();
const env = { EDITOR_DB: db, ASSETS: { fetch: async () => new Response('asset') } };
const users = {
  'token-a': { id: 'user-a', email: 'a@example.test', email_confirmed_at: '2026-01-01' },
  'token-b': { id: 'user-b', email: 'b@example.test', email_confirmed_at: '2026-01-01' }
};
let geminiMode = 'ok';
globalThis.fetch = async (url, options = {}) => {
  const href = String(url);
  if (href.includes('supabase.co/auth/v1/user')) {
    const token = String(options.headers.Authorization || '').replace('Bearer ', '');
    return users[token] ? Response.json(users[token]) : new Response('no', {status:401});
  }
  if (href.includes('generativelanguage.googleapis.com')) {
    assert.equal(options.headers['x-goog-api-key'], 'test-key-12345678901234567890');
    const body = JSON.parse(options.body);
    assert.equal(body.contents[0].parts[1].inlineData.mimeType, 'image/jpeg');
    if (geminiMode === 'limit') return Response.json({error:{message:'quota'}}, {status:429});
    return Response.json({candidates:[{finishReason:'STOP', content:{parts:[{text:JSON.stringify({
      transcription:'Testo originale [incerto: parola].', corrections:'Docente: motiva meglio.',
      mistakes:'Non saltare il nesso causale.', cleanVersion:'Versione pulita corretta.',
      summary:'Buona struttura.', uncertain:'Una parola incerta.'
    })}]}}]});
  }
  throw new Error('Unexpected fetch ' + href);
};

async function call(path, {token='token-a', method='GET', body, key} = {}) {
  const headers = { Authorization: `Bearer ${token}` };
  if (body) headers['Content-Type'] = 'application/json';
  if (key) headers['X-Gemini-Key'] = key;
  const response = await worker.fetch(new Request(`https://hub.test${path}`, {
    method, headers, body: body ? JSON.stringify(body) : undefined
  }), env);
  const type = response.headers.get('content-type') || '';
  return { status: response.status, body: type.includes('json') ? await response.json() : new Uint8Array(await response.arrayBuffer()) };
}

const created = await call('/api/elaborati', {method:'POST', body:{
  title:'Parere civile corretto', kind:'Parere', subject:'Civile', examDate:'2026-12-18', grade:'24/30', notes:'Nota'
}});
assert.equal(created.status, 201);
const id = created.body.item.id;
assert.equal((await call('/api/elaborati', {token:'token-b'})).body.items.length, 0);
assert.equal((await call(`/api/elaborati/${id}`, {token:'token-b'})).status, 404);

const jpeg = Buffer.concat([Buffer.from([0xff,0xd8,0xff,0xe0]), Buffer.alloc(300000, 7), Buffer.from([0xff,0xd9])]);
const bad = await call(`/api/elaborati/${id}/pages`, {method:'POST', body:{
  filename:'finta.jpg', mime:'image/jpeg', data:Buffer.from('not jpeg').toString('base64')
}});
assert.equal(bad.status, 415);
const page1 = await call(`/api/elaborati/${id}/pages`, {method:'POST', body:{
  filename:'pagina1.jpg', mime:'image/jpeg', data:jpeg.toString('base64')
}});
assert.equal(page1.status, 201);
const pdf = Buffer.from('%PDF-1.4\n% fixture\n%%EOF');
const page2 = await call(`/api/elaborati/${id}/pages`, {method:'POST', body:{
  filename:'pagina2.pdf', mime:'application/pdf', data:pdf.toString('base64')
}});
assert.equal(page2.status, 201);
assert.equal((await call(`/api/elaborati/${id}/pages/${page1.body.page.id}`, {token:'token-b'})).status, 404);
const downloaded = await call(`/api/elaborati/${id}/pages/${page1.body.page.id}`);
assert.equal(downloaded.status, 200); assert.equal(downloaded.body.length, jpeg.length);

const order = await call(`/api/elaborati/${id}/pages/order`, {method:'PATCH', body:{ids:[page2.body.page.id,page1.body.page.id]}});
assert.equal(order.status, 200);
let detail = await call(`/api/elaborati/${id}`);
assert.deepEqual(detail.body.pages.map(p=>p.id), [page2.body.page.id,page1.body.page.id]);
await call(`/api/elaborati/${id}/pages/order`, {method:'PATCH', body:{ids:[page1.body.page.id,page2.body.page.id]}});

assert.equal((await call(`/api/elaborati/${id}/elaborate`, {method:'POST', body:{}})).status, 400);
geminiMode = 'limit';
assert.equal((await call(`/api/elaborati/${id}/elaborate`, {method:'POST', body:{}, key:'test-key-12345678901234567890'})).status, 429);
detail = await call(`/api/elaborati/${id}`); assert.equal(detail.body.pages.length, 2);
geminiMode = 'ok';
const elaborated = await call(`/api/elaborati/${id}/elaborate`, {method:'POST', body:{}, key:'test-key-12345678901234567890'});
assert.equal(elaborated.status, 200);
assert.match(elaborated.body.item.transcription, /incerto/);
assert.equal(elaborated.body.item.status, 'elaborato');

const savedPhotos = await call(`/api/elaborati/${id}`, {method:'PATCH', body:{
  title:'Parere civile rivisto', status:'salvato', keepOriginals:true, cleanVersion:'Versione finale.'
}});
assert.equal(savedPhotos.body.item.pageCount, 2);
const savedTextOnly = await call(`/api/elaborati/${id}`, {method:'PATCH', body:{keepOriginals:false}});
assert.equal(savedTextOnly.body.item.pageCount, 0);
detail = await call(`/api/elaborati/${id}`); assert.equal(detail.body.pages.length, 0);
assert.equal(detail.body.item.cleanVersion, 'Versione finale.');

const second = await call('/api/elaborati', {method:'POST', body:{title:'Atto penale',kind:'Atto',subject:'Penale'}});
const secondId = second.body.item.id;
const p = await call(`/api/elaborati/${secondId}/pages`, {method:'POST', body:{
  filename:'atto.jpg',mime:'image/jpeg',data:jpeg.toString('base64')}});
assert.equal((await call(`/api/elaborati/${secondId}/pages/${p.body.page.id}`, {method:'DELETE'})).status, 200);
assert.equal((await call(`/api/elaborati/${secondId}`, {method:'DELETE'})).status, 200);
assert.equal((await call(`/api/elaborati/${secondId}`)).status, 404);
assert.equal((await call('/api/elaborati', {token:'bad'})).status, 401);

console.log('Elaborati worker tests: OK');
