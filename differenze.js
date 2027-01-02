/* Differenze — sotto-sezione del Glossario: schede confronto a 3 differenze.
   Formato: "Differenza 1 di 3", due card affiancate, esempio concreto, articolo. */
(() => {
  const SCHEDE = [
    { id:'concorso-continuato', materia:'Diritto penale', left:'Concorso formale', right:'Reato continuato',
      intro:'Stesso trattamento di pena, ma nascono in modo diverso: una sola condotta contro più condotte legate da un unico disegno.',
      diffs:[
        ['Quante condotte','Una sola azione od omissione che viola più norme, o più volte la stessa (art. 81, c. 1, c.p.).','Più azioni od omissioni, anche in tempi diversi (art. 81, c. 2, c.p.).','Con un solo post offende la reputazione di due persone.','In tre giorni diversi ruba in tre negozi, come aveva deciso fin dall\'inizio.'],
        ['Il legame tra i reati','Il legame è la condotta unica: i reati nascono insieme, nello stesso momento.','Il legame è il medesimo disegno criminoso: un programma unitario deciso prima.','Un unico investimento pedonale ferisce due passanti: due lesioni, una condotta.','Tre truffe in tre mesi, stesso schema e stesso obiettivo deciso all\'inizio.'],
        ['Come si riconosce','Guarda il fatto: se togliendo l\'unica condotta spariscono tutti i reati, è formale.','Guarda il progetto: se i reati erano già programmati insieme, è continuato.','Una sola dichiarazione falsa in un atto pubblico viola due norme.','Falsifica tre fatture in settimane diverse per un unico piano di evasione.']
      ],
      sintesi:'Trattamento comune (art. 81 c.p.): pena del reato più grave aumentata fino al triplo (cumulo giuridico), mai oltre il cumulo materiale.' },
    { id:'dolo-colpa', materia:'Diritto penale', left:'Dolo', right:'Colpa',
      intro:'È l\'elemento psicologico del reato (art. 43 c.p.): cambia tutto, dalla punibilità alla pena.',
      diffs:[
        ['L\'elemento psicologico','Prevedi l\'evento e lo vuoi: la condotta è diretta a realizzarlo (art. 43, c. 1, c.p.).','Evento non voluto, causato da negligenza, imprudenza, imperizia o violazione di regole (art. 43, c. 3, c.p.).','Colpisce volendo ferire.','Guida distratta dal telefono e investe un pedone.'],
        ['Quando è punibile','È la regola: i delitti sono dolosi salvo che la legge preveda espressamente la colpa (art. 42, c. 2, c.p.).','Solo se la legge lo prevede espressamente per quel reato (es. omicidio colposo, art. 589 c.p.).','Il furto richiede il dolo: prendere per errore la borsa altrui non è furto.','L\'omicidio colposo esiste perché l\'art. 589 c.p. lo prevede.'],
        ['La pena','Pena piena prevista per il reato, con le aggravanti del caso.','Pena sensibilmente più mite: la legge punisce la disattenzione, non la volontà.','Lesioni dolose: reclusione fino a 3 anni (art. 582 c.p.).','Lesioni colpose: pena ridotta e spesso solo pecuniaria per le lievi (art. 590 c.p.).']
      ],
      sintesi:'Regola pratica: prima chiediti "lo voleva?" — se sì è dolo; se no, cerca la norma che punisce espressamente la colpa.' },
    { id:'dolo-eventuale', materia:'Diritto penale', left:'Dolo eventuale', right:'Colpa cosciente',
      intro:'Il confine più discusso del diritto penale: in entrambi prevedi l\'evento, cambia l\'atteggiamento verso di esso.',
      diffs:[
        ['Previsione dell\'evento','Prevedi l\'evento come possibile e agisci lo stesso, accettandone il rischio.','Prevedi l\'evento come possibile, ma confidi che non si verifichi.','Spara verso una folla accettando di poter colpire qualcuno.','Guida veloce confidando nella propria abilità per evitare l\'incidente.'],
        ['La volontà','C\'è accettazione: l\'evento, se accade, rientra nella tua scelta.','Non c\'è accettazione: se avessi saputo che accadeva, non avresti agito.','Chi appicca un incendio accetta che possa propagarsi alle case vicine.','Il chirurgo che opera confidando di evitare la complicanza prevista.'],
        ['Le conseguenze','È dolo: punibile per tutti i delitti dolosi, pena piena.','È colpa aggravata dalla previsione (art. 61, n. 3, c.p.): serve la previsione colposa del reato.','Omicidio doloso se accetta il rischio di uccidere.','Omicidio colposo aggravato se confidava di evitarlo (art. 589 c.p.).']
      ],
      sintesi:'Formula di Frank: "se avessi saputo con certezza che l\'evento accadeva, avrei agito lo stesso?" Sì = dolo eventuale; no = colpa cosciente.' },
    { id:'tentativo-consumato', materia:'Diritto penale', left:'Tentativo', right:'Reato consumato',
      intro:'Stesso reato, diverso grado di realizzazione: l\'azione si ferma prima o arriva in fondo (art. 56 c.p.).',
      diffs:[
        ['Fin dove arriva l\'azione','Atti idonei diretti in modo non equivoco a commettere il reato, ma l\'azione non si compie o l\'evento non si verifica (art. 56, c. 1, c.p.).','Tutti gli elementi del reato si realizzano: condotta ed evento (se richiesto) sono completi.','Punta la pistola e spara, ma manca il bersaglio.','Il colpo raggiunge e uccide la vittima.'],
        ['La pena','Pena del reato consumato diminuita da un terzo a due terzi (art. 56, c. 2, c.p.).','Pena piena prevista dalla norma incriminatrice.','Tentato omicidio: reclusione ridotta rispetto ai 21 anni minimi dell\'omicidio.','Omicidio consumato: reclusione non inferiore a 21 anni (art. 575 c.p.).'],
        ['Se ci ripensa','Desistenza volontaria: non punibile per il tentativo (art. 56, c. 3, c.p.); recesso attivo: pena diminuita (c. 4).','Il ripensamento dopo la consumazione non cancella il reato; può valere come attenuante.','Si ferma da solo prima di sparare: niente tentativo punibile.','Dopo aver ferito, chiama i soccorsi: resta il reato, pena attenuata.']
      ],
      sintesi:'Il tentativo è punibile solo per i delitti (non per le contravvenzioni) e richiede atti idonei e non equivoci: la mera preparazione non basta.' },
    { id:'prescrizione-decadenza', materia:'Diritto civile', left:'Prescrizione', right:'Decadenza',
      intro:'Entrambe spengono un diritto col tempo, ma per ragioni e con regole opposte.',
      diffs:[
        ['Perché si estingue','Il diritto si estingue per inerzia del titolare che non lo esercita (art. 2934 c.c.).','Il diritto si perde perché non è esercitato entro un termine perentorio (art. 2964 c.c.).','Un credito non richiesto per 10 anni si prescrive (art. 2946 c.c.).','L\'impugnazione va proposta entro il termine breve previsto, o si decade.'],
        ['Interruzione e sospensione','Si interrompe (es. diffida, domanda giudiziale, artt. 2943-2945 c.c.) e si sospende nei casi di legge (art. 2941 c.c.).','Di regola non si interrompe né si sospende, salvo che la legge disponga diversamente (art. 2964, c. 2, c.c.).','La lettera di messa in mora fa ripartire il termine di prescrizione.','Il termine per impugnare una delibera non riparte con una diffida.'],
        ['Rinuncia e rilevabilità','Non si può rinunciare prima che sia compiuta; il giudice non la rileva d\'ufficio (artt. 2937, 2938 c.c.).','Se riguarda diritti indisponibili, il giudice può rilevarla d\'ufficio (art. 2969 c.c.).','Il debitore può pagare anche un debito prescritto: è un\'obbligazione naturale.','Scaduto il termine di decadenza, l\'atto è inammissibile.']
      ],
      sintesi:'Memoria: prescrizione = inerzia lunga, termine "morbido" (si interrompe); decadenza = termine perentorio, "duro", pensato per la certezza dei rapporti.' },
    { id:'nullita-annullabilita', materia:'Diritto civile', left:'Nullità', right:'Annullabilità',
      intro:'Due invalidità del contratto con gravità e conseguenze molto diverse (artt. 1418 e 1425 c.c.).',
      diffs:[
        ['La causa','Vizi più gravi: contrarietà a norme imperative, mancanza di elementi essenziali, illiceità (art. 1418 c.c.).','Vizi meno gravi: incapacità o vizi del consenso (errore, violenza, dolo, artt. 1425, 1427 c.c.).','Contratto con oggetto illecito: è nullo.','Contratto firmato perché ingannato dall\'altra parte: è annullabile.'],
        ['Chi può farla valere','Chiunque vi abbia interesse e anche il giudice d\'ufficio; è imprescrittibile (art. 1421, 1422 c.c.).','Solo la parte nel cui interesse è prevista; si prescrive in 5 anni (artt. 1441, 1442 c.c.).','Un terzo interessato può far dichiarare la nullità di un contratto simulato illecito.','Solo chi è stato ingannato può chiedere l\'annullamento.'],
        ['Gli effetti','Il contratto è inefficace dall\'inizio e non si può convalidare (art. 1423 c.c.).','Il contratto produce effetti finché non è annullato e si può convalidare (art. 1444 c.c.).','Le prestazioni già eseguite vanno restituite come se il contratto non esistesse.','Se la parte ingannata convalida, il contratto resta pienamente valido.']
      ],
      sintesi:'Scala di gravità: nullità = vizio strutturale, rilevabile da tutti e per sempre; annullabilità = tutela di una parte, con termine e possibilità di convalida.' },
    { id:'competenza-giurisdizione', materia:'Procedura civile', left:'Competenza', right:'Giurisdizione',
      intro:'Prima domanda di ogni causa: quale giudice? Ma a due livelli diversi.',
      diffs:[
        ['La domanda a cui risponde','Quale giudice, tra quelli dello stesso ordine, decide la causa: materia, valore, territorio (artt. 7 ss. c.p.c.).','Quale ordine di giudici decide: ordinario, amministrativo, tributario, contabile o giudice straniero (art. 37 c.p.c.).','Tribunale di Ragusa o di Catania? È competenza territoriale.','TAR o giudice ordinario per un atto della PA? È giurisdizione.'],
        ['Come si contesta','Eccezione di incompetenza entro la comparsa di risposta; regolamento di competenza (artt. 38, 42 c.p.c.).','Difetto di giurisdizione rilevabile anche d\'ufficio in ogni stato e grado; regolamento preventivo (artt. 37, 41 c.p.c.).','Il convenuto eccepisce che la causa andava proposta in altra sede.','Il giudice dichiara che la controversia spetta al giudice amministrativo.'],
        ['Gli effetti dell\'errore','La causa si sposta davanti al giudice competente, conservando gli atti (translatio iudicii).','Il processo si chiude davanti a quel giudice e va riproposto nell\'ordine giusto, con salvezza degli effetti se riassunto in tempo.','Riassunzione davanti al Tribunale competente entro il termine fissato.','Domanda riproposta al TAR entro 3 mesi dal passaggio in giudicato (art. 11 c.p.a.).']
      ],
      sintesi:'Ordine logico: prima la giurisdizione (quale "famiglia" di giudici), poi la competenza (quale giudice concreto di quella famiglia).' },
    { id:'querela-denuncia', materia:'Procedura penale', left:'Querela', right:'Denuncia',
      intro:'Due modi di portare un reato all\'autorità: uno è una richiesta di punizione, l\'altro una semplice notizia (artt. 330, 336 c.p.p.).',
      diffs:[
        ['Che cos\'è','Manifestazione di volontà della persona offesa che si proceda per un reato punibile a querela (art. 336 c.p.p.).','Segnalazione di un reato perseguibile d\'ufficio, da chiunque ne abbia notizia (art. 333 c.p.p.).','Per le lesioni lievi serve la querela della vittima.','Chi assiste a una rapina può denunciarla, anche se non è la vittima.'],
        ['Chi la presenta e quando','Solo la persona offesa (o rappresentante), entro 3 mesi dal fatto, salvo termini speciali (art. 124 c.p.).','Chiunque; per i pubblici ufficiali è un obbligo (art. 331 c.p.p.). Nessun termine decadenziale generale.','Scaduti i 3 mesi senza querela, il reato non è più perseguibile.','La denuncia di un furto può arrivare anche dopo mesi.'],
        ['Se ci ripensi','La querela si può rimettere, di regola fino alla sentenza di condanna, e il reato si estingue (art. 152 c.p.).','La denuncia non si ritira: una volta nota, l\'autorità procede d\'ufficio.','La vittima rimette la querela dopo un risarcimento: processo chiuso.','Anche se il denunciante cambia idea, le indagini continuano.']
      ],
      sintesi:'Memoria: querela = volontà della vittima, condizione per procedere; denuncia = informazione, il procedimento parte comunque.' }
  ];

  const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  const norm = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const state = { scheda: null, idx: 0, materia: 'Tutte', query: '' };

  function renderList(root) {
    const materie = ['Tutte', ...new Set(SCHEDE.map(s => s.materia))];
    const list = SCHEDE.filter(s =>
      (state.materia === 'Tutte' || s.materia === state.materia) &&
      norm(s.left + ' ' + s.right + ' ' + s.materia + ' ' + s.intro).includes(norm(state.query)));
    root.querySelector('[data-diff-filters]').innerHTML = materie.map(m =>
      `<button type="button" class="diff-filter${m === state.materia ? ' is-active' : ''}" data-diff-materia="${esc(m)}">${esc(m)}</button>`).join('');
    root.querySelector('[data-diff-list]').innerHTML = list.length ? list.map(s => `
      <article class="diff-item${state.scheda === s.id ? ' is-current' : ''}" data-diff-open="${s.id}" tabindex="0" role="button" aria-label="Apri scheda ${esc(s.left)} o ${esc(s.right)}">
        <span class="diff-badge">${esc(s.materia)}</span>
        <h3>${esc(s.left)} o ${esc(s.right)}?</h3>
        <p>${esc(s.intro)}</p>
      </article>`).join('')
      : '<p class="diff-empty">Nessuna scheda trovata. Prova con un altro termine.</p>';
  }

  function renderDetail(root) {
    const box = root.querySelector('[data-diff-detail]');
    const s = SCHEDE.find(x => x.id === state.scheda);
    if (!s) { box.innerHTML = '<p class="diff-empty">Scegli una scheda dall\'elenco per vedere le 3 differenze.</p>'; return; }
    const [titolo, defL, defR, esL, esR] = s.diffs[state.idx];
    box.innerHTML = `
      <div class="diff-eyebrow">Glossario · Differenze · ${esc(s.materia)}</div>
      <h3 class="diff-title">${esc(s.left)} o ${esc(s.right)}?</h3>
      <p class="diff-intro">${esc(s.intro)}</p>
      <div class="diff-step">Differenza ${state.idx + 1} di 3 — ${esc(titolo)}</div>
      <div class="diff-cards">
        <div class="diff-card diff-card-left"><span class="diff-chip diff-chip-left">${esc(s.left)}</span>
          <p>${esc(defL)}</p><p class="diff-example">es. ${esc(esL)}</p></div>
        <div class="diff-card diff-card-right"><span class="diff-chip diff-chip-right">${esc(s.right)}</span>
          <p>${esc(defR)}</p><p class="diff-example">es. ${esc(esR)}</p></div>
      </div>
      <div class="diff-nav">
        <button type="button" data-diff-prev ${state.idx === 0 ? 'disabled' : ''}>← Precedente</button>
        <span class="diff-dots">${s.diffs.map((_, i) => `<button type="button" class="diff-dot${i === state.idx ? ' is-active' : ''}" data-diff-dot="${i}" aria-label="Differenza ${i + 1}"></button>`).join('')}</span>
        <button type="button" data-diff-next ${state.idx === s.diffs.length - 1 ? 'disabled' : ''}>Successiva →</button>
      </div>
      <p class="diff-sintesi"><strong>Sintesi.</strong> ${esc(s.sintesi)}</p>`;
  }

  function mount() {
    if (document.getElementById('differenze-section')) return true;
    const glossario = document.getElementById('full-glossary-section');
    // upgrade.js sposta il Glossario Completo dentro #tab-glossario a
    // DOMContentLoaded: montare prima lascerebbe Differenze nel vecchio
    // contenitore (tab Roadmap), invisibile dal Glossario. Aspetta lo spostamento.
    if (!glossario || !glossario.parentElement || !glossario.closest('#tab-glossario')) return false;
    const sec = document.createElement('div');
    sec.id = 'differenze-section';
    sec.className = 'diff-section';
    sec.innerHTML = `
      <header class="diff-head">
        <div><span class="diff-eyebrow">Glossario · Schede confronto</span>
          <h2>Differenze</h2>
          <p>I termini che si confondono, messi uno contro l'altro: 3 differenze per scheda, con esempio concreto e articolo di legge.</p>
        </div>
      </header>
      <label class="diff-search">Cerca una scheda
        <input type="search" data-diff-query placeholder="Es. dolo, prescrizione, querela…">
      </label>
      <div class="diff-filters" data-diff-filters></div>
      <div class="diff-layout">
        <div class="diff-list" data-diff-list></div>
        <div class="diff-detail" data-diff-detail></div>
      </div>`;
    glossario.parentElement.insertBefore(sec, glossario);
    state.scheda = SCHEDE[0].id;
    renderList(sec); renderDetail(sec);
    sec.addEventListener('click', e => {
      const open = e.target.closest('[data-diff-open]');
      if (open) { state.scheda = open.dataset.diffOpen; state.idx = 0; renderList(sec); renderDetail(sec);
        sec.querySelector('[data-diff-detail]').scrollIntoView({ behavior:'smooth', block:'nearest' }); return; }
      const f = e.target.closest('[data-diff-materia]');
      if (f) { state.materia = f.dataset.diffMateria; renderList(sec); return; }
      if (e.target.closest('[data-diff-prev]')) { state.idx = Math.max(0, state.idx - 1); renderDetail(sec); return; }
      if (e.target.closest('[data-diff-next]')) { state.idx = Math.min(2, state.idx + 1); renderDetail(sec); return; }
      const dot = e.target.closest('[data-diff-dot]');
      if (dot) { state.idx = Number(dot.dataset.diffDot); renderDetail(sec); }
    });
    sec.addEventListener('keydown', e => {
      const open = e.target.closest?.('[data-diff-open]');
      if (open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open.click(); }
    });
    let touchX = null;
    sec.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, { passive:true });
    sec.addEventListener('touchend', e => {
      if (touchX === null || !e.target.closest('[data-diff-detail]')) return;
      const dx = e.changedTouches[0].clientX - touchX; touchX = null;
      if (Math.abs(dx) < 45) return;
      state.idx = Math.min(2, Math.max(0, state.idx + (dx < 0 ? 1 : -1))); renderDetail(sec);
    }, { passive:true });
    sec.querySelector('[data-diff-query]').addEventListener('input', e => { state.query = e.target.value; renderList(sec); });
    return true;
  }

  // Il tab Glossario viene creato da upgrade.js: aspetta che esista.
  if (!mount()) {
    const timer = setInterval(() => { if (mount()) clearInterval(timer); }, 300);
    setTimeout(() => clearInterval(timer), 15000);
  }
})();
