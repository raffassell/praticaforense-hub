/* ==========================================================================
   PRATICAFORENSE HUB — FEATURES PACK
   1. Contatore Pratica Forense (Dashboard)
   2. Palestra Esame di Stato con Timer & Scalette (Nuova Scheda)
   3. Kit Mail da Studio copiabili in 1 clic (Atti & Pareri -> 4ª scheda)
   4. Flashcard "In Corridoio" (Udienze & Prontuario)
   ========================================================================== */
(function () {

  // --- DATI PALESTRA ESAME (Tracce stile ministeriale + scalette originali) ---
  const EXAM_TRACCE = [
    {
      id: 'civ_1',
      materia: 'Civile',
      anno: 'Sessione 2023 (Atto)',
      titolo: 'Responsabilità da cose in custodia (Art. 2051 c.c.) e caso fortuito',
      traccia: 'Tizio, mentre percorre a piedi un marciapiede del Comune di Alfa in pieno giorno, inciampa in una buca di notevoli dimensioni non segnalata, riportando la frattura del polso. Il Comune si difende sostenendo che la buca era ben visibile e che Tizio, residente nella zona, avrebbe dovuto prestare maggiore attenzione. Assunte le vesti del legale di Tizio, rediga il candidato l\'atto giudiziario più idoneo a tutelare le ragioni del proprio assistito.',
      norme: 'Art. 2051 c.c., Art. 1227 c.c., Art. 2059 c.c., Art. 163 c.p.c. (riforma Cartabia).',
      giurisprudenza: 'Cass. Civ., Sez. Un., n. 20943/2022: la responsabilità ex art. 2051 c.c. ha natura oggettiva; la condotta incauta del danneggiato integra il caso fortuito solo se imprevedibile ed eccezionale.',
      scaletta: [
        '1. Scelta dell\'atto: Atto di citazione (Tribunale o Giudice di Pace a seconda del valore del risarcimento richiesto) con avvertimenti ex art. 163 c.p.c. post Cartabia.',
        '2. Inquadramento in diritto: natura oggettiva dell\'art. 2051 c.c. — al danneggiato basta provare l\'evento e il nesso causale tra cosa (buca) e danno.',
        '3. Superamento dell\'eccezione del Comune: la mera colpa lieve o la conoscenza dei luoghi non interrompe automaticamente il nesso causale, potendo al massimo rilevare ex art. 1227, co. 1, c.c.',
        '4. Quantificazione del danno: danno biologico (Tabelle di Milano), danno morale/dinamico-relazionale, spese mediche documentate + istanza istruttoria (CTU medico-legale e prova testimoniale).'
      ]
    },
    {
      id: 'civ_2',
      materia: 'Civile',
      anno: 'Sessione 2022 (Orale / Parere)',
      titolo: 'Opposizione a Decreto Ingiuntivo e mediazione obbligatoria',
      traccia: 'La società Beta S.r.l. notifica a Caio un decreto ingiuntivo per € 18.000 basato su fatture per lavori di ristrutturazione mai ultimati e affetti da gravi vizi. Caio si rivolge al proprio legale il 30° giorno dalla notifica. Il candidato illustri la strategia difensiva, i termini perentori e gli oneri preliminari.',
      norme: 'Art. 645 c.p.c., Art. 1667 c.c. (vizi appalto), D.Lgs. 28/2010 (mediazione obbligatoria post Cartabia).',
      giurisprudenza: 'Cass. Civ., Sez. Un., n. 19596/2020 (recepita dalla Cartabia nell\'art. 5-bis D.Lgs. 28/2010): l\'onere di attivare la mediazione nel giudizio di opposizione grava sulla parte opposta (creditore).',
      scaletta: [
        '1. Termine perentorio: 40 giorni dalla notifica (art. 641 c.p.c.) — restano solo 10 giorni per notificare l\'atto di citazione in opposizione ex art. 645 c.p.c.',
        '2. Difesa nel merito: le fatture valgono solo per la fase monitoria, non fanno piena prova nel giudizio di opposizione; eccezione di inadempimento (art. 1460 c.c.) e domanda riconvenzionale per vizi/eliminazione difetti.',
        '3. Mediazione: dopo la decisione sulla provvisoria esecutorietà (artt. 648-649 c.p.c.), spetta a Beta S.r.l. attivare la mediazione, pena la revoca del decreto ingiuntivo.'
      ]
    },
    {
      id: 'pen_1',
      materia: 'Penale',
      anno: 'Sessione 2023 (Atto)',
      titolo: 'Furto in abitazione (Art. 624-bis c.p.) vs Furto semplice e attenuante del danno lieve',
      traccia: 'Mevio si introduce nel garage condominiale non direttamente comunicante con l\'appartamento di Sempronio, forzando la saracinesca, e sottrae una bicicletta del valore di € 150. Il Tribunale lo condanna per furto in abitazione (art. 624-bis c.p.) negando l\'attenuante di cui all\'art. 62 n. 4 c.p. Assunte le vesti del difensore di Mevio, rediga il candidato l\'atto di appello.',
      norme: 'Artt. 624, 624-bis, 62 n. 4, 62-bis c.p.; Artt. 581, 593 c.p.p.',
      giurisprudenza: 'Cass. Pen., Sez. Un., n. 31345/2017: la nozione di "privata dimora" richiede l\'esplicazione di atti della vita privata in modo riservato; un garage condominiale comune o non pertinenziale in senso stretto può escludere il 624-bis.',
      scaletta: [
        '1. Intestazione (Ecc.ma Corte di appello) e premessa: difensore di fiducia come da nomina in calce, imputato, procedimento (R.G. n.r./R.G. dib.), sentenza impugnata, reato e pena; l’appello concerne tutti i capi e i punti, con motivi specifici ex art. 581, co. 1-bis, c.p.p. e domicilio ex co. 1-ter.',
        '2. Primo motivo (principale): riqualificazione del fatto in furto semplice (art. 624 c.p.) o furto aggravato, per assenza del requisito della "privata dimora" secondo i criteri delle Sezioni Unite.',
        '3. Secondo motivo (subordinato): riconoscimento dell\'attenuante del danno patrimoniale di speciale tenuità (art. 62 n. 4 c.p.) dato il modesto valore del bene (€ 150) e concessione delle attenuanti generiche (art. 62-bis c.p.).',
        '4. Conclusioni in cascata: in via principale riqualificazione e rideterminazione della pena; in subordine attenuanti generiche prevalenti, pena nel minimo e benefici di legge. Chiusura con ossequio, luogo/data e firma; nomina di difensore di fiducia in calce con elezione di domicilio e autentica.'
      ]
    },
    {
      id: 'pen_2',
      materia: 'Penale',
      anno: 'Sessione 2021 (Orale / Parere)',
      titolo: 'Opposizione alla richiesta di archiviazione per particolare tenuità (Art. 131-bis c.p.)',
      traccia: 'Tizia sporge querela per diffamazione (art. 595 c.p.) contro un ex collega che l\'ha insultata in una chat di lavoro con 15 persone. Il PM chiede l\'archiviazione per particolare tenuità del fatto ex art. 131-bis c.p. Tizia riceve l\'avviso e vuole opporsi. Il candidato illustri i termini e i contenuti dell\'atto.',
      norme: 'Art. 131-bis c.p., Art. 411 co. 1-bis c.p.p., Art. 595 c.p.',
      giurisprudenza: 'La persona offesa ha un termine di 10 giorni (art. 411 co. 1-bis c.p.p.) per prendere visione degli atti e presentare opposizione indicando, a pena di inammissibilità, le ragioni del dissenso.',
      scaletta: [
        '1. Termine breve: attenzione! Per l\'archiviazione ex art. 131-bis c.p. il termine è di 10 giorni (non 20 come nell\'art. 408 c.p.p.).',
        '2. Contenuto dell\'opposizione: a differenza dell\'art. 410 c.p.p., non serve indicare indagini suppletive, ma occorre motivare specificamente perché l\'offesa non è tenue (es. contesto lavorativo, numero di destinatari, reiterazione).',
        '3. Effetti: il GIP fissa udienza in camera di consiglio (art. 127 c.p.p.) per decidere nel contraddittorio.'
      ]
    },
    {
      id: 'amm_1',
      materia: 'Amministrativo',
      anno: 'Sessione 2023 (Atto)',
      titolo: 'Ordine di demolizione e difetto di motivazione sul legittimo affidamento',
      traccia: 'Il Comune di Gamma notifica a Filano un\'ordinanza di demolizione per una veranda chiusa realizzata 18 anni prima dal precedente proprietario, senza mai aver avviato controlli prima d\'ora. Filano chiede tutela immediata per evitare la demolizione. Rediga il candidato lo schema del ricorso al TAR con istanza cautelare.',
      norme: 'Art. 31 D.P.R. 380/2001 (T.U. Edilizia), Art. 3 L. 241/1990, Artt. 29, 40, 55 c.p.a.',
      giurisprudenza: 'Cons. Stato, Ad. Plen., n. 9/2017: l\'ordine di demolizione è atto vincolato e non richiede motivazione rafforzata sul mero decorso del tempo, salvo provare vizi propri (es. mancata verifica della sanabilità o errore sui presupposti di fatto/stato legittimo).',
      scaletta: [
        '1. Termine e rito: Ricorso al TAR competente entro 60 giorni dalla notifica (art. 29 c.p.a.), con istanza cautelare di sospensione ex art. 55 c.p.a.',
        '2. Motivi di diritto: difetto di istruttoria sulla consistenza dell\'opera (es. eventuale riconducibilità a edilizia libera / VEPA o tolleranze costruttive) e mancata valutazione di una pendente istanza di accertamento di conformità (art. 36 T.U. Edilizia).',
        '3. Istanza cautelare: dimostrare il fumus boni iuris e il periculum in mora (danno grave e irreparabile derivante dalla demolizione materiale del bene prima della sentenza di merito).'
      ]
    }
  ];

  // --- DATI KIT MAIL DA STUDIO ---
  const MAIL_TEMPLATES = [
    {
      id: 'mail_udienza',
      cat: 'Cliente',
      titolo: 'Aggiornamento post-udienza al cliente',
      oggetto: 'Aggiornamento udienza del [DATA] — Pratica [OGGETTO/PARTI]',
      testo: `Gentile [NOME CLIENTE],

con la presente La aggiorno in merito all'udienza tenutasi in data odierna avanti al [Tribunale / Giudice di Pace] di [CITTÀ] (R.G. [NUMERO]).

Nel corso dell'udienza il Giudice ha [es. ammesso i mezzi istruttori / concesso i termini per il deposito di memorie / trattenuto la causa in decisione] e ha rinviato la causa all'udienza del [DATA RINVIO] alle ore [ORA] per [INCOMBENTE].

Sarà mia cura aggiornarLa tempestivamente in caso di ulteriori sviluppi o deposito di provvedimenti.

Restando a disposizione per ogni chiarimento, porgo cordiali saluti.

[FIRMA]`
    },
    {
      id: 'mail_docs',
      cat: 'Cliente',
      titolo: 'Richiesta documenti per redazione atto',
      oggetto: 'Richiesta documentazione — Pratica [OGGETTO]',
      testo: `Gentile [NOME CLIENTE],

al fine di poter predisporre tempestivamente [l'atto di citazione / il ricorso / la diffida] e rispettare le scadenze di legge, Le chiedo cortesemente di trasmettermi in formato PDF (o foto ben leggibili) la seguente documentazione entro il [DATA]:

1. Copia del documento d'identità e del codice fiscale in corso di validità;
2. [Contratto / Fatture / Scambi email o WhatsApp rilevanti];
3. [Eventuale altro documento specifico].

Appena ricevuta la documentazione, provvederò a redigere la bozza dell'atto e a sottoporGliela per la condivisione.

Cordiali saluti,

[FIRMA]`
    },
    {
      id: 'mail_collega',
      cat: 'Collega',
      titolo: 'Mail cortese al collega di controparte (rinvio / scambio)',
      oggetto: 'R.G. [NUMERO] — [PARTI] / Richiesta cortese',
      testo: `Gentile Collega,

con riferimento al procedimento in oggetto pendente avanti al [Tribunale] di [CITTÀ] (udienza fissata per il [DATA]), Ti scrivo per chiederti cortesemente la disponibilità a [es. un breve rinvio congiunto per consentire alle parti di definire un accordo bonario / uno scambio di cortesia degli atti prima dell'udienza].

Resto in attesa di un Tuo cortese riscontro e disponibile per un breve confronto telefonico al numero [TELEFONO].

Un cordiale saluto,

[FIRMA]`
    },
    {
      id: 'mail_diffida',
      cat: 'Stragiudiziale',
      titolo: 'Breve messa in mora / Sollecito di pagamento',
      oggetto: 'Sollecito di pagamento e formale messa in mora — [FATTURA/CONTRATTO]',
      testo: `Spett.le [DESTINATARIO],

scrivo in nome e per conto del mio assistito, Sig. [NOME CLIENTE], per sollecitare il pagamento della somma complessiva di € [IMPORTO], dovuta in forza di [indicare fattura/contratto] scaduta in data [DATA] e tuttora insoluta.

Con la presente, da valere a tutti gli effetti di legge anche quale atto formale di costituzione in mora e interruzione della prescrizione ex art. 1219 e 2943 c.c., La invito e diffido a provvedere al saldo entro e non oltre 10 (dieci) giorni dal ricevimento della presente, mediante bonifico su IBAN [IBAN].

In difetto di riscontro nel termine indicato, mio malgrado, darò corso senza ulteriore avviso alle azioni giudiziarie a tutela del credito, con aggravio di spese e interessi a Suo carico.

Distinti saluti,

Avv. [NOME DOMINUS]`
    }
  ];

  // --- DATI FLASHCARD "IN CORRIDOIO" ---
  const FLASHCARDS = [
    { cat: 'Deontologia', q: 'Cosa prevede il dovere di colleganza prima di agire contro un collega?', a: 'Art. 38 CDF: l\'avvocato deve dare tempestiva comunicazione scritta al collega dell\'intenzione di promuovere un giudizio nei suoi confronti, salvo che ciò pregiudichi il diritto da tutelare.' },
    { cat: 'Deontologia', q: 'Puoi produrre in giudizio la corrispondenza riservata tra colleghi?', a: 'Art. 48 CDF: NO. È vietato produrre o riferire in giudizio corrispondenza qualificata come "riservata" o contenente proposte transattive scambiate tra avvocati.' },
    { cat: 'Deontologia', q: 'Qual è il limite al patto di quota lite?', a: 'Art. 25 CDF (e art. 13 L. 247/2012): sono vietati i patti con cui l\'avvocato percepisce come compenso, in tutto o in parte, una quota del bene oggetto della prestazione o della ragione litigiosa.' },
    { cat: 'Deontologia', q: 'Quanti anni dura il patrocinio sostitutivo del praticante abilitato?', a: 'Art. 41 co. 12 L. 247/2012: può essere esercitato dopo 6 mesi di pratica per un massimo di 5 anni, in sostituzione del dominus e sotto la sua responsabilità.' },
    { cat: 'Termini', q: 'Termine a comparire nella citazione civile (post Cartabia)?', a: 'Art. 163-bis c.p.c.: almeno 120 giorni liberi tra la notifica e l\'udienza (150 giorni se il luogo di notifica è all\'estero).' },
    { cat: 'Termini', q: 'Entro quanto si costituisce il convenuto nel rito ordinario Cartabia?', a: 'Art. 166 c.p.c.: almeno 70 giorni prima dell\'udienza indicata in citazione, a pena di decadenza da eccezioni non rilevabili d\'ufficio e domande riconvenzionali.' },
    { cat: 'Termini', q: 'Termine per le 3 memorie integrative ex art. 171-ter c.p.c.?', a: '40 giorni prima dell\'udienza (1ª memoria), 20 giorni prima (2ª memoria, anche mezzi di prova), 10 giorni prima (3ª memoria, prova contraria).' },
    { cat: 'Termini', q: 'Termine per proporre opposizione a Decreto Ingiuntivo?', a: 'Art. 641 c.p.c.: 40 giorni perentori dalla notifica del decreto (50 giorni se residente in altro Stato UE, 60 fuori UE).' },
    { cat: 'Competenze', q: 'Qual è la competenza per valore del Giudice di Pace (post Cartabia)?', a: 'Art. 7 c.p.c.: cause relative a beni mobili fino a € 10.000; cause di risarcimento danni da circolazione di veicoli e natanti fino a € 25.000.' },
    { cat: 'Competenze', q: 'Chi è competente per le opposizioni all\'esecuzione (art. 615 c.p.c.)?', a: 'Prima dell\'inizio dell\'esecuzione (opposizione a precetto): giudice competente per materia/valore/territorio. Dopo l\'inizio: Giudice dell\'Esecuzione (Tribunale).' }
  ];

  // Timer stato Palestra
  let timerInterval = null;
  let timerSecondsLeft = 0;

  function bootFeatures() {
    initPraticaCounter();
    initPalestraEsame();
    initKitMail();
    initFlashcards();
  }

  /* ========================================================================
     1. CONTATORE PRATICA FORENSE (in Dashboard)
     ======================================================================== */
  function initPraticaCounter() {
    const dash = document.querySelector('#tab-dashboard > .hub-section-body');
    if (!dash || document.getElementById('pf-pratica-counter-card')) return;

    const card = document.createElement('div');
    card.id = 'pf-pratica-counter-card';
    card.className = 'bg-white dark:bg-[#111827] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 space-y-5';
    card.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 mb-1">AVANZAMENTO TIROCINIO</span>
          <h2 class="font-serif text-xl font-bold text-slate-900 dark:text-white">Contatore Pratica Forense (18 Mesi &amp; 20 Udienze)</h2>
        </div>
        <div class="flex items-center gap-2 text-xs">
          <label for="pf-start-date" class="font-medium text-slate-500 dark:text-slate-400">Iscrizione Registro:</label>
          <input type="date" id="pf-start-date" class="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs" />
        </div>
      </div>

      <div id="pf-countdown-boxes" class="grid grid-cols-1 sm:grid-cols-2 gap-3"></div>
      <div id="pf-semesters-bars" class="grid grid-cols-1 md:grid-cols-3 gap-4"></div>
    `;

    const disclosure = document.createElement('details');
    disclosure.className = 'text-sm text-slate-600 dark:text-slate-300';
    const summary = document.createElement('summary');
    summary.className = 'cursor-pointer py-2';
    summary.textContent = 'Avanzamento della pratica';
    disclosure.append(summary, card);
    dash.append(disclosure);

    const dateInput = document.getElementById('pf-start-date');
    dateInput.value = appState.practiceStart;
    dateInput.addEventListener('change', () => {
      if (!personalStorageKey) return;
      appState.practiceStart = dateInput.value;
      saveState();
      updatePraticaCounterUI();
    });
    document.addEventListener('pf-personal-state', () => {
      dateInput.value = appState.practiceStart;
      updatePraticaCounterUI();
    });

    // Aggancia renderUdienze così le barre si aggiornano appena arrivano i dati da Supabase
    if (typeof window.renderUdienze === 'function' && !window.renderUdienze._pfWrapped) {
      const origRender = window.renderUdienze;
      window.renderUdienze = function () {
        const res = origRender.apply(this, arguments);
        updatePraticaCounterUI();
        return res;
      };
      window.renderUdienze._pfWrapped = true;
    }

    updatePraticaCounterUI();
  }

  function updatePraticaCounterUI() {
    const boxes = document.getElementById('pf-countdown-boxes');
    const bars = document.getElementById('pf-semesters-bars');
    if (!boxes || !bars) return;

    // Countdown 6 mesi (Patrocinio) e 18 mesi (Compiuta Pratica)
    const startStr = appState.practiceStart;
    if (!startStr) {
      boxes.innerHTML = `
        <div class="sm:col-span-2 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-dashed border-slate-300 dark:border-slate-700 p-3.5 text-xs text-slate-500 dark:text-slate-400">
          Inserisci in alto a destra la tua <strong>data di iscrizione al Registro Praticanti</strong> per vedere il countdown al Patrocinio Sostitutivo (6 mesi) e alla Compiuta Pratica (18 mesi).
        </div>`;
    } else {
      const start = new Date(startStr + 'T00:00:00');
      const now = new Date();
      const patDate = new Date(start); patDate.setMonth(patDate.getMonth() + 6);
      const endDate = new Date(start); endDate.setMonth(endDate.getMonth() + 18);

      const daysPat = Math.ceil((patDate - now) / 86400000);
      const daysEnd = Math.ceil((endDate - now) / 86400000);

      boxes.innerHTML = `
        <div class="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4 flex items-center justify-between">
          <div>
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">Patrocinio Sostitutivo (6 mesi)</div>
            <div class="text-xs text-slate-400 mt-0.5">Data: ${patDate.toLocaleDateString('it-IT')}</div>
          </div>
          <div class="text-right">
            <span class="text-lg font-bold ${daysPat <= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}">
              ${daysPat <= 0 ? 'Raggiunto!' : `-${daysPat} gg`}
            </span>
          </div>
        </div>
        <div class="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4 flex items-center justify-between">
          <div>
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">Compiuta Pratica (18 mesi)</div>
            <div class="text-xs text-slate-400 mt-0.5">Data: ${endDate.toLocaleDateString('it-IT')}</div>
          </div>
          <div class="text-right">
            <span class="text-lg font-bold ${daysEnd <= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}">
              ${daysEnd <= 0 ? 'Completata!' : `-${daysEnd} gg`}
            </span>
          </div>
        </div>`;
    }

    // Barre udienze per i 3 semestri (obiettivo 20 a semestre)
    const udienze = (typeof appState !== 'undefined' && Array.isArray(appState.udienze)) ? appState.udienze : [];
    bars.innerHTML = [1, 2, 3].map(sem => {
      const count = udienze.filter(u => Number(u.semestre) === sem).length;
      const pct = Math.min(100, Math.round((count / 20) * 100));
      const done = count >= 20;
      return `
        <div class="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold text-slate-800 dark:text-slate-200">${sem}° Semestre</span>
            <span class="font-mono font-bold ${done ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}">${count} / 20</span>
          </div>
          <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500 ${done ? 'bg-emerald-500' : 'bg-amber-500'}" style="width: ${pct}%"></div>
          </div>
        </div>`;
    }).join('');
  }

  /* ========================================================================
     2. PALESTRA ESAME DI STATO (Nuova Scheda)
     ======================================================================== */
  function initPalestraEsame() {
    const nav = document.querySelector('nav[aria-label="Navigazione principale"]');
    const main = document.querySelector('main');
    if (!nav || !main || document.getElementById('tab-palestra')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.tab = 'palestra';
    btn.onclick = () => window.switchTab('palestra');
    btn.className = 'nav-pill shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition';
    btn.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/>
      </svg>
      Palestra Esame`;
    (document.getElementById('hub-nav-esame') || nav).appendChild(btn);

    const sec = document.createElement('section');
    sec.id = 'tab-palestra';
    sec.className = 'tab-panel hidden animate-fade hub-section';
    sec.setAttribute('aria-labelledby', 'palestra-title');
    sec.innerHTML = `
      <header class="hub-section-header"><h2 id="palestra-title">Palestra Esame</h2></header>
      <div class="hub-section-body">
      <div class="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 space-y-5">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 class="font-serif text-2xl font-bold text-slate-900 dark:text-white">Tracce &amp; Simulazione</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Esercitati con il timer reale (7 ore scritto / 30 min orale) e verifica poi la scaletta di soluzione.</p>
          </div>
          <!-- Timer Simulazione -->
          <div class="flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <span id="pf-timer-display" class="font-mono text-lg font-bold text-slate-900 dark:text-amber-400 px-2">00:00:00</span>
            <button type="button" onclick="pfStartTimer(30)" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 hover:opacity-90 transition">Orale 30m</button>
            <button type="button" onclick="pfStartTimer(420)" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-slate-700 text-white hover:opacity-90 transition">Scritto 7h</button>
            <button type="button" onclick="pfStopTimer()" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition">Stop</button>
          </div>
        </div>

        <div id="pf-palestra-filters" class="flex flex-wrap gap-2"></div>
        <details id="archivio-esame" class="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <summary class="cursor-pointer font-serif text-xl font-bold">Archivio delle tracce d’esame</summary>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">Raccolte di Il Praticante Medioevale. I commenti riportati sono contributi dei candidati.</p>
          <form id="archivio-filtri" role="search" class="mt-4 flex flex-wrap items-end gap-3 text-sm">
            <label class="grid gap-1">Materia
              <select name="materia" class="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2">
                <option value="">Tutte</option><option>Civile</option><option>Penale</option><option>Amministrativo</option>
              </select>
            </label>
            <label class="grid gap-1">Raccolta
              <select name="raccolta" class="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2">
                <option value="">Tutte</option><option value="storico">23 anni di Atti</option>
                <option>2025</option><option>2024</option><option>2023</option><option>2022</option>
              </select>
            </label>
            <label class="grid gap-1">Sessione
              <select name="anno" class="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2"><option value="">Tutte</option></select>
            </label>
            <label class="grid min-w-0 flex-1 gap-1">Parole nella traccia
              <input type="search" name="cerca" class="min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2" />
            </label>
            <button type="submit" class="rounded-lg bg-indigo-950 px-3 py-2 font-semibold text-white">Cerca</button>
          </form>
          <p id="archivio-stato" role="status" class="my-3 text-sm"></p>
          <div id="archivio-risultati" class="space-y-2"></div>
          <button type="button" id="archivio-altre" hidden class="mt-3 rounded-lg border border-slate-300 px-3 py-2 text-sm">Mostra altre tracce</button>
        </details>

        <div id="pf-palestra-list" class="space-y-4"></div>
      </div>
      </div>`;
    main.appendChild(sec);
    document.dispatchEvent(new Event('pf-palestra-ready'));

    renderPalestra('Tutti');
  }

  function renderPalestra(activeMat) {
    const fEl = document.getElementById('pf-palestra-filters');
    const lEl = document.getElementById('pf-palestra-list');
    if (!fEl || !lEl) return;

    fEl.innerHTML = ['Tutti', 'Civile', 'Penale', 'Amministrativo'].map(m => `
      <button type="button" onclick="pfFilterPalestra('${m}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
        activeMat === m
          ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 border-slate-900 dark:border-amber-500'
          : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-500'
      }">${m}</button>`).join('');

    const items = activeMat === 'Tutti' ? EXAM_TRACCE : EXAM_TRACCE.filter(t => t.materia === activeMat);
    lEl.innerHTML = items.map(t => {
      const matCls = t.materia === 'Penale'
        ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300'
        : (t.materia === 'Amministrativo' ? 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300');
      return `
        <div class="rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${matCls}">${t.materia}</span>
              <span class="text-xs font-mono text-slate-500 dark:text-slate-400">${t.anno}</span>
            </div>
          </div>
          <h3 class="font-serif text-lg font-bold text-slate-900 dark:text-white">${t.titolo}</h3>
          <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200/70 dark:border-slate-800">${t.traccia}</p>
          <details class="rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30 p-4">
            <summary class="text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-300 cursor-pointer select-none">
              Mostra norme chiave, giurisprudenza e scaletta di soluzione
            </summary>
            <div class="mt-3 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              <p><strong>Norme decisive:</strong> ${t.norme}</p>
              <p><strong>Giurisprudenza chiave:</strong> ${t.giurisprudenza}</p>
              <div class="space-y-1.5 pt-1">
                <strong>Scaletta operativa:</strong>
                ${t.scaletta.map(s => `<p class="pl-3 border-l-2 border-emerald-500">${s}</p>`).join('')}
              </div>
            </div>
          </details>
        </div>`;
    }).join('');
  }

  window.pfFilterPalestra = renderPalestra;

  window.pfStartTimer = function (minutes) {
    if (timerInterval) clearInterval(timerInterval);
    timerSecondsLeft = minutes * 60;
    const renderClock = () => {
      const el = document.getElementById('pf-timer-display');
      if (!el) return;
      const h = String(Math.floor(timerSecondsLeft / 3600)).padStart(2, '0');
      const m = String(Math.floor((timerSecondsLeft % 3600) / 60)).padStart(2, '0');
      const s = String(timerSecondsLeft % 60).padStart(2, '0');
      el.textContent = `${h}:${m}:${s}`;
    };
    renderClock();
    timerInterval = setInterval(() => {
      if (timerSecondsLeft > 0) {
        timerSecondsLeft--;
        renderClock();
      } else {
        clearInterval(timerInterval);
        if (typeof showToast === 'function') showToast('Tempo scaduto! Controlla la scaletta.');
      }
    }, 1000);
    if (typeof showToast === 'function') showToast(`Timer avviato: ${minutes} minuti.`);
  };

  window.pfStopTimer = function () {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    const el = document.getElementById('pf-timer-display');
    if (el) el.textContent = '00:00:00';
  };

  /* ========================================================================
     3. KIT MAIL DA STUDIO (4ª sotto-scheda in Atti & Pareri)
     ======================================================================== */
  function initKitMail() {
    const btnProcura = document.getElementById('subtab-btn-procura');
    const panelProcura = document.getElementById('atti-sub-procura');
    if (!btnProcura || !panelProcura || document.getElementById('subtab-btn-mail')) return;

    const btnMail = document.createElement('button');
    btnMail.type = 'button';
    btnMail.id = 'subtab-btn-mail';
    btnMail.textContent = 'Kit Mail da Studio';
    btnMail.className = 'px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
    btnMail.onclick = () => window.switchAttiSubtab('mail');
    btnProcura.insertAdjacentElement('afterend', btnMail);

    const panelMail = document.createElement('div');
    panelMail.id = 'atti-sub-mail';
    panelMail.className = 'hidden bg-white dark:bg-[#111827] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 space-y-5';
    panelMail.innerHTML = `
      <div>
        <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 mb-1">COMUNICAZIONI QUOTIDIANE</span>
        <h2 class="font-serif text-2xl font-bold text-slate-900 dark:text-white">Kit Mail da Studio (Copia in 1 clic)</h2>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Modelli pronti per clienti, colleghi e diffide veloci.</p>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${MAIL_TEMPLATES.map(m => `
          <div class="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-between space-y-3">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <strong class="text-sm text-slate-900 dark:text-white">${m.titolo}</strong>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">${m.cat}</span>
              </div>
              <div class="text-xs font-mono text-slate-500 dark:text-slate-400">Oggetto: ${m.oggetto}</div>
              <pre class="whitespace-pre-wrap font-sans text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-200/70 dark:border-slate-800 max-h-48 overflow-y-auto">${m.testo}</pre>
            </div>
            <button type="button" onclick="pfCopyMail('${m.id}')" class="w-full py-2 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 hover:opacity-90 transition">
              Copia Oggetto e Testo
            </button>
          </div>`).join('')}
      </div>`;
    panelProcura.insertAdjacentElement('afterend', panelMail);

    // Estende switchAttiSubtab per gestire anche 'mail'
    window.switchAttiSubtab = function (view) {
      const map = {
        templates: { btn: 'subtab-btn-templates', panel: 'atti-sub-templates' },
        pec: { btn: 'subtab-btn-pec', panel: 'atti-sub-pec' },
        procura: { btn: 'subtab-btn-procura', panel: 'atti-sub-procura' },
        mail: { btn: 'subtab-btn-mail', panel: 'atti-sub-mail' },
        elaborati: { btn: 'subtab-btn-elaborati', panel: 'atti-sub-elaborati' }
      };
      Object.keys(map).forEach(k => {
        const b = document.getElementById(map[k].btn);
        const p = document.getElementById(map[k].panel);
        if (!b || !p) return;
        if (k === view) {
          b.className = 'px-4 py-2 rounded-lg text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm transition';
          p.classList.remove('hidden');
        } else {
          b.className = 'px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
          p.classList.add('hidden');
        }
      });
    };
  }

  window.pfCopyMail = function (id) {
    const m = MAIL_TEMPLATES.find(x => x.id === id);
    if (!m) return;
    navigator.clipboard.writeText(`Oggetto: ${m.oggetto}\n\n${m.testo}`).then(() => {
      if (typeof showToast === 'function') showToast('Mail copiata negli appunti!');
    });
  };

  /* ========================================================================
     4. FLASHCARD "IN CORRIDOIO" (in Udienze & Prontuario)
     ======================================================================== */
  function initFlashcards() {
    const tabUdienze = document.querySelector('#tab-udienze > .hub-section-body');
    if (!tabUdienze || document.getElementById('pf-flashcards-card')) return;

    const card = document.createElement('div');
    card.id = 'pf-flashcards-card';
    card.className = 'bg-white dark:bg-[#111827] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 space-y-5';
    card.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300 mb-1">RIPASSO RAPIDO</span>
          <h2 class="font-serif text-2xl font-bold text-slate-900 dark:text-white">Flashcard "In Corridoio"</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Tocca una carta per girarla e verificare articolo e risposta.</p>
        </div>
        <div id="pf-fc-filters" class="flex flex-wrap gap-2"></div>
      </div>
      <div id="pf-fc-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>`;
    tabUdienze.appendChild(card);

    renderFlashcards('Tutti');
  }

  function renderFlashcards(activeCat) {
    const fEl = document.getElementById('pf-fc-filters');
    const gEl = document.getElementById('pf-fc-grid');
    if (!fEl || !gEl) return;

    fEl.innerHTML = ['Tutti', 'Deontologia', 'Termini', 'Competenze'].map(c => `
      <button type="button" onclick="pfFilterFlashcards('${c}')" class="px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
        activeCat === c
          ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 border-slate-900 dark:border-amber-500'
          : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-500'
      }">${c}</button>`).join('');

    const list = activeCat === 'Tutti' ? FLASHCARDS : FLASHCARDS.filter(f => f.cat === activeCat);
    gEl.innerHTML = list.map((f, idx) => `
      <div onclick="pfFlipCard(this)" class="cursor-pointer select-none rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 hover:border-amber-400 p-4 min-h-[150px] flex flex-col justify-between transition">
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">${f.cat}</span>
          <span class="fc-hint text-[11px] font-medium text-slate-400">Tocca per risposta ↻</span>
        </div>
        <p class="fc-front text-sm font-semibold text-slate-900 dark:text-white leading-snug">${f.q}</p>
        <p class="fc-back hidden text-xs sm:text-sm text-emerald-900 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-500/10 p-3 rounded-lg leading-relaxed">${f.a}</p>
      </div>`).join('');
  }

  window.pfFilterFlashcards = renderFlashcards;

  window.pfFlipCard = function (cardEl) {
    const front = cardEl.querySelector('.fc-front');
    const back = cardEl.querySelector('.fc-back');
    const hint = cardEl.querySelector('.fc-hint');
    const showingBack = !back.classList.contains('hidden');
    front.classList.toggle('hidden', !showingBack);
    back.classList.toggle('hidden', showingBack);
    hint.textContent = showingBack ? 'Tocca per risposta ↻' : 'Tocca per domanda ↻';
  };

  // Avvia leggermente dopo upgrade.js così trova già tutte le schede pronte
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootFeatures, 120));
  } else {
    setTimeout(bootFeatures, 120);
  }
})();
