export const codici = {
  cpc: { sigla: 'c.p.c.', fonte: 'regio.decreto:1940-10-28;1443' },
  cpp: { sigla: 'c.p.p.', fonte: 'decreto.del.presidente.della.repubblica:1988-09-22;447' }
};

export const lezioni = [
  {
    titolo: 'Riconosci il documento',
    testo: 'Leggi intestazione, mittente, destinatario e oggetto. Cerca il provvedimento o l’avviso che spiega perché il fascicolo è arrivato sulla tua scrivania.',
    domanda: 'Ti consegnano un decreto e la relativa PEC. Da cosa parti?',
    opzioni: ['Dal nome del file PDF', 'Dal provvedimento e dalla prova della notifica', 'Da un modello di atto trovato online'],
    corretta: 1,
    risposta: 'Il provvedimento ti aiuta a identificare la fase. La prova della notifica serve a ricostruire quando e come il destinatario l’ha ricevuto.'
  },
  {
    titolo: 'Identifica il ruolo e la fase',
    testo: 'Lo stesso fascicolo può richiedere attività diverse. Scrivi chi assisti, che cosa ha già fatto l’altra parte e quale decisione o adempimento risulta dagli atti.',
    domanda: 'Il cliente ha ricevuto un decreto ingiuntivo. Qual è il suo ruolo nel procedimento monitorio?',
    opzioni: ['Creditore ricorrente', 'Giudice che ha emesso il decreto', 'Debitore ingiunto'],
    corretta: 2,
    risposta: 'Nel caso descritto il cliente è il debitore ingiunto. La prospettiva del creditore che ha presentato il ricorso è diversa.'
  },
  {
    titolo: 'Collega il problema alla norma',
    testo: 'Separa la norma che consente l’atto da quella che ne disciplina forma e termine. Annota quali fatti mancano prima di trarre una conclusione.',
    domanda: 'La traccia dice soltanto che un decreto è stato ricevuto. Puoi indicare una data precisa di scadenza?',
    opzioni: ['No, devo verificare la notifica, il decreto e la disciplina applicabile', 'Sì, posso partire dalla data in cui apro il PDF', 'Sì, posso partire dalla data in cui il cliente mi telefona'],
    corretta: 0,
    risposta: 'Prima di calcolare una data servono i dati della notifica, il termine assegnato e le regole applicabili al caso.'
  },
  {
    titolo: 'Distingui il diritto dalla procedura',
    testo: 'Il diritto sostanziale ti aiuta a capire se esiste una pretesa. Il diritto processuale ti dice come farla valere davanti al giudice. Un credito può esistere anche quando i documenti disponibili sono insufficienti per usare un particolare rito.',
    domanda: 'Il cliente afferma di vantare un credito, ma non riesci a ricostruire la consegna. Come procedi?',
    opzioni: ['Compili subito un ricorso', 'Ricostruisci rapporto e prove, poi verifichi il rito', 'Cerchi prima un numero di ruolo'],
    corretta: 1,
    risposta: 'Ricostruisci la pretesa e le prove. Solo dopo puoi discutere col dominus i presupposti della via monitoria o di un altro percorso.',
    link: ['#studio/scheda/credito', 'Applica al recupero del credito']
  },
  {
    titolo: 'Separa deposito, comunicazione e notifica',
    testo: 'Il deposito introduce un atto nel fascicolo. La comunicazione informa tramite l’ufficio secondo le regole del caso. La notificazione segue una propria disciplina e richiede di verificare soggetti, modalità e prova. Conserva separatamente documenti e ricevute.',
    domanda: 'Una sentenza riporta una data di deposito. Da questa sola data puoi sempre individuare la scadenza per impugnare?',
    opzioni: ['Sì, per qualunque procedimento', 'Sì, se l’ho ricevuta in PDF', 'No, occorrono il rito, il tipo di provvedimento e gli ulteriori atti rilevanti'],
    corretta: 2,
    risposta: 'Ricostruisci separatamente deposito e notificazioni o comunicazioni, quindi individua la regola applicabile al procedimento.',
    link: ['#studio/fascicolo/condanna', 'Leggi un estratto fittizio di sentenza']
  },
  {
    titolo: 'Ricevi un incarico dal dominus',
    testo: 'Prima di iniziare annota parte assistita, incarico, documento di partenza e scadenza. Chiedi se serve una bozza, una nota di ricerca o una checklist. Riporta le informazioni mancanti insieme alla prima analisi.',
    domanda: 'Ti chiedono «prepara l’udienza». Qual è il primo risultato da consegnare?',
    opzioni: ['L’identificazione della fase, l’attività prevista e l’elenco dei documenti da leggere', 'Un modello di comparsa già compilato', 'Un elenco di precedenti su tutto il procedimento'],
    corretta: 0,
    risposta: 'Leggi il provvedimento che fissa l’udienza e il verbale precedente, individua il rito e proponi le verifiche pertinenti.',
    link: ['#studio/udienza', 'Apri la guida alla preparazione']
  }
];

export const percorsi = [
  {
    id: 'decreto-ingiuntivo',
    materia: 'Civile',
    codice: 'cpc',
    titolo: 'Decreto ingiuntivo e opposizione',
    domanda: 'Ho in mano un decreto ingiuntivo',
    descrizione: 'Segui il percorso del creditore che chiede il decreto e del debitore che valuta se contestarlo.',
    fasi: [
      {
        id: 'ricorso', titolo: 'Richiesta del decreto',
        ruolo: 'Creditore ricorrente',
        documento: { titolo: 'Indice della pratica del creditore', testo: 'La società Esempio chiede il pagamento di un compenso per una prestazione. Nel fascicolo sono presenti il contratto, le fatture e la corrispondenza. Non è stato ancora emesso alcun decreto.' },
        percorso: 'Il creditore vuole ottenere un provvedimento di ingiunzione. In questa fase si valutano i presupposti della domanda monitoria.',
        verifica: ['Che cosa si chiede e su quali documenti si fonda la domanda?', 'Quale ufficio è competente e quali requisiti deve avere il ricorso?'],
        atto: 'Ricorso per decreto ingiuntivo, se ne ricorrono i presupposti.',
        fonti: [{ art: '633', uso: 'Presupposti del procedimento monitorio' }, { art: '638', uso: 'Forma e deposito della domanda' }],
        prossime: [{ id: 'notifica', testo: 'Il giudice accoglie il ricorso e il provvedimento viene notificato' }]
      },
      {
        id: 'notifica', titolo: 'Notifica del decreto',
        guida: {
          senso: 'Qualcuno ha chiesto al giudice di ordinarti di pagare una somma o consegnare qualcosa. Con la notifica ricevi il decreto e puoi capire chi lo ha chiesto, che cosa vuole e su quali documenti si basa.',
          domanda: 'Posso dire che la somma non è dovuta?',
          udienza: 'Puoi valutare con un avvocato se presentare opposizione, cioè chiedere al giudice di esaminare le tue ragioni. Controlla subito la data della notifica, gli avvertimenti e il termine scritto nel decreto.',
          esempio: 'Ti chiedono di pagare una fattura, ma hai la ricevuta di un bonifico. La ricevuta aiuta a capire se hai pagato tutto o solo una parte. Tieni insieme il decreto, gli allegati e la prova della notifica.',
          seguito: 'Se presenti opposizione si apre un giudizio sul credito. Se lasci decorrere il termine, il decreto può diventare esecutivo. Verifica anche se è già provvisoriamente esecutivo.'
        },
        ruolo: 'Debitore ingiunto',
        documento: { titolo: 'Promemoria di ricezione', testo: 'Caia, titolare di una piccola attività fittizia, consegna allo studio copia del ricorso, del decreto e della PEC con gli allegati. Dice di avere già pagato una parte della somma e porta una ricevuta.' },
        percorso: 'Il provvedimento è stato emesso. Dal punto di vista del debitore, il primo passo è ricostruire notifica e contenuto del decreto.',
        verifica: ['Sono disponibili il decreto, il ricorso e la prova della notifica?', 'Quale termine è indicato nel decreto? È prevista la provvisoria esecuzione?', 'Quali documenti dimostrano il pagamento o un’altra ragione di contestazione?'],
        atto: 'Valuta l’opposizione se il cliente intende contestare il decreto. Verifica prima il rito, la forma della domanda e la decorrenza applicabile.',
        fonti: [{ art: '641', uso: 'Termine indicato nel decreto e avvertimento di opposizione' }, { art: '643', uso: 'Notificazione del decreto' }, { art: '645', uso: 'Giudizio di opposizione' }],
        prossime: [{ id: 'opposizione', testo: 'Il debitore vuole contestare il credito' }, { esito: 'Il debitore non intende contestare. Valuta adempimento, eventuali accordi e conseguenze del decreto prima di definire l’attività.' }]
      },
      {
        id: 'opposizione', titolo: 'Giudizio di opposizione',
        ruolo: 'Debitore opponente e creditore opposto',
        documento: { titolo: 'Appunto difensivo dell’opponente', testo: 'Caia contesta parte dell’importo e consegna una ricevuta riferita allo stesso rapporto. Nel decreto risulta una clausola di provvisoria esecuzione. Il fascicolo didattico si ferma prima della redazione dell’atto.' },
        percorso: 'La contestazione del decreto apre il tema del giudizio di opposizione. Se è in corso un’esecuzione o il decreto è esecutivo, occorre valutare separatamente la tutela da chiedere.',
        verifica: ['Quali fatti e prove vanno allegati per contestare il credito?', 'Ci sono i presupposti per chiedere la sospensione della provvisoria esecuzione?'],
        atto: 'Atto introduttivo dell’opposizione, nella forma prevista dal rito. Valuta un’istanza di sospensione se pertinente.',
        fonti: [{ art: '645', uso: 'Ufficio competente e giudizio di opposizione' }, { art: '649', uso: 'Sospensione della provvisoria esecuzione' }, { art: '653', uso: 'Esiti del giudizio' }],
        prossime: [{ esito: 'Nel giudizio di opposizione si accerta la pretesa. Verifica gli effetti del provvedimento finale in base all’esito concreto.' }]
      }
    ]
  },
  {
    id: 'conclusione-indagini',
    materia: 'Penale',
    codice: 'cpp',
    titolo: 'Conclusione delle indagini e difesa',
    domanda: 'Ho ricevuto un avviso di conclusione delle indagini',
    descrizione: 'Riconosci l’avviso, ricostruisci la posizione dell’assistito e valuta le attività difensive.',
    fasi: [
      {
        id: 'avviso', titolo: 'Hai ricevuto l’avviso di conclusione delle indagini',
        guida: {
          senso: 'Il pubblico ministero ti informa che ha finito di raccogliere informazioni su un fatto per cui sei sotto indagine. Se ricevi questo avviso, puoi leggere gli atti raccolti e far conoscere la tua versione con l’aiuto del difensore.',
          udienza: 'Questo avviso, da solo, non ti convoca in tribunale. Sei ancora una persona sottoposta alle indagini.',
          esempio: 'Negli atti c’è scritto che alle 15 eri in un certo posto. Il tuo difensore può chiedere di vedere su quali elementi si basa questa ricostruzione e valutare se presentare un registro che mostra che eri altrove.',
          seguito: 'Il pubblico ministero può chiedere al giudice di chiudere il caso oppure avviare il percorso verso il processo. Dal documento successivo capirai quale strada ha preso.'
        },
        ruolo: 'Persona sottoposta alle indagini e difensore',
        documento: { titolo: 'Avviso sintetico di conclusione delle indagini', testo: 'La Procura di Esempio comunica a Tizio e al difensore la conclusione delle indagini. La comunicazione riporta il fatto contestato e indica dove consultare gli atti depositati.' },
        percorso: 'Il pubblico ministero ti comunica che ha concluso le indagini. Se assisti la persona indagata, puoi consultare gli atti e valutare come rispondere prima della prossima decisione del PM.',
        verifica: ['Quale fatto viene contestato e quali atti risultano depositati?', 'Quando è stato notificato l’avviso e a chi?', 'Quali atti servono per valutare la posizione dell’assistito?'],
        atto: 'Recupera l’avviso completo e la prova della notifica. Poi verifica quando e come accedere agli atti depositati.',
        fonti: [{ art: '415-bis', uso: 'Contenuto dell’avviso, deposito degli atti e facoltà difensive' }],
        prossime: [{ id: 'difesa', testo: 'La difesa ha esaminato gli atti e valuta come intervenire' }]
      },
      {
        id: 'difesa', titolo: 'Scelte difensive',
        ruolo: 'Difensore della persona sottoposta alle indagini',
        documento: { titolo: 'Appunto di studio sugli atti depositati', testo: 'Dalla lettura degli atti emerge una divergenza tra due ricostruzioni della stessa giornata. Tizio indica al difensore un documento che potrebbe chiarire la sequenza.' },
        percorso: 'Lo studio degli atti individua una circostanza concreta su cui intervenire. La scelta difensiva dipende da ciò che il documento chiarisce e dalle esigenze del caso.',
        verifica: ['Quale passaggio degli atti viene chiarito dalla produzione?', 'È utile chiedere un’attività integrativa o un interrogatorio?', 'Il termine è stato verificato sulle notifiche e sulla norma applicabile?'],
        atto: 'Valuta una memoria difensiva, una produzione documentale o le altre facoltà previste dall’art. 415-bis c.p.p.',
        fonti: [{ art: '415-bis', uso: 'Memorie, documenti, richieste e interrogatorio' }],
        prossime: [{ id: 'esiti', testo: 'Si attende la determinazione del pubblico ministero' }]
      },
      {
        id: 'esiti', titolo: 'Atto successivo del pubblico ministero',
        ruolo: 'Pubblico ministero e difesa',
        documento: { titolo: 'Promemoria per la prossima comunicazione', testo: 'Il fascicolo contiene la memoria della difesa. Lo studio attende una comunicazione che permetta di capire quale esito abbia avuto la fase delle indagini.' },
        percorso: 'Dopo le indagini, l’atto successivo permette di distinguere una richiesta di archiviazione dall’esercizio dell’azione penale e di individuare il rito applicabile.',
        verifica: ['Il documento è una richiesta di archiviazione o un atto con cui è esercitata l’azione penale?', 'Se l’azione è esercitata, quale percorso processuale indica l’atto?'],
        atto: 'Leggi il nuovo atto e identifica la fase prima di scegliere la prossima iniziativa difensiva.',
        fonti: [{ art: '408', uso: 'Richiesta di archiviazione' }, { art: '416', uso: 'Presentazione della richiesta di rinvio a giudizio' }, { art: '550', uso: 'Casi di citazione diretta a giudizio' }],
        prossime: [{ esito: 'Richiesta di archiviazione: identifica destinatari, provvedimenti e attività conseguenti alla posizione che assisti.' }, { esito: 'Azione penale esercitata: verifica se il documento avvia il percorso con udienza preliminare o la citazione diretta e quali adempimenti richiede.' }]
      }
    ]
  },
  {
    id: 'civile-ordinario', materia: 'Civile', codice: 'cpc',
    titolo: 'Processo civile ordinario',
    domanda: 'Ho in mano una citazione o un provvedimento del giudice civile',
    descrizione: 'Segui una causa di pagamento dalla citazione alla decisione.',
    fasi: [
      {
        id: 'introduzione', titolo: 'Citazione e costituzione', ruolo: 'Attore e convenuto',
        documento: { titolo: 'Citazione fittizia per il pagamento di un compenso', testo: 'Alfa chiede il pagamento del saldo di un incarico. Beta riceve la citazione, controlla la data dell’udienza e consegna al difensore l’incarico e una ricevuta di pagamento.' },
        percorso: 'La citazione individua la pretesa. La comparsa di risposta permette al convenuto di esporre le difese e inserire le richieste soggette a preclusione.',
        verifica: ['Chi assisti e quale pronuncia chiede l’attore?', 'Quando è stata notificata la citazione? Quali allegati e prove della notifica sono disponibili?', 'Quali difese devono essere formulate già nella comparsa?'],
        atto: 'Se assisti Beta, confronta la ricevuta con il credito azionato e imposta la comparsa di risposta.',
        fonti: [{ art: '163', uso: 'Contenuto della citazione' }, { art: '167', uso: 'Comparsa e difese del convenuto' }],
        prossime: [{ id: 'preliminari', testo: 'Acquisisci il provvedimento sulle verifiche preliminari' }]
      },
      {
        id: 'preliminari', titolo: 'Verifiche e memorie', ruolo: 'Giudice e difensori',
        documento: { titolo: 'Provvedimento fittizio sulle verifiche preliminari', testo: 'Il giudice controlla il contraddittorio e indica la data della prima udienza. I difensori confrontano le rispettive allegazioni sul pagamento del saldo.' },
        percorso: 'Prima dell’udienza, il fascicolo può contenere provvedimenti e memorie che precisano le questioni controverse e le richieste istruttorie.',
        verifica: ['Qual è la data rilevante secondo il provvedimento?', 'Il giudice ha indicato questioni da affrontare o attività da eseguire?', 'Quale memoria consente l’attività che stai preparando?'],
        atto: 'Imposta la memoria pertinente e verifica i termini sulla data e sul regime applicabili al fascicolo.',
        fonti: [{ art: '171-bis', uso: 'Verifiche preliminari' }, { art: '171-ter', uso: 'Funzione delle memorie integrative' }],
        prossime: [{ id: 'istruzione', testo: 'Leggi il verbale della prima udienza e i provvedimenti sulle prove' }]
      },
      {
        id: 'istruzione', titolo: 'Udienza e prove', ruolo: 'Parti, difensori e giudice',
        guida: {
          senso: 'Alla prima udienza le parti si confrontano davanti al giudice. Se restano fatti da chiarire, il giudice può decidere quali prove raccogliere. Il verbale o il provvedimento ti dice cosa è successo e che cosa è previsto per la prossima udienza.',
          domanda: 'Che differenza c’è tra chiedere una prova e ottenerla?',
          udienza: 'Chiedere una prova significa proporre al giudice un modo per chiarire un fatto. Una prova ammessa è quella che il giudice ha deciso di raccogliere. Leggi il provvedimento per capire chi deve fare cosa e quando.',
          esempio: 'In una causa su un pagamento, le parti discutono a quale fattura si riferisca un bonifico. Una parte chiede di sentire un testimone. Il giudice può ammettere la testimonianza solo su alcuni fatti e fissare una data per sentirlo.',
          seguito: 'Dopo aver raccolto le prove ammesse, oppure quando ritiene che la causa sia pronta per essere decisa, il giudice indica come si passa alla decisione.'
        },
        documento: { titolo: 'Verbale fittizio della prima udienza', testo: 'Il giudice prende atto del disaccordo sulla causale del versamento. Ammette una prova testimoniale su un fatto specifico e fissa l’udienza per assumerla.' },
        percorso: 'Distingui le prove richieste dalle prove ammesse. Il verbale e l’ordinanza stabiliscono cosa occorre preparare per il seguito.',
        verifica: ['Quali fatti restano contestati?', 'Quali prove sono ammesse e quali attività sono state fissate?', 'Chi deve curare gli adempimenti per la prossima udienza?'],
        atto: 'Prepara una nota di udienza e una checklist delle prove ammesse.',
        fonti: [{ art: '183', uso: 'Prima comparizione e trattazione' }],
        prossime: [{ id: 'decisione', testo: 'Le prove sono state assunte e il giudice avvia la decisione' }]
      },
      {
        id: 'decisione', titolo: 'Decisione', ruolo: 'Difensori e giudice',
        documento: { titolo: 'Provvedimento fittizio per la fase decisoria', testo: 'Terminata l’istruttoria, il giudice indica la modalità con cui la causa sarà decisa. Nel fascicolo sono disponibili i verbali e le conclusioni già formulate.' },
        percorso: 'Il modulo decisorio incide sulle attività finali. Parti dal provvedimento e dal rito applicabile.',
        verifica: ['Quale modalità decisoria è indicata?', 'Quali conclusioni e atti scritti sono richiesti?', 'Quali prove sostengono ogni conclusione?'],
        atto: 'Prepara le conclusioni o l’atto finale previsto, facendo riferimento agli atti già acquisiti.',
        fonti: [{ art: '189', uso: 'Rimessione al collegio, se applicabile' }],
        prossime: [{ esito: 'Dopo la decisione, individua le statuizioni rilevanti e verifica pubblicazione e notificazione prima di valutare un’impugnazione.' }]
      }
    ]
  },
  {
    id: 'penale-citazione-diretta', materia: 'Penale', codice: 'cpp',
    titolo: 'Citazione diretta a giudizio',
    domanda: 'Ho ricevuto un decreto di citazione diretta',
    descrizione: 'Distingui l’udienza predibattimentale dall’eventuale successiva udienza dibattimentale.',
    fasi: [
      {
        id: 'decreto', titolo: 'Decreto del pubblico ministero', ruolo: 'Pubblico ministero, imputato e difensore',
        guida: {
          senso: 'Il pubblico ministero ti manda un atto che dice quale fatto ti contesta e indica la data della prima udienza davanti al giudice. In questo percorso la prima udienza è quella predibattimentale.',
          domanda: 'Che cosa succede alla prima udienza?',
          udienza: 'Il giudice controlla che le parti siano state regolarmente chiamate e affronta le questioni da risolvere prima dell’eventuale dibattimento, la fase in cui si discutono le prove.',
          esempio: 'Leggi nel decreto il nome del tribunale, la data e il fatto contestato. Portalo per intero al difensore insieme alla prova della consegna. L’intestazione e gli avvertimenti aiutano a capire come prepararsi.',
          seguito: 'Il giudice può chiudere il procedimento con una sentenza di non luogo a procedere, trattare una richiesta di rito alternativo quando previsto oppure fissare la data del dibattimento.'
        },
        documento: { titolo: 'Decreto fittizio di citazione a giudizio', testo: 'Il pubblico ministero cita Tizio davanti al tribunale in composizione monocratica. L’atto indica l’imputazione, la data della prima udienza e gli avvertimenti.' },
        percorso: 'Individua il rito leggendo il decreto, la norma richiamata e il tipo di udienza fissata.',
        verifica: ['Quale imputazione è riportata?', 'Quali sono destinatari e date delle notifiche?', 'Quali avvertimenti e attività risultano dal decreto?'],
        atto: 'Acquisisci il decreto completo e prepara una nota di inquadramento per il difensore.',
        fonti: [{ art: '550', uso: 'Casi di citazione diretta' }, { art: '552', uso: 'Contenuto del decreto e avvertimenti' }],
        prossime: [{ id: 'predibattimentale', testo: 'Prepara l’udienza di comparizione predibattimentale' }]
      },
      {
        id: 'predibattimentale', titolo: 'Udienza predibattimentale', ruolo: 'Giudice, pubblico ministero e difesa',
        documento: { titolo: 'Nota fittizia di preparazione dell’udienza', testo: 'Lo studio dispone del decreto e delle notifiche. La difesa ha individuato una questione da sottoporre al giudice prima dell’eventuale dibattimento.' },
        percorso: 'Il giudice verifica la regolare costituzione delle parti e tratta le questioni proprie di questa udienza. L’attività successiva dipende dal provvedimento adottato.',
        verifica: ['Il contraddittorio è integro?', 'Quali questioni devono essere sollevate in questa fase?', 'Quali richieste o scelte di rito richiedono una decisione tempestiva?'],
        atto: 'Predisponi una scaletta delle questioni e delle richieste. Controlla i presupposti sul fascicolo.',
        fonti: [{ art: '554-bis', uso: 'Svolgimento della comparizione predibattimentale' }, { art: '554-ter', uso: 'Provvedimenti del giudice' }],
        prossime: [{ id: 'dibattimento', testo: 'Il giudice fissa la successiva udienza dibattimentale' }, { esito: 'Se interviene una sentenza di non luogo a procedere o si procede in rito alternativo, leggi il provvedimento e individua il relativo seguito.' }]
      },
      {
        id: 'dibattimento', titolo: 'Preparazione del dibattimento', ruolo: 'Giudice del dibattimento, pubblico ministero e difesa',
        documento: { titolo: 'Verbale fittizio di fissazione del dibattimento', testo: 'Il verbale indica giudice, data e luogo della prossima udienza. Il difensore verifica quali persone intende far sentire e per quali circostanze.' },
        percorso: 'Verifica l’effettiva fissazione del dibattimento e distingui gli adempimenti preparatori da quelli da svolgere in udienza.',
        verifica: ['Quale giudice e quale data risultano dal provvedimento?', 'Quali richieste di prova intendi presentare?', 'Quali adempimenti preparatori e termini sono applicabili?'],
        atto: 'Imposta la lista testimoniale se pertinente, specificando i fatti su cui chiedi l’esame.',
        fonti: [{ art: '555', uso: 'Udienza dibattimentale dopo citazione diretta' }],
        prossime: [{ esito: 'Dopo l’udienza, leggi il verbale per distinguere le prove ammesse e le attività rinviate.' }]
      }
    ]
  }
];

export const mappaPenale = [
  {
    percorso: 'conclusione-indagini', fase: 'avviso',
    titolo: 'Avviso di conclusione delle indagini', nota: 'Ti avvisa che le indagini sono concluse. Puoi leggere gli atti e far conoscere la tua versione prima della prossima decisione.',
    etichetta: 'Attività difensive da valutare',
    esiti: ['Memoria o produzione documentale', 'Richiesta di nuove indagini', 'Richiesta di interrogatorio']
  },
  {
    percorso: 'archiviazione-penale', fase: 'richiesta',
    titolo: 'Richiesta di archiviazione', nota: 'Il pubblico ministero chiede di chiudere il caso. La decisione spetta al giudice.',
    esiti: ['Archiviazione', 'Ulteriori indagini', 'Ordine di formulare l’imputazione']
  },
  {
    percorso: 'rinvio-giudizio', fase: 'richiesta',
    titolo: 'Richiesta di rinvio a giudizio', nota: 'Il pubblico ministero chiede di andare a processo. In un’udienza preliminare il giudice valuta se proseguire.',
    esiti: ['Non luogo a procedere', 'Decreto che dispone il giudizio']
  },
  {
    percorso: 'penale-citazione-diretta', fase: 'decreto',
    titolo: 'Decreto di citazione diretta', nota: 'Il pubblico ministero indica la prima udienza. Il giudice esamina il caso prima dell’eventuale dibattimento, la fase in cui si discutono le prove.',
    esiti: ['Non luogo a procedere', 'Rito alternativo, se applicabile', 'Fissazione del dibattimento']
  }
];

percorsi.push(
  {
    id: 'archiviazione-penale', materia: 'Penale', codice: 'cpp',
    titolo: 'Richiesta di archiviazione', domanda: 'Ho ricevuto un avviso di richiesta di archiviazione',
    descrizione: 'Dall’avviso alla decisione del giudice.',
    fasi: [
      {
        id: 'richiesta', titolo: 'Richiesta e avviso', ruolo: 'Pubblico ministero e persona offesa',
        guida: {
          senso: 'Il pubblico ministero ha chiesto al giudice di chiudere il caso. Se hai ricevuto l’avviso come persona offesa, puoi capire perché il PM lo ha chiesto e verificare come consultare gli atti.',
          domanda: 'Il caso è già chiuso?',
          udienza: 'La richiesta deve ancora essere decisa dal giudice. Con un avvocato puoi verificare se presentare opposizione e indicare quali accertamenti mancano.',
          esempio: 'Nella denuncia hai indicato una persona che ha visto il fatto, ma dagli atti risulta che non è stata sentita. Puoi valutare se spiegare al giudice che cosa potrebbe chiarire quella testimonianza.',
          seguito: 'Il giudice può chiudere il caso, chiedere altre indagini o ordinare al pubblico ministero di formulare l’imputazione, cioè l’accusa formale.'
        },
        documento: { titolo: 'Avviso fittizio di richiesta di archiviazione', testo: 'La Procura di Esempio avvisa la persona offesa che il PM ha chiesto l’archiviazione. L’avviso indica come consultare gli atti.' },
        percorso: 'La richiesta del PM è sottoposta al giudice. Se assisti la persona offesa, parti dalla ragione indicata nella richiesta e dalla disciplina dell’avviso.',
        verifica: ['Hai la richiesta integrale e la prova della notifica?', 'Quale termine è applicabile e da quando decorre?', 'Quale attività investigativa ulteriore sarebbe pertinente?'],
        atto: 'Valuta un’opposizione. Individua l’oggetto dell’investigazione suppletiva e i relativi elementi di prova.',
        fonti: [{ art: '408', uso: 'Richiesta di archiviazione e avviso' }, { art: '410', uso: 'Opposizione alla richiesta' }],
        prossime: [{ id: 'decisione', testo: 'Il giudice esamina la richiesta e l’eventuale opposizione' }]
      },
      {
        id: 'decisione', titolo: 'Decisione del giudice', ruolo: 'Giudice per le indagini preliminari e parti interessate',
        documento: { titolo: 'Provvedimento fittizio del giudice', testo: 'Il giudice indica un accertamento ancora da svolgere e trasmette gli atti al pubblico ministero.' },
        percorso: 'Leggi il dispositivo. La richiesta può portare all’archiviazione oppure a un seguito diverso secondo il provvedimento.',
        verifica: ['Che cosa dispone il giudice?', 'Quali attività sono previste nel provvedimento?', 'Serve distinguere un’opposizione alla richiesta da un rimedio contro il provvedimento?'],
        atto: 'Annota l’esito e verifica le attività richieste dal provvedimento.',
        fonti: [{ art: '409', uso: 'Provvedimenti del giudice sulla richiesta' }],
        prossime: [{ esito: 'Il giudice può archiviare, disporre ulteriori indagini o ordinare la formulazione dell’imputazione secondo i presupposti applicabili.' }]
      }
    ]
  },
  {
    id: 'rinvio-giudizio', materia: 'Penale', codice: 'cpp',
    titolo: 'Rinvio a giudizio e udienza preliminare', domanda: 'Ho in mano un avviso di udienza preliminare',
    descrizione: 'Dalla richiesta del PM agli esiti dell’udienza preliminare.',
    fasi: [
      {
        id: 'richiesta', titolo: 'Richiesta del PM e avviso', ruolo: 'Pubblico ministero, imputato e difesa',
        documento: { titolo: 'Avviso fittizio di udienza preliminare', testo: 'La cancelleria comunica la data dell’udienza preliminare e trasmette gli atti previsti. Nel fascicolo è presente la richiesta di rinvio a giudizio del PM.' },
        percorso: 'La richiesta del PM sottopone il caso al giudice dell’udienza preliminare. L’avviso permette di identificare l’udienza e organizzare la difesa.',
        verifica: ['Che cosa contesta la richiesta?', 'Quale giudice, data e luogo indica l’avviso?', 'A chi sono stati notificati gli atti?'],
        atto: 'Acquisisci richiesta, avviso e notifiche. Prepara una nota sui fatti contestati e sulle scelte da valutare prima dell’udienza.',
        fonti: [{ art: '416', uso: 'Presentazione della richiesta di rinvio a giudizio' }, { art: '419', uso: 'Atti introduttivi dell’udienza preliminare' }],
        prossime: [{ id: 'udienza', testo: 'Si celebra l’udienza preliminare' }]
      },
      {
        id: 'udienza', titolo: 'Udienza preliminare ed esiti', ruolo: 'Giudice dell’udienza preliminare, pubblico ministero e difesa',
        documento: { titolo: 'Verbale fittizio di udienza preliminare', testo: 'Terminata la discussione, il giudice legge il dispositivo. La difesa deve identificare se il provvedimento chiude questa fase o dispone il giudizio.' },
        percorso: 'Nel percorso ordinario qui illustrato, il provvedimento conclusivo identifica se si prosegue verso il giudizio. Verifica a parte eventuali richieste di rito alternativo.',
        verifica: ['Quale provvedimento è stato adottato?', 'Se è disposto il giudizio, quali data e giudice risultano dal decreto?', 'Quali notifiche o adempimenti vanno verificati?'],
        atto: 'Leggi il dispositivo e prepara una checklist per il seguito indicato dal giudice.',
        fonti: [{ art: '425', uso: 'Sentenza di non luogo a procedere' }, { art: '429', uso: 'Decreto che dispone il giudizio' }],
        prossime: [{ esito: 'Sentenza di non luogo a procedere: verifica il provvedimento e gli eventuali rimedi.' }, { esito: 'Decreto che dispone il giudizio: individua il dibattimento e gli adempimenti preparatori.' }]
      }
    ]
  }
);
