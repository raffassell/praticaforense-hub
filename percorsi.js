import { codici, lezioni, mappaPenale, percorsi } from './percorsi-dati.js';

import { guides } from './scrivania-dati.js';

const content = document.getElementById('atlante-contenuto');
const routes = new Map(percorsi.map(percorso => [percorso.id, percorso]));
const routesToSources = new Set(percorsi.flatMap(percorso => percorso.fasi.flatMap(fase =>
  fase.fonti.map(fonte => `${percorso.codice}/${fonte.art}`))));
for (const guide of guides) {
  for (const [code, article] of guide.refs) routesToSources.add(`${code}/${article}`);
}
let routeActive = false;

function linkFase(percorso, fase) {
  return `#atlante/${percorso.id}/${fase.id}`;
}

const mappaHref = '#atlante/mappa-penale';
const ramiPenali = new Set(mappaPenale.map(ramo => ramo.percorso));

function sceltaDocumento(href, title, active) {
  return `<a class="atlas-document-choice" href="${href}" ${active ? 'aria-current="true"' : ''}>${escapeHtml(title)}</a>`;
}

function renderProcesso(penale, percorso, fase) {
  const overview = penale
    ? `<ul class="atlas-document-list">${mappaPenale.map(ramo => `<li>
        ${sceltaDocumento(linkFase(routes.get(ramo.percorso), { id: ramo.fase }), ramo.titolo, percorso?.id === ramo.percorso)}
        ${!fase && ramo.esiti?.length ? `<p class="atlas-document-outcomes">${escapeHtml(ramo.esiti.join(' · '))}</p>` : ''}
      </li>`).join('')}</ul>`
    : percorsiCivili.map(({ id, nome, documenti }) => {
        const route = routes.get(id);
        return `<section class="atlas-document-group"><h5>${escapeHtml(nome)}</h5>
          <ul class="atlas-document-list">${route.fasi.map((step, index) => `<li>
            ${sceltaDocumento(linkFase(route, step), documenti[index], percorso?.id === id && fase?.id === step.id)}
          </li>`).join('')}</ul></section>`;
      }).join('');
  content.innerHTML = `
    <nav class="atlas-links" aria-label="Tipo di procedimento">
      <a class="atlas-link" href="${mappaHref}" ${penale ? 'aria-current="page"' : ''}>Penale</a>
      <a class="atlas-link" href="${mappaCivileHref}" ${!penale ? 'aria-current="page"' : ''}>Civile</a>
    </nav>
    <h3 class="atlas-heading" tabindex="-1">${penale ? 'Processo penale' : 'Processo civile'}</h3>
    <div class="atlas-process">
      <nav class="atlas-document-picker" aria-label="Documenti del procedimento">
        <h4>Quale documento hai in mano?</h4>
        ${overview}
        <a class="atlas-back" href="#atlante">Indice dell’Atlante</a>
      </nav>
      <div class="atlas-process-reading">
        ${fase ? '<button type="button" class="atlas-link atlas-change-document">Cambia documento</button>' : ''}
        ${fase ? renderFase(percorso, fase) : `<p class="atlas-panel atlas-muted">Scegli un documento per leggere qui la fase e i passaggi successivi.</p>`}
      </div>
    </div>`;
}

function showIndex() {
  content.innerHTML = `
    <h3 class="atlas-heading" tabindex="-1">Scegli il documento da cui partire</h3>
    <div class="atlas-links"><a class="atlas-link atlas-primary" href="${mappaHref}">Mappa penale</a>
    <a class="atlas-link atlas-primary" href="${mappaCivileHref}">Mappa civile</a></div>
    <div class="atlas-overview">
      ${percorsi.map(percorso => {
        const partenza = percorso.fasi.find(fase => fase.id === 'notifica') || percorso.fasi[0];
        return `<a class="practice-card" href="${linkFase(percorso, partenza)}">
          <span class="atlas-chip ${percorso.codice === 'cpc' ? 'atlas-chip-civile' : 'atlas-chip-penale'}">${escapeHtml(percorso.materia)}</span>
          <h3>${escapeHtml(percorso.domanda)}</h3>
          <p>${escapeHtml(percorso.descrizione)}</p>
          <span>Apri il percorso</span>
        </a>`;
      }).join('')}
    </div>`;
}

const mappaCivileHref = '#atlante/mappa-civile';
const percorsiCivili = [
  { id: 'civile-ordinario', nome: 'Causa civile ordinaria', descrizione: 'Segui una causa dalla citazione alla decisione.', documenti: ['Atto di citazione o comparsa di risposta', 'Provvedimento sulle verifiche preliminari', 'Verbale d’udienza o ordinanza sulle prove', 'Provvedimento per la decisione'] },
  { id: 'decreto-ingiuntivo', nome: 'Decreto ingiuntivo e opposizione', descrizione: 'Distingui la richiesta del creditore dalla posizione di chi riceve il decreto.', documenti: ['Contratto, fatture e altri documenti del credito', 'Decreto ingiuntivo notificato', 'Atto di opposizione o documenti per contestare il credito'] }
];

function outcomesForPhase(percorso, fase) {
  const ramo = mappaPenale.find(item => item.percorso === percorso.id && item.fase === fase.id);
  if (!ramo?.esiti?.length) return '';
  return `<section class="atlas-snapshot">
    <p>${escapeHtml(ramo.nota)}</p>
    <h5>${escapeHtml(ramo.etichetta || 'Possibili esiti')}</h5>
    <div class="atlas-reading-checks">${ramo.esiti.map(esito => `<p>${escapeHtml(esito)}</p>`).join('')}</div>
  </section>`;
}

function renderFase(percorso, fase) {
  const codice = codici[percorso.codice];
  const indice = percorso.fasi.indexOf(fase);
  const guida = fase.guida;
  return `
    <div class="atlas-phase">
      <p class="atlas-muted">${escapeHtml(percorso.titolo)} · Fase ${indice + 1} di ${percorso.fasi.length}</p>
      <h4 class="atlas-heading" id="atlas-phase-title" tabindex="-1">${escapeHtml(fase.titolo)}</h4>
      <div class="atlas-phase-tabs" role="group" aria-label="Contenuto della fase">
        ${[['guida','Guida'], ['documento','Documento di esempio'], ['norme','Norme'], ['fasi','Tutte le fasi']].map(([id, label], i) =>
          `<button type="button" data-phase-view="${id}" aria-controls="atlas-view-${id}" aria-pressed="${i === 0}">${label}</button>`).join('')}
      </div>
      <section id="atlas-view-guida" class="atlas-reading-page">
        ${guida ? `<p class="atlas-phase-intro">${escapeHtml(guida.senso)}</p>
          ${[[guida.domanda || 'Devo già andare in tribunale?', guida.udienza],
            ['Un esempio concreto', guida.esempio], ['Che cosa succede dopo?', guida.seguito]]
            .map(([titolo, testo]) => `<section><h5>${escapeHtml(titolo)}</h5><p>${escapeHtml(testo)}</p></section>`).join('')}`
          : `<p class="atlas-phase-intro">${escapeHtml(fase.percorso)}</p>`}
        <section>
          <h5>Da dove cominciare</h5>
          <p>${escapeHtml(fase.atto)}</p>
          <div class="atlas-reading-checks">${fase.verifica.map(check => `<p>${escapeHtml(check)}</p>`).join('')}</div>
        </section>
        ${outcomesForPhase(percorso, fase)}
        <section class="atlas-reading-next">
          <h5>Passaggi successivi</h5>
          ${fase.prossime.map(prossimo => {
            const next = percorso.fasi.find(item => item.id === prossimo.id);
            return next ? `<p>${escapeHtml(prossimo.testo)}</p><a class="atlas-link" href="${linkFase(percorso, next)}">${escapeHtml(next.titolo)}</a>`
              : `<p>${escapeHtml(prossimo.esito)}</p>`;
          }).join('')}
        </section>
      </section>
      <section id="atlas-view-documento" class="atlas-reading-page" hidden>
        <h5>${escapeHtml(fase.documento.titolo)}</h5>
        <p>${escapeHtml(fase.documento.testo)}</p>
        <p class="atlas-muted">Documento fittizio · ${escapeHtml(fase.ruolo)}</p>
      </section>
      <section id="atlas-view-norme" class="atlas-reading-page" hidden>
          <p class="atlas-muted">Verifica il testo vigente e la disciplina applicabile al fascicolo.</p>
          <ul class="atlas-sources">
            ${fase.fonti.map(fonte => {
              const url = `https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:${codice.fonte}~art${fonte.art.replace('-', '')}!vig=`;
              const label = `Art. ${fonte.art} ${codice.sigla}`;
              return `<li><a href="#codice/${percorso.codice}/${fonte.art}">${label}</a>
                <span>${escapeHtml(fonte.uso)}</span>
                <a class="atlas-muted" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Apri ${label} su Normattiva">Normattiva</a></li>`;
            }).join('')}
          </ul>
      </section>
      <section id="atlas-view-fasi" class="atlas-reading-page" hidden>
        <nav aria-label="Fasi del procedimento">
          <div class="atlas-links">
            ${percorso.fasi.map(item => `<a class="atlas-link" href="${linkFase(percorso, item)}"
              ${item.id === fase.id ? 'aria-current="step"' : ''}>${escapeHtml(item.titolo)}</a>`).join('')}
          </div>
        </nav>
      </section>
    </div>`;
}

function renderLezione(indice) {
  const lezione = lezioni[indice];
  const next = indice + 1;
  content.innerHTML = `
    <a class="atlas-back" href="#atlante">Torna all’Atlante</a>
    <h3 class="atlas-heading" tabindex="-1">Da zero · ${escapeHtml(lezione.titolo)}</h3>
    <nav aria-label="Lezioni introduttive">
      <ol class="atlas-progress">
        ${lezioni.map((item, i) => `<li><a class="atlas-link" href="#atlante/da-zero/${i + 1}"
          ${i === indice ? 'aria-current="step"' : ''}>${escapeHtml(item.titolo)}</a></li>`).join('')}
      </ol>
    </nav>
    <section class="atlas-panel" aria-label="Lezione ed esercizio">
      <p>${escapeHtml(lezione.testo)}</p>
      <form class="atlas-check">
        <fieldset class="atlas-quiz">
          <legend>${escapeHtml(lezione.domanda)}</legend>
          ${lezione.opzioni.map((opzione, i) => `<label><input type="radio" name="opzione" value="${i}" required> ${escapeHtml(opzione)}</label>`).join('')}
        </fieldset>
        <button type="submit" class="atlas-link atlas-primary">Verifica la risposta</button>
        <p class="atlas-feedback" role="status"></p>
      </form>
    </section>
    <div class="atlas-links">
      ${lezione.link ? `<a class="atlas-link" href="${lezione.link[0]}">${escapeHtml(lezione.link[1])}</a>` : ''}
      ${next < lezioni.length
        ? `<a class="atlas-link" href="#atlante/da-zero/${next + 1}">Lezione successiva</a>`
        : '<a class="atlas-link" href="#atlante">Applica il metodo a un documento</a>'}
    </div>`;
  const form = content.querySelector('.atlas-check');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const scelta = Number(new FormData(form).get('opzione'));
    if (scelta === lezione.corretta && personalStorageKey && !appState.studioLessons.includes(next)) {
      appState.studioLessons.push(next);
      saveState();
      document.dispatchEvent(new Event('pf-lesson-complete'));
    }
    form.querySelector('[role="status"]').textContent =
      `${scelta === lezione.corretta ? 'Risposta corretta.' : 'Rivedi la scelta.'} ${lezione.risposta}`;
  });
}

function renderRoute({ focus = true } = {}) {
  const [page, slug, item, extra] = location.hash.slice(1).split('/');
  if (page === 'codice' && !extra && routesToSources.has(`${slug}/${item}`)) {
    routeActive = true;
    switchTab('codici', { preserveRoute: true });
    document.getElementById('code-search-select').value = slug;
    pickCodeArticle(item);
    if (focus) document.getElementById('code-search-input').focus({ preventScroll: true });
    return;
  }
  if (page !== 'atlante') {
    if (routeActive && !location.hash) switchTab('dashboard');
    routeActive = false;
    return;
  }
  routeActive = true;
  switchTab('atlante', { preserveRoute: true });
  const percorso = routes.get(slug);
  const fase = percorso?.fasi.find(value => value.id === item) || (item === undefined ? percorso?.fasi[0] : null);
  const indiceLezione = Number(item) - 1;
  if (!extra && slug === 'da-zero' && lezioni[indiceLezione]) renderLezione(indiceLezione);
  else if (slug === 'mappa-penale' || slug === 'mappa-civile') {
    const selected = routes.get(item);
    const step = selected?.fasi.find(value => value.id === extra) || selected?.fasi[0];
    const penale = slug === 'mappa-penale';
    const compatible = selected && ramiPenali.has(selected.id) === penale;
    renderProcesso(penale, compatible ? selected : null, compatible ? step : null);
  } else if (!extra && fase) renderProcesso(ramiPenali.has(percorso.id), percorso, fase);
  else showIndex();
  if (focus) {
    const phaseHeading = content.querySelector('#atlas-phase-title');
    if (phaseHeading) phaseHeading.focus();
    else content.querySelector('.atlas-heading').focus({ preventScroll: true });
  }
}

content.addEventListener('click', event => {
  const view = event.target.closest('[data-phase-view]');
  if (view) {
    content.querySelectorAll('[data-phase-view]').forEach(button => {
      const active = button === view;
      button.setAttribute('aria-pressed', String(active));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    });
    return;
  }
  if (!event.target.closest('.atlas-change-document')) return;
  const picker = content.querySelector('.atlas-document-picker');
  const choice = picker.querySelector('[aria-current]') || picker.querySelector('.atlas-document-choice');
  choice?.focus();
});
window.addEventListener('hashchange', () => renderRoute());
document.addEventListener('DOMContentLoaded', () => renderRoute({ focus: false }), { once: true });
