(() => {
  const subjects = [
    {
      name: 'Privato', color: '#91492e',
      acts: [
        { name: 'Comparsa ordinaria', color: '#205782', role: 'Difesa', by: 'Convenuto', position: 'Convenuto formale e sostanziale', goal: 'Resistere alla domanda dell’attore', time: 'Almeno 70 giorni prima dell’udienza nel rito ordinario', check: 'Eccezioni riservate, riconvenzionale e chiamata del terzo',
          outline: ['Giudice, parti e dati del procedimento', 'Presa di posizione sui fatti allegati dall’attore', 'Difese, eccezioni ed eventuali domande riconvenzionali', 'Richieste istruttorie e conclusioni'], law: 'Artt. 166 e 167 c.p.c.', case: 'Ha ricevuto una citazione e vuole difendersi nel rito ordinario.', reason: 'Il giudizio è già instaurato. Leggi la citazione, controlla l’udienza e formula subito le difese soggette a decadenza.' },
        { name: 'Comparsa dell’opposto', color: '#68419a', role: 'Opposizione', by: 'Creditore opposto', position: 'Convenuto formale e attore sostanziale', goal: 'Difendere il credito nel giudizio di opposizione', time: 'Almeno 70 giorni prima dell’udienza nel rito ordinario', check: 'Prova dei fatti costitutivi e, se dovuta, mediazione a carico del creditore',
          outline: ['Giudice, parti e riferimenti del decreto', 'Fatti costitutivi del credito e relative prove', 'Risposta ai motivi di opposizione', 'Richieste istruttorie e conclusioni'], law: 'Artt. 166, 167 e 645 c.p.c. · art. 5-bis d.lgs. 28/2010', case: 'È il creditore e ha ricevuto l’opposizione al decreto ingiuntivo nel rito ordinario.', reason: 'Il creditore si costituisce come convenuto formale, mantenendo l’onere di provare i fatti costitutivi del credito.' },
        { name: 'Atto di citazione', color: '#91492e', role: 'Iniziativa', by: 'Attore', position: 'Attore formale e sostanziale', goal: 'Introdurre una domanda nel rito ordinario', time: 'Verifica i termini a comparire e l’eventuale decadenza sostanziale', check: 'Vocatio in ius, avvertimenti e condizioni di procedibilità',
          outline: ['Giudice, parti e oggetto della domanda', 'Fatti e ragioni di diritto', 'Mezzi di prova e conclusioni', 'Chiamata a comparire con gli avvertimenti prescritti'], law: 'Artt. 163 e 163-bis c.p.c.', case: 'Deve introdurre una domanda per cui la legge prevede la citazione.', reason: 'L’atto formula la domanda e chiama il convenuto a comparire. Verifica gli avvertimenti e i termini prima della notifica.' },
        { name: 'Opposizione a decreto ingiuntivo', color: '#873d67', role: 'Opposizione', by: 'Debitore ingiunto', position: 'Attore formale e convenuto sostanziale', goal: 'Contestare il decreto e il credito azionato', time: 'Controlla il termine indicato nel decreto, di regola 40 giorni dalla notifica', check: 'Verifica il rito, le difese da proporre subito e l’eventuale sospensione',
          outline: ['Ufficio giudiziario, parti e decreto opposto', 'Fatti e motivi di contestazione del credito', 'Prove ed eventuale istanza di sospensione', 'Conclusioni e adempimenti previsti dal rito'], law: 'Artt. 641, 645 e 649 c.p.c.', case: 'Ha ricevuto un decreto ingiuntivo e vuole contestare il credito.', reason: 'Controlla il termine nel decreto e la forma richiesta dal rito. Valuta subito se chiedere la sospensione dell’esecuzione provvisoria.' }
      ],
      notes: [['Contestazione specifica', 'Indica quali fatti contesti e per quale ragione. Una negazione generica può lasciare incontestati fatti decisivi.'], ['Domanda riconvenzionale', 'Una richiesta autonoma a favore del cliente può richiedere una riconvenzionale. Verifica le preclusioni già nella prima difesa.'], ['Mediazione in opposizione', 'Quando la mediazione è condizione di procedibilità, l’onere di avviarla grava sul creditore che ha proposto il ricorso monitorio.']]
    },
    {
      name: 'Penale', color: '#245b85',
      acts: [
        { name: 'Appello', color: '#9b4838', role: 'Impugnazione', by: 'Parte legittimata', position: 'Appellante', goal: 'Chiedere la riforma sui punti impugnati', time: 'Verifica decorrenza e termine ex art. 585 c.p.p.', check: 'Specificità dei motivi rispetto alla sentenza',
          outline: ['Sentenza impugnata e parte impugnante', 'Capi e punti contestati', 'Motivi specifici collegati alla decisione', 'Richieste al giudice di secondo grado'], law: 'Artt. 581, 585 e 593 c.p.p.', case: 'La condanna è appellabile e vuole contestare la ricostruzione delle prove.', reason: 'Individua il passaggio della motivazione da contestare, spiega quali elementi lo mettono in dubbio e formula una richiesta coerente.' },
        { name: 'Ricorso per cassazione', color: '#245b85', role: 'Impugnazione', by: 'Parte legittimata, con difensore abilitato ove richiesto', position: 'Ricorrente', goal: 'Dedurre uno dei vizi previsti dalla legge', time: 'Verifica decorrenza e termine ex art. 585 c.p.p.', check: 'Inquadra ogni censura nei motivi ammessi',
          outline: ['Decisione impugnata e parte ricorrente', 'Motivo riconducibile all’art. 606 c.p.p.', 'Passaggio della decisione o atto rilevante', 'Richiesta coerente con il vizio dedotto'], law: 'Artt. 581, 585, 606 e 613 c.p.p.', case: 'Vuole denunciare un errore di diritto in una decisione ricorribile per cassazione.', reason: 'Individua la norma violata e spiega come l’errore emerge dalla decisione impugnata.' }
      ],
      notes: [['Specificità dei motivi', 'Per ogni censura indica quale punto della decisione contesti, perché e quale modifica chiedi.'], ['Giudizio di legittimità', 'Inquadra la censura in uno dei motivi ammessi. Una diversa lettura delle prove, da sola, non basta.']]
    },
    {
      name: 'Amministrativo', color: '#30674d',
      acts: [
        { name: 'Ricorso al TAR', color: '#30674d', role: 'Giudizio di merito', by: 'Soggetto leso', position: 'Ricorrente', goal: 'Chiedere l’annullamento del provvedimento lesivo', time: 'Verifica termine, decorrenza ed eventuale rito speciale', check: 'Atto lesivo, motivi e destinatari della notifica',
          outline: ['TAR, parti e atto impugnato', 'Fatti e interesse a ricorrere', 'Motivi specifici di impugnazione', 'Conclusioni e documenti'], law: 'Artt. 29, 40, 41 e 45 c.p.a.', case: 'Vuole ottenere l’annullamento di un provvedimento amministrativo lesivo.', reason: 'Identifica l’atto e i motivi di illegittimità. Verifica termine e controinteressati. Per le gare controlla il rito dell’art. 120 c.p.a.' },
        { name: 'Istanza cautelare', color: '#286177', role: 'Tutela provvisoria', by: 'Ricorrente', position: 'Parte che chiede la misura', goal: 'Ottenere una misura provvisoria in pendenza del ricorso', time: 'Può essere inserita nel ricorso o proposta con atto separato notificato', check: 'Pregiudizio grave e irreparabile e ragionevole previsione di accoglimento',
          outline: ['Riferimenti al ricorso', 'Misura cautelare richiesta', 'Pregiudizio concreto durante l’attesa', 'Elementi a sostegno della fondatezza'], law: 'Art. 55 c.p.a.', case: 'Ha già proposto ricorso e rischia un pregiudizio grave e irreparabile prima della decisione.', reason: 'Specifica la misura richiesta e documenta il pregiudizio che può maturare durante l’attesa.' }
      ],
      notes: [['Termini e rito', 'Calcola separatamente il termine per notificare e quello per depositare. Per le gare verifica il rito speciale.'], ['Controinteressati', 'Individua dall’atto gli eventuali soggetti che hanno interesse alla sua conservazione e verifica a chi notificare il ricorso.']]
    }
  ];

  const views = ['Differenze tra atti', 'Gli atti', 'Scegli l’atto', 'Nodi e trappole'];
  const root = document.getElementById('tab-ripasso');
  const content = document.getElementById('ripasso-contenuto');
  let subjectIndex = 0;
  let viewIndex = 0;
  const selections = subjects.map(() => ({ pair: [0, 1], act: 0, answer: null }));

  function buttons(labels, active) {
    return labels.map((label, index) => `<button type="button" aria-pressed="${index === active}" data-index="${index}">${label}</button>`).join('');
  }

  function comparison(acts, pair) {
    const keys = { by: 'Chi lo redige', position: 'Posizione', goal: 'Obiettivo', time: 'Termine', check: 'Da verificare' };
    const selected = pair.map(index => acts[index]);
    return `
      <div class="ripasso-selects">
        ${selected.map((act, side) => `<label>${side === 0 ? 'Primo atto' : 'Secondo atto'}
          <select data-compare="${side}" style="--act:${act.color}">
            ${acts.map((option, index) => `<option value="${index}" ${index === pair[side] ? 'selected' : ''}>${option.name}</option>`).join('')}
          </select></label>`).join('')}
      </div>
      <table class="ripasso-table">
        <thead><tr><th scope="col">Voce</th>${selected.map(act => `<th scope="col" style="--act:${act.color}">${act.name}</th>`).join('')}</tr></thead>
        <tbody>${Object.entries(keys).map(([key, label]) => {
          const differs = selected[0][key] !== selected[1][key];
          return `<tr><th scope="row">${label}</th>${selected.map(act => `<td class="${differs ? 'diff' : 'same'}" style="--act:${act.color}">${act[key]}</td>`).join('')}</tr>`;
        }).join('')}</tbody>
      </table>`;
  }

  function actSheet(acts, index) {
    const act = acts[index];
    return `<div class="ripasso-buttons" role="group" aria-label="Scegli uno schema">
      ${acts.map((item, i) => `<button type="button" class="ripasso-chip" data-act="${i}" aria-pressed="${i === index}" style="--act:${item.color}">${item.name}</button>`).join('')}
      </div>
      <article class="ripasso-card" style="--act:${act.color}">
        <header class="ripasso-act-header"><p>${act.role}</p><h4>${act.name}</h4></header>
        <div class="ripasso-card-body">
          <ol>${act.outline.map(step => `<li>${step}</li>`).join('')}</ol>
          <p class="mb-3 text-sm">${act.law}</p>
          <button type="button" class="ripasso-copy" data-copy>Copia lo schema</button><span role="status"></span>
        </div>
      </article>`;
  }

  function guidedChoice(acts, answer) {
    return `<fieldset class="ripasso-case">
      <legend>In quale situazione si trova il cliente?</legend>
      ${acts.map((act, index) => `<label style="--act:${act.color}"><input type="radio" name="ripasso-caso" value="${index}" ${index === answer ? 'checked' : ''}> ${act.case}</label>`).join('')}
      </fieldset><div id="ripasso-risposta" aria-live="polite">${caseResult(acts[answer])}</div>`;
  }

  function caseResult(act) {
    if (!act) return '';
    return `<article class="ripasso-card" style="--act:${act.color}">
      <header class="ripasso-act-header"><p>Atto da valutare</p><h4>${act.name}</h4></header>
      <div class="ripasso-card-body">${act.reason}</div>
    </article>`;
  }

  function render() {
    const subject = subjects[subjectIndex];
    const { pair, act, answer } = selections[subjectIndex];
    const renderViews = [
      () => comparison(subject.acts, pair),
      () => actSheet(subject.acts, act),
      () => guidedChoice(subject.acts, answer),
      () => `<dl class="ripasso-notes" style="--act:${subject.color}">${subject.notes.map(([term, note]) => `<div><dt>${term}</dt><dd>${note}</dd></div>`).join('')}</dl>`
    ];
    document.getElementById('ripasso-materie').innerHTML = buttons(subjects.map(item => item.name), subjectIndex);
    document.getElementById('ripasso-viste').innerHTML = buttons(views, viewIndex);
    content.innerHTML = `<h3>${views[viewIndex]}</h3>${renderViews[viewIndex]()}`;
  }

  root.addEventListener('change', event => {
    const control = event.target;
    const selection = selections[subjectIndex];
    if (control.matches('[data-compare]')) {
      const side = Number(control.dataset.compare);
      const next = Number(control.value);
      if (next === selection.pair[1 - side]) selection.pair[1 - side] = selection.pair[side];
      selection.pair[side] = next;
      render();
      content.querySelector(`[data-compare="${side}"]`).focus();
    }
    if (control.name === 'ripasso-caso') {
      selection.answer = Number(control.value);
      document.getElementById('ripasso-risposta').innerHTML = caseResult(subjects[subjectIndex].acts[selection.answer]);
    }
  });

  root.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-copy')) {
      const act = subjects[subjectIndex].acts[selections[subjectIndex].act];
      const status = button.nextElementSibling;
      try {
        await navigator.clipboard.writeText([act.name, ...act.outline, act.law].join('\n'));
        status.textContent = 'Schema copiato.';
      } catch {
        status.textContent = 'Copia non disponibile. Puoi selezionare il testo dello schema.';
      }
      return;
    }
    let focusSelector;
    if (button.hasAttribute('data-act')) {
      selections[subjectIndex].act = Number(button.dataset.act);
      focusSelector = `[data-act="${button.dataset.act}"]`;
    } else {
      const group = button.parentElement.id;
      const index = Number(button.dataset.index);
      if (group === 'ripasso-materie') subjectIndex = index;
      if (group === 'ripasso-viste') viewIndex = index;
      focusSelector = `#${group} [data-index="${index}"]`;
    }
    render();
    root.querySelector(focusSelector).focus();
  });

  render();
})();
