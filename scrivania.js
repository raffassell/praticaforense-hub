import { codici, percorsi } from './percorsi-dati.js';
import { actExamples, documents, guides, sources, stations } from './scrivania-dati.js';

const navigation = document.getElementById('hub-navigation');
const actions = document.getElementById('hub-actions');
const results = document.getElementById('hub-results');
const learning = document.getElementById('hub-learning');
const panel = document.createElement('section');
panel.id = 'tab-studio';
panel.className = 'tab-panel hub-section hidden';
document.querySelector('main').append(panel);

const iconPaths = {
  compass: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM15 9l-2 4-4 2 2-4z',
  route: 'M7 17a3 3 0 1 0 0 .1M19 5a3 3 0 1 0 0 .1M10 17c7 0 2-12 6-12',
  file: 'M14 2H5v20h14V7zm0 0v5h5M8 12h8m-8 4h6',
  folder: 'M3 5h6l2 3h10v12H3zm9 7h5m-5 4h4',
  book: 'M12 5C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1zm0 0v15',
  court: 'M2 9l10-6 10 6zM5 10v8m5-8v8m4-8v8m5-8v8M2 21h20'
};

const menuGroups = [
  ['Procedimenti', 'procedimenti', [
    'scrivania', ['Processo penale', '#atlante/mappa-penale'],
    ['Processo civile', '#atlante/mappa-civile'], ['Atlante', '#atlante'],
    ['Non so da dove iniziare', '#studio/orientamento'], ['Lettura dei fascicoli', '#studio/fascicolo']
  ]],
  ['Strumenti', 'strumenti', [
    'atti', ['Elaborati corretti', '#elaborati'], 'udienze', 'roadmap',
    ['Ricerca giuridica', '#studio/ricerca'],
    ['Scadenze', '#studio/scadenze']
  ]],
  ['Esame', 'esame', ['ripasso', 'palestra', ['Parti da zero', '#atlante/da-zero/1'], ['Casi guidati', '#studio/simulatore']]]
];

const relatedGuides = {
  credito: ['decreto', 'semplificato', 'esecuzione'],
  decreto: ['credito', 'esecuzione'],
  indagini: ['archiviazione', 'penale-udienza'],
  condanna: ['penale-udienza'],
  ordinario: ['semplificato', 'appello-civile'],
  'penale-udienza': ['indagini', 'condanna'],
  archiviazione: ['indagini'],
  semplificato: ['ordinario'],
  esecuzione: ['decreto'],
  'appello-civile': ['ordinario']
};

const pathTo = id => '#studio/scheda/' + id;
const link = (href, title) => `<a class="atlas-link" href="${href}">${escapeHtml(title)}</a>`;
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
const list = items => `<ul class="hub-list">${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;

function addDestinations() {
  const home = navigation.querySelector('[data-tab="dashboard"]');
  home.textContent = 'Home';
  const glossary = navigation.querySelector('[data-tab="glossario"]');
  const codici = navigation.querySelector('[data-tab="codici"]');
  if (glossary) home.after(glossary);
  if (codici) (glossary || home).after(codici);
  for (const [label, id, destinations] of menuGroups) {
    const group = document.createElement('details');
    group.className = 'hub-nav-group';
    group.name = 'hub-nav';
    group.open = false;
    const summary = document.createElement('summary');
    summary.textContent = label;
    const entries = document.createElement('div');
    entries.id = 'hub-nav-' + id;
    entries.className = 'hub-nav-entries';
    for (const destination of destinations) {
      if (typeof destination === 'string') {
        const tab = navigation.querySelector(`[data-tab="${destination}"]`);
        if (tab) entries.append(tab);
        continue;
      }
      const [text, href] = destination;
      const item = document.createElement('a');
      item.href = href;
      item.dataset.studioNav = '';
      item.textContent = text;
      item.className = 'nav-pill rounded-xl px-4 py-2 text-sm font-medium';
      entries.append(item);
    }
    group.append(summary, entries);
    navigation.append(group);
  }

  navigation.addEventListener('click', event => {
    const item = event.target.closest('.hub-nav-entries :is(a,button)');
    if (!item) return;
    const group = item.closest('details');
    group.open = false;
    group.querySelector('summary').focus();
  });
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target)) {
      navigation.querySelector('.hub-nav-group[open]')?.removeAttribute('open');
    }
  });
  navigation.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const group = navigation.querySelector('.hub-nav-group[open]');
    if (!group) return;
    group.open = false;
    group.querySelector('summary').focus();
  });
  updateNavigation();
}

actions.innerHTML = stations.map(item => `<a href="#studio/${item.id}">${icon(item.icon)}
  <strong>${item.title}</strong><span>${item.description}</span></a>`).join('');
const searchForm = document.getElementById('hub-search');
const queryInput = document.getElementById('hub-query');
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
const ignored = new Set('devo ricevuto voglio come cosa dove quale non capisco sono che una uno del della cliente mio per atto procedimento documento'.split(' '));

function findGuides(query) {
  const words = [...new Set(normalize(query).split(' '))].filter(word => word.length > 2 && !ignored.has(word));
  return guides.map(guide => {
    const title = normalize(guide.title).split(' ');
    const index = normalize(guide.keywords).split(' ');
    const score = words.reduce((sum, word) => sum + (title.includes(word) ? 3 : index.includes(word) ? 1 : 0), 0);
    return { guide, score };
  }).filter(item => item.score).sort((a, b) => b.score - a.score).map(item => item.guide);
}

function guideLinks(items, section = 'scheda') {
  return `<div class="hub-guide-links">${items.map(guide => `<a href="#studio/${section}/${guide.id}">
    <span>${guide.area}</span><strong>${escapeHtml(guide.title)}</strong><small>${escapeHtml(guide.phase)}</small>
  </a>`).join('')}</div>`;
}

searchForm.addEventListener('submit', event => {
  event.preventDefault();
  const matches = findGuides(queryInput.value);
  results.hidden = false;
  results.innerHTML = matches.length
    ? `<h2>Percorsi pertinenti</h2>${guideLinks(matches)}`
    : `<h2>Nessun percorso specifico trovato</h2><p>Parti dal tipo di documento o dall’attività che devi svolgere.</p>${link('#studio/orientamento', 'Apri l’orientamento')}`;
});

function officialLink(code, article) {
  const statute = codici[code];
  const url = `https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:${statute.fonte}~art${article.replace('-', '')}!vig=`;
  return `<a href="${url}" rel="noopener noreferrer" target="_blank">Art. ${article} ${statute.sigla} ↗</a>`;
}

function references(guide) {
  return `<ul class="hub-list hub-references">${guide.refs.map(([code, article, label]) => `<li>
    <a href="#codice/${code}/${article}">Apri art. ${article} ${codici[code].sigla}</a>
    · ${officialLink(code, article)}<span>${escapeHtml(label)}</span></li>`).join('')}</ul>`;
}

function render(title, content, description = '') {
  switchTab('studio', { preserveRoute: true });
  panel.innerHTML = `<header class="hub-section-header"><h1 id="studio-title" tabindex="-1">${escapeHtml(title)}</h1>
    ${description ? `<p>${escapeHtml(description)}</p>` : ''}</header>
    <div class="hub-section-body hub-workspace">${content}</div>`;
  panel.setAttribute('aria-labelledby', 'studio-title');
}

function renderGuide(guide) {
  const related = guides.filter(item => relatedGuides[guide.id]?.includes(item.id));
  render(guide.title, `<article class="hub-reading">
    <section class="hub-reading-intro">
      <h2>${guide.phase}</h2><p>${guide.context}</p>
      ${guide.route ? link(guide.route, 'Leggi la fase nell’Atlante') : ''}
      ${personalStorageKey ? '<button class="atlas-link" type="button" data-favorite></button>' : ''}
    </section>
    <section><h2>Da dove cominciare</h2>
      <ol class="hub-reading-checks">${guide.checks.map(check => `<li>${escapeHtml(check)}</li>`).join('')}</ol>
      <h3>Quale attività valutare</h3><p>${guide.action}</p>
    </section>
    <details><summary>Esempio e informazioni mancanti</summary>
      <p>${guide.example}</p><h3>Che cosa manca</h3><p>${guide.missing}</p>
    </details>
    <details><summary>Norme da consultare</summary>${references(guide)}
      <p class="atlas-muted">Verifica il testo vigente, le eccezioni e la disciplina transitoria.</p>
    </details>
    <section><h2>Strumenti per questo caso</h2><div class="atlas-links">
      ${link('#studio/redazione/' + guide.id, 'Apri in Atti & Pareri')}
      ${link('#studio/fascicolo/' + guide.id, 'Leggi il fascicolo')}
      ${link('#studio/ricerca/' + guide.id, 'Imposta la ricerca')}
      ${link('#studio/simulatore/' + guide.id, 'Esercitati sul caso')}
    </div></section>
    ${related.length ? `<section><h2>Situazioni collegate</h2><div class="atlas-links">${related.map(item => link(pathTo(item.id), item.title)).join('')}</div></section>` : ''}
  </article>`, guide.area);
  if (personalStorageKey) {
    const favorite = panel.querySelector('[data-favorite]');
    const updateFavorite = () => {
      const active = appState.studioFavorites.includes(guide.id);
      favorite.setAttribute('aria-pressed', String(active));
      favorite.textContent = active ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti';
    };
    updateFavorite();
    favorite.addEventListener('click', () => {
      appState.studioFavorites = appState.studioFavorites.includes(guide.id)
        ? appState.studioFavorites.filter(id => id !== guide.id) : [...appState.studioFavorites, guide.id];
      updateFavorite();
      saveState();
      renderLearning();
    });
    appState.studioRecent = guide.id;
    saveState();
    renderLearning();
  }
}

const questions = {
  start: ['Qual è la prima cosa che sai?', [['Ho ricevuto un documento', 'documento'], ['Devo tutelare un cliente', 'obiettivo'], ['Devo preparare un’udienza', 'udienza'], ['Il dominus mi ha assegnato un atto', 'redazione'], ['Non lo so', 'incerto']]],
  documento: ['Che cosa leggi nell’intestazione?', [['Decreto ingiuntivo', 'decreto'], ['Avviso di conclusione delle indagini', 'indagini'], ['Sentenza penale di condanna', 'condanna'], ['Decreto o avviso di udienza', 'udienza'], ['Non lo so', 'incerto']]],
  obiettivo: ['Qual è il risultato richiesto?', [['Recuperare una somma', 'credito'], ['Contestare un provvedimento', 'documento'], ['Avviare una causa civile', 'ordinario'], ['Non lo so', 'incerto']]]
};

function renderOrientation(step = 'start') {
  if (step === 'incerto') {
    render('Raccogli gli elementi essenziali', `<div class="atlas-panel">
      <h2>Prima di scegliere un atto</h2>
      ${list(['Chiedi chi assistiamo e quale risultato vuole ottenere.', 'Recupera l’ultimo documento, la notifica e l’indice del fascicolo.', 'Concorda con il dominus la prima verifica e la data entro cui consegnarla.'])}
      ${link('#studio/fascicolo', 'Apri la lettura guidata')}
      ${link('#studio/orientamento', 'Ricomincia')}
    </div>`);
    return;
  }
  const [title, options] = questions[step] || questions.start;
  render('Non so da dove iniziare', `<div class="atlas-panel hub-decision"><h2>${title}</h2>${options.map(([label, to]) =>
    link(questions[to] || to === 'incerto' ? '#studio/orientamento/' + to : guides.some(guide => guide.id === to) ? pathTo(to) : '#studio/' + to, label)
  ).join('')}</div>`);
}

function renderDocument(example) {
  if (!example) return '';
  const sequence = example.sequence;
  return `<section class="atlas-panel"><h2>${example.title}</h2><p>Documento fittizio. Apri le annotazioni per capire quali elementi cercare.</p>
    ${example.fragments.map(([label, extract, commentary]) => `<details><summary>${label} · ${extract}</summary><p>${commentary}</p></details>`).join('')}
    <h3>Ricostruisci il fascicolo</h3>
    <form class="hub-draft hub-chronology">
      ${sequence.map((_, i) => `<label>Passaggio ${i + 1}<select name="step" required><option value="">Scegli un documento</option>
        ${[2, 0, 1].map(order => `<option value="${order}">${sequence[order]}</option>`).join('')}</select></label>`).join('')}
      <button class="atlas-link atlas-primary" type="submit">Verifica l’ordine</button>
      <p role="status"></p>
    </form>
  </section>`;
}
function renderFascicolo(guide) {
  render('Lettura guidata del fascicolo', `<div class="atlas-panel">
    <h2>Ordina ciò che hai ricevuto</h2>
    <ol class="hub-list">
      <li><strong>Provenienza.</strong> Leggi autore, destinatario, ufficio e numero del procedimento.</li>
      <li><strong>Cronologia.</strong> Separa data del documento, deposito, comunicazione e notifica.</li>
      <li><strong>Funzione.</strong> Distingui domanda, difesa, prova, provvedimento e verbale.</li>
      <li><strong>Seguito.</strong> Annota prossima udienza, termine da verificare e documento mancante.</li>
    </ol>
    ${guide ? `<h2>Applica il metodo · ${guide.title}</h2><p>${guide.example}</p>
      <details><summary>Confronta le informazioni mancanti</summary><p>${guide.missing}</p></details>
      ${link(pathTo(guide.id), 'Torna alla scheda del caso')}` : guideLinks(guides, 'fascicolo')}
  </div>${renderDocument(documents[guide?.id])}`);
  const chronology = panel.querySelector('.hub-chronology');
  chronology?.addEventListener('submit', event => {
    event.preventDefault();
    const sequence = new FormData(chronology).getAll('step');
    const correct = sequence.every((step, index) => Number(step) === index);
    chronology.querySelector('[role="status"]').textContent = correct
      ? 'Ordine corretto. Ora identifica quale atto fa partire la verifica dei termini.'
      : 'Rivedi l’ordine. Parti dal documento che deve esistere prima degli altri.';
  });
}

function downloadDraft(title, value) {
  const url = URL.createObjectURL(new Blob([value], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = title + '.txt';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderDraft(guide) {
  if (!guide) {
    render('Atti & Pareri', `<div class="hub-reading">
      <p>Individua il tuo incarico. Prima di iniziare, chiarisci chi assisti, l’obiettivo e la data di consegna.</p>
      ${[...new Set(guides.map(item => item.area))].map(area => `<section class="hub-act-index">
        <h2>${escapeHtml(area)}</h2>
        <ul>${guides.filter(item => item.area === area && item.id !== 'penale-udienza').map(item =>
          `<li><a href="#studio/redazione/${item.id}"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.phase)}</small></a></li>`).join('')}</ul>
      </section>`).join('')}
      <button class="atlas-link" type="button" data-open-tab="atti">Apri Atti & Pareri</button></div>`);
    return;
  }
  const example = actExamples[guide.id];
  render('Scrivere un atto', `<div class="atlas-panel"><h2>${guide.title}</h2>
    <details open><summary>Capire</summary><p>${guide.context}</p><p>${guide.action}</p></details>
    <details open><summary>Fare</summary>${list(guide.checks)}${references(guide)}
      <p>Prima del deposito, verifica intestazione, poteri, sottoscrizione, allegati, canale e termini con il dominus.</p>
      ${example ? `<details class="hub-example"><summary>${example.title}</summary>
        <p>Dati fittizi. Apri i commenti per ricostruire il ragionamento.</p>
        ${example.sections.map(([title, excerpt, explanation]) => `<section class="atlas-panel"><h3>${title}</h3>
          <p>${excerpt}</p><details><summary>Perché si scrive così</summary><p>${explanation}</p></details>
        </section>`).join('')}</details>` : ''}
      <form class="hub-draft">
        <label>Obiettivo e destinatario<textarea name="obiettivo" rows="2" required></textarea></label>
        <label>Fatti in ordine cronologico e documenti di riscontro<textarea name="fatti" rows="3" required></textarea></label>
        <label>Questioni, norme e ragionamento<textarea name="diritto" rows="3" required></textarea></label>
        <label>Richieste e adempimenti da verificare<textarea name="richieste" rows="3" required></textarea></label>
        <p>Usa dati fittizi. La scaletta resta nella pagina fino al download.</p>
        <button class="atlas-link atlas-primary" type="submit">Scarica la scaletta</button>
      </form>
    </details>
    <details><summary>Esercitarsi</summary><p>${guide.example}</p>${link('#studio/simulatore/' + guide.id, 'Apri l’esercizio')}</details>
    ${link(pathTo(guide.id), 'Torna al procedimento')}
  </div>`);
  const form = panel.querySelector('form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = [...form.querySelectorAll('label')].map(label =>
      label.childNodes[0].textContent + '\n' + label.querySelector('textarea').value.trim()).join('\n\n');
    downloadDraft(guide.id, guide.title + '\n\n' + text);
  });
}

function renderResearch(guide) {
  render('Dove devo cercare?', `<div class="atlas-panel"><h2>Imposta la ricerca</h2>
    <p>Prima individua la norma e la versione applicabile. Usa la giurisprudenza per chiarire il punto controverso, la dottrina per ricostruire il tema, i formulari per la struttura e i protocolli per la prassi locale.</p>
    <form class="hub-research">
      <label>Questione o parola chiave<input name="topic" maxlength="160" required value="${escapeHtml(guide?.title || '')}"></label>
      <label>Materia<select name="area"><option>Civile</option><option>Penale</option><option>Amministrativo</option></select></label>
      <button class="atlas-link atlas-primary" type="submit">Genera le query</button>
    </form>
    <div class="hub-query-output" aria-live="polite"></div>
    ${guide ? references(guide) : guideLinks(guides)}
  </div><div class="atlas-panel"><h2>Fonti istituzionali</h2><dl class="hub-sources">${sources.map(([area, label, url, use]) =>
    `<div><dt>${area} · <a href="${url}" rel="noopener noreferrer" target="_blank">${label} ↗</a></dt><dd>${use}</dd></div>`).join('')}</dl></div>`);
  const form = panel.querySelector('form');
  if (guide?.area) form.elements.area.value = guide.area;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const topic = form.elements.topic.value.replace(/"/g, '').trim();
    const area = form.elements.area.value.toLowerCase();
    const matches = findGuides(topic);
    const output = panel.querySelector('.hub-query-output');
    output.innerHTML = `<h3>Query da copiare</h3>${list([
      `site:normattiva.it "${topic}" ${area}`,
      `"${topic}" Cassazione ${area}`,
      `"${topic}" protocollo tribunale ${area}`,
      `"${topic}" commento dottrina ${area}`,
      `"${topic}" struttura atto facsimile ${area}`
    ])}${matches.length ? '<h3>Riferimenti per situazione</h3>' + matches.slice(0, 3).map(references).join('') : ''}`;
  });
}

function renderSimulator(guide) {
  render('Casi guidati', guide ? `<div class="atlas-panel">
    <h2>${guide.title}</h2><p>${guide.example}</p>
    ${list(['Individua la fase e il soggetto che assisti.', 'Elenca i documenti mancanti e le verifiche urgenti.', 'Scegli una possibile attività e motiva la scelta.'])}
    <details><summary>Apri la soluzione commentata</summary><p>${guide.phase}. ${guide.action}</p><p>${guide.missing}</p>${references(guide)}</details>
    ${link('#studio/redazione/' + guide.id, 'Apri in Atti & Pareri')}
    ${link(pathTo(guide.id), 'Rivedi la scheda')}
  </div>` : guideLinks(guides, 'simulatore'));
}

/* Hub unico Atti & Pareri: raccoglie template, pareri, guide di redazione,
   relata PEC, procura/nomina e Kit Mail senza rimuovere le funzioni esistenti. */
const attiHubFilters = ['Tutti', 'Atti civili', 'Atti penali', 'Pareri', 'PEC e procure', 'Guide di redazione', 'Elaborati corretti'];
let attiHubFilter = 'Tutti';
let attiHubQuery = '';
const templateGuideLinks = {
  'citazione-cartabia': 'ordinario',
  'comparsa-costituzione': 'ordinario',
  'precetto': 'esecuzione',
  'intervento-esecuzione': 'esecuzione',
  'denuncia-querela': 'indagini',
  'parte-civile': 'penale-udienza',
  'appello-penale': 'condanna',
  'riesame-309': 'indagini',
  'incidente-confisca': 'esecuzione'
};

function attiHubItems() {
  const templates = (typeof TEMPLATES !== 'undefined' ? TEMPLATES : []).map(template => ({
    key: 'template:' + template.id,
    kind: 'template',
    filter: template.cat === 'Pareri' ? 'Pareri' : template.cat === 'Penale' ? 'Atti penali' : 'Atti civili',
    badge: template.cat === 'Esecuzioni' ? 'Atti civili · Esecuzioni' : template.cat,
    title: template.title,
    description: template.desc,
    meta: 'Template editor · Checklist · Export Word/TXT',
    search: [template.title, template.desc, template.cat, template.checklist.join(' ')].join(' '),
    template
  }));
  const draftingGuides = guides.filter(guide => guide.id !== 'penale-udienza').map(guide => ({
    key: 'guide:' + guide.id,
    kind: 'guide',
    filter: 'Guide di redazione',
    badge: 'Guida · ' + guide.area,
    title: guide.title,
    description: guide.context,
    meta: guide.phase + ' · Struttura · Checklist · Esempio · Scaletta',
    search: [guide.title, guide.area, guide.phase, guide.context, guide.action, guide.keywords].join(' '),
    guide
  }));
  const tools = [
    {
      key: 'tool:pec', kind: 'tool', filter: 'PEC e procure', badge: 'Generatore PEC',
      title: 'Relata di notifica PEC',
      description: 'Genera relata e attestazione di conformità, con copia ed export Word/TXT.',
      meta: 'L. 53/1994 · Copia · Export', search: 'relata notifica pec conformità 53 1994', view: 'pec'
    },
    {
      key: 'tool:procura', kind: 'tool', filter: 'PEC e procure', badge: 'Generatore procura',
      title: 'Procura alle liti & Nomina difensore',
      description: 'Procura civile in calce, a margine o separata; nomina e procura speciale penale.',
      meta: 'Art. 83 c.p.c. · Art. 96 c.p.p. · Export', search: 'procura liti mandato calce nomina difensore fiducia parte civile', view: 'procura'
    },
    {
      key: 'tool:mail', kind: 'tool', filter: 'Guide di redazione', badge: 'Kit Mail da Studio',
      title: 'Mail per clienti, colleghi e diffide',
      description: 'Aggiornamento post-udienza, richiesta documenti, mail al collega e messa in mora copiabili in un clic.',
      meta: '4 modelli · Copia oggetto e testo', search: 'mail cliente collega diffida messa in mora richiesta documenti udienza', view: 'mail'
    }
  ];
  const elaborati = {
    key: 'tool:elaborati', kind: 'tool', filter: 'Elaborati corretti', badge: 'Archivio privato',
    title: 'Elaborati corretti della scuola forense',
    description: 'Carica foto o PDF di atti e pareri corretti, trascrivili, distingui le correzioni del docente e conserva la versione pulita.',
    meta: 'Foto/PDF · Trascrizione · Errori da non ripetere · Archivio privato',
    search: 'elaborati corretti scuola forense foto pdf trascrizione correzioni docente pareri atti',
    view: 'elaborati'
  };
  return [...templates, ...draftingGuides, ...tools, elaborati];
}

function openAttiTool(view) {
  switchTab('atti');
  let attempts = 0;
  const open = () => {
    if (typeof window.switchAttiSubtab === 'function') window.switchAttiSubtab(view);
    const panel = document.getElementById('atti-sub-' + view);
    if (panel && !panel.classList.contains('hidden')) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (++attempts < 12) setTimeout(open, 100);
  };
  open();
}

function attiDetailShell(item, body, actions = '') {
  const detail = document.getElementById('atti-hub-detail');
  detail.hidden = false;
  detail.innerHTML = `
    <div class="atti-detail-head">
      <div><span class="atti-card-badge">${escapeHtml(item.badge)}</span>
      <h3 tabindex="-1">${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></div>
      <button type="button" class="atti-detail-close" data-atti-close aria-label="Chiudi scheda">Chiudi</button>
    </div>
    <nav class="atti-detail-tabs" aria-label="Sezioni della scheda">
      <span>01 Quando serve</span><span>02 Struttura</span><span>03 Template</span>
      <span>04 Checklist</span><span>05 Esempio</span><span>06 PEC e procura</span>
    </nav>
    <div class="atti-detail-body">${body}</div>
    ${actions ? `<div class="atti-detail-actions">${actions}</div>` : ''}`;
  detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  detail.querySelector('h3')?.focus({ preventScroll: true });
}

function openAttiHubItem(key) {
  const item = attiHubItems().find(entry => entry.key === key);
  if (!item) return;
  switchTab('atti', { preserveRoute: location.hash.startsWith('#studio/redazione') });
  if (item.kind === 'template') {
    const template = item.template;
    const guide = guides.find(entry => entry.id === templateGuideLinks[template.id]);
    attiDetailShell(item, `
      <section><h4>01 · Quando serve</h4><p>${escapeHtml(template.desc)}</p></section>
      <section><h4>02 · Struttura del template</h4><ul>${template.fields.map(field => `<li>${escapeHtml(field.label)}</li>`).join('')}</ul></section>
      <section><h4>03 · Template</h4><p>Apri l’editor live per compilare i campi, copiare il testo o esportarlo in Word/TXT.</p></section>
      <section><h4>04 · Checklist</h4><ul>${template.checklist.map(check => `<li>${escapeHtml(check)}</li>`).join('')}</ul></section>
      <section><h4>05 · Esempio e guida collegata</h4>${guide ? `<p><strong>${escapeHtml(guide.title)}</strong> · ${escapeHtml(guide.phase)}</p><p>${escapeHtml(guide.example)}</p>` : '<p>Il template contiene già campi e testo di partenza; verifica sempre il caso concreto con il dominus.</p>'}</section>
      <section><h4>06 · PEC e procura</h4><p>Quando l’atto è pronto, usa gli strumenti collegati per relata PEC, procura alle liti o nomina del difensore.</p></section>`,
      `<button type="button" class="atti-primary" data-atti-editor="${escapeHtml(template.id)}">Apri editor live</button>
       ${guide ? `<button type="button" data-atti-open="guide:${escapeHtml(guide.id)}">Apri guida collegata</button>` : ''}
       <button type="button" data-atti-tool="pec">Relata PEC</button>
       <button type="button" data-atti-tool="procura">Procura / Nomina</button>`);
    return;
  }
  if (item.kind === 'guide') {
    const guide = item.guide;
    const example = actExamples[guide.id];
    attiDetailShell(item, `
      <section><h4>01 · Quando serve</h4><p><strong>${escapeHtml(guide.phase)}</strong></p><p>${escapeHtml(guide.context)}</p><p>${escapeHtml(guide.action)}</p></section>
      <section><h4>02 · Struttura e verifiche</h4><ol>${guide.checks.map(check => `<li>${escapeHtml(check)}</li>`).join('')}</ol></section>
      <section><h4>03 · Template e scaletta</h4><p>Usa la scaletta guidata esistente oppure cerca nell’hub il template compilabile corrispondente.</p></section>
      <section><h4>04 · Checklist</h4><ul>${guide.checks.map(check => `<li>${escapeHtml(check)}</li>`).join('')}</ul><p><strong>Informazioni da recuperare:</strong> ${escapeHtml(guide.missing)}</p></section>
      <section><h4>05 · Esempio</h4><p>${escapeHtml(guide.example)}</p>${example ? `<details><summary>${escapeHtml(example.title)}</summary>${example.sections.map(([title, excerpt, explanation]) => `<section><h5>${escapeHtml(title)}</h5><p>${escapeHtml(excerpt)}</p><p><em>${escapeHtml(explanation)}</em></p></section>`).join('')}</details>` : ''}</section>
      <section><h4>06 · Norme, PEC e procura</h4>${references(guide)}<p>Per notifica e mandato usa relata PEC, procura alle liti o nomina del difensore.</p></section>`,
      `<button type="button" class="atti-primary" data-atti-scaletta="${escapeHtml(guide.id)}">Apri scaletta guidata</button>
       <button type="button" data-atti-tool="pec">Relata PEC</button>
       <button type="button" data-atti-tool="procura">Procura / Nomina</button>
       ${link(pathTo(guide.id), 'Scheda del procedimento')}`);
    return;
  }
  attiDetailShell(item, `
    <section><h4>Strumento collegato</h4><p>${escapeHtml(item.description)}</p><p>${escapeHtml(item.meta)}</p></section>`,
    `<button type="button" class="atti-primary" data-atti-tool="${escapeHtml(item.view)}">Apri strumento</button>`);
}

function renderAttiHub() {
  const grid = document.getElementById('atti-hub-grid');
  const filters = document.getElementById('atti-hub-filters');
  const count = document.getElementById('atti-hub-count');
  if (!grid || !filters || !count) return;
  filters.innerHTML = attiHubFilters.map(filter => `<button type="button" data-atti-filter="${escapeHtml(filter)}" aria-pressed="${filter === attiHubFilter}">${escapeHtml(filter)}</button>`).join('');
  const query = normalize(attiHubQuery);
  const items = attiHubItems().filter(item =>
    (attiHubFilter === 'Tutti' || item.filter === attiHubFilter) &&
    (!query || normalize(item.search).includes(query)));
  count.textContent = `${items.length} schede e strumenti`;
  grid.innerHTML = items.length ? items.map(item => `
    <button type="button" class="atti-card" data-atti-open="${escapeHtml(item.key)}">
      <span class="atti-card-badge">${escapeHtml(item.badge)}</span>
      <strong>${escapeHtml(item.title)}</strong>
      <span>${escapeHtml(item.description)}</span>
      <small>${escapeHtml(item.meta)}</small>
      <em>Apri scheda →</em>
    </button>`).join('') : '<p class="atti-hub-empty">Nessuna scheda trovata. Prova un altro termine o filtro.</p>';
}

function initAttiPareriHub() {
  const hub = document.getElementById('atti-pareri-hub');
  if (!hub || hub.dataset.ready === 'true') return;
  hub.dataset.ready = 'true';
  document.getElementById('atti-hub-query')?.addEventListener('input', event => {
    attiHubQuery = event.target.value;
    renderAttiHub();
  });
  hub.addEventListener('click', event => {
    const filter = event.target.closest('[data-atti-filter]');
    if (filter) { attiHubFilter = filter.dataset.attiFilter; renderAttiHub(); return; }
    const open = event.target.closest('[data-atti-open]');
    if (open) { openAttiHubItem(open.dataset.attiOpen); return; }
    const editor = event.target.closest('[data-atti-editor]');
    if (editor && typeof window.openTemplateModal === 'function') { window.openTemplateModal(editor.dataset.attiEditor); return; }
    const tool = event.target.closest('[data-atti-tool]');
    if (tool) { openAttiTool(tool.dataset.attiTool); return; }
    const scaletta = event.target.closest('[data-atti-scaletta]');
    if (scaletta) {
      const guide = guides.find(entry => entry.id === scaletta.dataset.attiScaletta);
      if (guide) renderDraft(guide);
      return;
    }
    if (event.target.closest('[data-atti-close]')) {
      const detail = document.getElementById('atti-hub-detail');
      detail.hidden = true;
      detail.innerHTML = '';
      hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  renderAttiHub();
}

window.openAttiPareri = (filter = 'Tutti', key = '') => {
  attiHubFilter = attiHubFilters.includes(filter) ? filter : 'Tutti';
  initAttiPareriHub();
  renderAttiHub();
  if (key) openAttiHubItem(key);
  else switchTab('atti', { preserveRoute: location.hash.startsWith('#studio/redazione') });
};

function renderLearning() {
  const recent = guides.find(guide => guide.id === appState.studioRecent);
  const favorites = guides.filter(guide => appState.studioFavorites?.includes(guide.id));
  const progress = appState.studioLessons?.length || 0;
  learning.innerHTML = `<h2>${recent ? 'Continua da dove eri rimasta' : 'Continua la formazione'}</h2>
    <div class="atlas-links">
      ${recent ? link(pathTo(recent.id), recent.title) : link('#atlante/da-zero/1', 'Parti da zero')}
      ${link('#studio/simulatore', 'Allenati con un caso')}
    </div>
    ${progress ? `<p>Lezioni completate: ${progress}.</p>` : ''}
    ${favorites.length ? `<h2>Preferiti</h2>${guideLinks(favorites)}` : ''}`;
}

function updateNavigation() {
  const current = location.hash;
  const [page, slug] = current.slice(1).split('/');
  const percorso = page === 'atlante' ? percorsi.find(item => item.id === slug) : null;
  const atlasDestination = percorso ? (percorso.codice === 'cpp' ? '#atlante/mappa-penale' : '#atlante/mappa-civile') : '';
  navigation.querySelectorAll('[data-studio-nav]').forEach(item => {
    const active = current === item.hash || (item.hash !== '#atlante' && current.startsWith(item.hash + '/')) ||
      item.hash === atlasDestination ||
      (item.hash === '#atlante/da-zero/1' && current.startsWith('#atlante/da-zero/'));
    item.classList.toggle('studio-nav-current', active);
    if (active) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  navigation.querySelectorAll('.hub-nav-group').forEach(group => {
    group.classList.toggle('hub-nav-current', Boolean(group.querySelector('[aria-current="page"]')));
  });
}

function route(focus = true) {
  const [page, slug, item] = location.hash.slice(1).split('/');
  if (page !== 'studio') {
    if (!location.hash && uiState.activeTab === 'studio') switchTab('dashboard');
    updateNavigation();
    return;
  }
  const guide = guides.find(entry => entry.id === item);
  if (slug === 'scheda' && guide) renderGuide(guide);
  else if (slug === 'orientamento') renderOrientation(item);
  else if (slug === 'redazione') window.openAttiPareri(guide ? 'Guide di redazione' : 'Tutti', guide ? 'guide:' + guide.id : '');
  else if (slug === 'fascicolo') renderFascicolo(guide);
  else if (slug === 'ricerca') renderResearch(guide);
  else if (slug === 'simulatore') renderSimulator(guide);
  else if (slug === 'processi') render('Capire un processo', `<div class="atlas-links">
    ${link('#atlante/mappa-penale', 'Mappa del processo penale')}
    ${link('#atlante/mappa-civile', 'Mappa del processo civile')}
  </div>`);
  else if (slug === 'udienza') render('Preparare un’udienza', `<div class="atlas-panel"><h2>Da quale documento parti?</h2>
    ${guideLinks(guides.filter(g => g.id === 'penale-udienza' || g.id === 'ordinario'))}
    <button class="atlas-link" type="button" data-open-tab="udienze">Apri registro e prontuario</button></div>`);
  else if (slug === 'scadenze') {
    switchTab('dashboard', { preserveRoute: true });
    const target = document.getElementById('calcolatore-termini');
    requestAnimationFrame(() => { target.scrollIntoView({ block: 'center' }); target.focus({ preventScroll: true }); });
  } else renderOrientation();
  updateNavigation();
  if (focus) panel.querySelector('h1')?.focus({ preventScroll: true });
}

panel.addEventListener('click', event => {
  const button = event.target.closest('[data-open-tab]');
  if (button) switchTab(button.dataset.openTab);

});
document.addEventListener('pf-personal-state', () => {
  renderLearning();
  if (uiState.activeTab === 'studio') route(false);
});
document.addEventListener('pf-lesson-complete', renderLearning);
document.addEventListener('pf-tabchange', updateNavigation);
window.addEventListener('hashchange', () => route());
document.addEventListener('DOMContentLoaded', () => {
  addDestinations();
  initAttiPareriHub();
  renderLearning();
  route(false);
}, { once: true });
