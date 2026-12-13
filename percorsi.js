import { codici, lezioni, percorsi } from './percorsi-dati.js';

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

function showIndex() {
  content.innerHTML = `
    <h3 class="atlas-heading" tabindex="-1">Scegli il documento da cui partire</h3>
    <div class="atlas-overview">
      ${percorsi.map(percorso => {
        const partenza = percorso.fasi.find(fase => fase.id === 'notifica') || percorso.fasi[0];
        return `<a class="practice-card" href="${linkFase(percorso, partenza)}">
          <span class="atlas-chip ${percorso.codice === 'cpc' ? 'atlas-chip-civile' : 'atlas-chip-penale'}">${escapeHtml(percorso.materia)}</span>
          <h3>${escapeHtml(percorso.domanda)}</h3>
          <p>${escapeHtml(percorso.descrizione)}</p>
          <span>Apri il percorso <span aria-hidden="true">→</span></span>
        </a>`;
      }).join('')}
    </div>`;
}

function renderFase(percorso, fase) {
  const codice = codici[percorso.codice];
  content.innerHTML = `
    <a class="atlas-back" href="#atlante">← Tutti i percorsi</a>
    <h3 class="atlas-heading" tabindex="-1">${escapeHtml(percorso.titolo)}</h3>
    <nav aria-label="Fasi del procedimento">
      <ol class="atlas-progress">
        ${percorso.fasi.map(item => `<li><a class="atlas-link" href="${linkFase(percorso, item)}"
          ${item.id === fase.id ? 'aria-current="step"' : ''}>${escapeHtml(item.titolo)}</a></li>`).join('')}
      </ol>
    </nav>
    <div class="atlas-stage">
      <section class="atlas-panel atlas-document" aria-labelledby="atlante-documento">
        <p class="atlas-muted">Documento simulato</p>
        <h4 id="atlante-documento">${escapeHtml(fase.documento.titolo)}</h4>
        <p>${escapeHtml(fase.documento.testo)}</p>
      </section>
      <div>
        <section class="atlas-panel">
          <h4>In che fase sei</h4>
          <p class="atlas-muted">${escapeHtml(fase.ruolo)}</p>
          <p>${escapeHtml(fase.percorso)}</p>
        </section>
        <section class="atlas-panel">
          <h4>Cosa controllare</h4>
          <ul>${fase.verifica.map(check => `<li>${escapeHtml(check)}</li>`).join('')}</ul>
        </section>
        <section class="atlas-panel">
          <h4>Quale attività o atto valutare</h4>
          <p class="atlas-muted">Riferimenti didattici. Verifica testo vigente e disciplina applicabile al fascicolo.</p>
          <p>${escapeHtml(fase.atto)}</p>
          <ul class="atlas-sources">
            ${fase.fonti.map(fonte => {
              const url = `https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:${codice.fonte}~art${fonte.art.replace('-', '')}!vig=`;
              const label = `Art. ${fonte.art} ${codice.sigla}`;
              return `<li><a href="#codice/${percorso.codice}/${fonte.art}">${label}</a>
                <span>${escapeHtml(fonte.uso)}</span>
                <a class="atlas-muted" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Apri ${label} su Normattiva">Normattiva ↗</a></li>`;
            }).join('')}
          </ul>
        </section>
        <section class="atlas-panel">
          <h4>Cosa può succedere dopo</h4>
          <ul>${fase.prossime.map(prossimo => prossimo.id
            ? `<li><a class="atlas-back" href="${linkFase(percorso, percorso.fasi.find(item => item.id === prossimo.id))}">${escapeHtml(prossimo.testo)} →</a></li>`
            : `<li>${escapeHtml(prossimo.esito)}</li>`).join('')}</ul>
        </section>
      </div>
    </div>`;
}

function renderLezione(indice) {
  const lezione = lezioni[indice];
  const next = indice + 1;
  content.innerHTML = `
    <a class="atlas-back" href="#atlante">← Atlante</a>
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
        ? `<a class="atlas-link" href="#atlante/da-zero/${next + 1}">Lezione successiva →</a>`
        : '<a class="atlas-link" href="#atlante">Applica il metodo a un documento →</a>'}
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
  else if (!extra && fase) renderFase(percorso, fase);
  else showIndex();
  if (focus) content.querySelector('.atlas-heading').focus({ preventScroll: true });
}

window.addEventListener('hashchange', () => renderRoute());
document.addEventListener('DOMContentLoaded', () => renderRoute({ focus: false }), { once: true });
