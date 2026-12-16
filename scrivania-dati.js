export const stations = [
  { id: 'orientamento', title: 'Non so da dove iniziare', icon: 'compass', description: 'Parti dal documento o dall’attività che ti hanno assegnato.' },
  { id: 'processi', title: 'Capire un processo', icon: 'route', description: 'Guarda le fasi in ordine e riconosci quella in cui ti trovi.' },
  { id: 'redazione', title: 'Scrivere un atto', icon: 'file', description: 'Raccogli ciò che serve e metti in ordine la bozza.' },
  { id: 'fascicolo', title: 'Leggere un fascicolo', icon: 'folder', description: 'Ricostruisci la sequenza dei documenti e individua cosa manca.' },
  { id: 'ricerca', title: 'Dove devo cercare?', icon: 'book', description: 'Scegli una fonte e costruisci la tua ricerca giuridica.' },
  { id: 'udienza', title: 'Preparare un’udienza', icon: 'court', description: 'Riconosci la fase a partire dal verbale e dall’avviso.' }
];

export const guides = [
  {
    id: 'credito', area: 'Civile', title: 'Recuperare un credito',
    keywords: 'devo recuperare credito crediti fattura fatture insoluto somma pagamento creditore non pagato sollecito',
    phase: 'Prima di iniziare il giudizio',
    context: 'Il cliente afferma di avere un credito. Prima di scegliere la via monitoria, ricostruisci il rapporto e individua come provare esistenza, entità ed esigibilità del credito.',
    checks: ['Individua titolo, importo e scadenza del credito.', 'Leggi contratto, fatture, corrispondenza e documenti di consegna.', 'Controlla se vi sono contestazioni, pagamenti parziali o clausole sulla competenza.'],
    action: 'Valuta una richiesta stragiudiziale. Per il ricorso monitorio verifica i presupposti e la prova scritta. Se la prova o il quadro del rapporto sono incerti, discuti col dominus le alternative.',
    example: 'Una società consegna merce a un’altra impresa. Possiede l’ordine, la fattura e un documento di consegna. L’incarico consiste nel ricostruire il credito prima di scegliere l’atto.',
    missing: 'Mancano il riscontro della consegna, la prova dei pagamenti ricevuti e la verifica della competenza.',
    refs: [['cpc','633','Presupposti del procedimento monitorio'],['cpc','634','Prova scritta']],
    route: '#atlante/decreto-ingiuntivo/ricorso'
  },
  {
    id: 'decreto', area: 'Civile', title: 'Ho ricevuto un decreto ingiuntivo',
    keywords: 'ricevuto decreto ingiuntivo ingiunzione opposizione debitore contestare somma notifica oppormi opporre opporsi termine tempo',
    phase: 'Dopo la notifica del decreto',
    context: 'Il cliente ha ricevuto un provvedimento del giudice che gli ingiunge una prestazione. Verifica prima di tutto cosa gli è stato notificato e quando.',
    checks: ['Recupera decreto, ricorso, allegati e prova della notifica.', 'Verifica il termine indicato nel decreto e l’eventuale esecutorietà.', 'Confronta il credito richiesto con contratto, pagamenti e contestazioni.'],
    action: 'Valuta con il dominus l’opposizione e, quando pertinente, la richiesta relativa all’esecuzione. Identifica le contestazioni sostenibili con i documenti disponibili.',
    example: 'Il decreto richiede una somma già versata in parte. Affianca alla notifica il bonifico e individua quali fatture risultano saldate.',
    missing: 'Il solo PDF del decreto non basta per individuare il giorno della notifica e le difese documentabili.',
    refs: [['cpc','641','Termine indicato nel decreto'],['cpc','645','Opposizione']],
    route: '#atlante/decreto-ingiuntivo/notifica'
  },
  {
    id: 'indagini', area: 'Penale', title: 'Avviso di conclusione delle indagini',
    keywords: 'indagini preliminari cosa succede ricevuto avviso conclusione pubblico ministero pm 415 bis 415bis memoria difensiva',
    phase: 'Chiusura delle indagini preliminari',
    context: 'L’avviso consente alla difesa di esaminare gli atti e valutare attività prima della determinazione successiva del pubblico ministero.',
    checks: ['Leggi l’addebito provvisorio e la data della notifica.', 'Individua gli atti depositati, chiedi accesso al fascicolo e verifica il termine applicabile.', 'Confronta gli elementi raccolti con le informazioni del cliente e individua i riscontri mancanti.'],
    action: 'Valuta memoria, documenti, atti di investigazione difensiva, richieste al PM o interrogatorio secondo la disciplina applicabile.',
    example: 'L’avviso indica che il fatto sarebbe avvenuto in un certo giorno. Prima di ipotizzare una memoria, individua gli atti da cui deriva la data e i documenti che potrebbero smentirla.',
    missing: 'L’avviso da solo non rivela il contenuto degli atti e non determina l’esito.',
    refs: [['cpp','415-bis','Avviso e attività difensive']],
    route: '#atlante/conclusione-indagini/avviso'
  },
  {
    id: 'condanna', area: 'Penale', title: 'Valutare l’impugnazione di una condanna',
    keywords: 'condanna sentenza penale impugnare impugnazione appello contestare giudice motivazione impugnarla condannato',
    phase: 'Dopo la decisione',
    context: 'Per orientarti devi conoscere grado del giudizio, tipo di provvedimento, soggetto che impugna e regime applicabile.',
    checks: ['Acquisisci dispositivo, motivazione, verbale d’udienza e avvisi di deposito.', 'Verifica legittimazione, impugnabilità e momento iniziale del termine.', 'Individua i punti della decisione da criticare, i passaggi della motivazione e la richiesta.'],
    action: 'Valuta l’appello solo dopo aver verificato che sia ammesso. Se il dominus indica un altro mezzo, confronta oggetto, presupposti e limiti prima di scrivere.',
    example: 'Nel dispositivo leggi la condanna. La motivazione attribuisce valore decisivo a un passaggio della testimonianza. Recupera il verbale e confronta i due testi prima di formulare il motivo.',
    missing: 'Servono data e modalità di deposito, quadro delle comunicazioni e applicabilità delle regole transitorie.',
    refs: [['cpp','568','Regole generali'],['cpp','581','Forma dell’impugnazione'],['cpp','585','Termini'],['cpp','593','Casi di appello']]
  },
  {
    id: 'ordinario', area: 'Civile', title: 'Processo civile ordinario',
    keywords: 'processo civile ordinario capire funziona citazione comparsa convenuto udienza civile decisione prova istruttoria',
    phase: 'Dalla domanda alla decisione',
    context: 'Per riconoscere la fase, colloca l’ultimo atto o provvedimento nella sequenza. Verifica rito, data di introduzione e regime applicabile.',
    checks: ['Introduzione · atto di citazione e documenti della domanda.', 'Difesa · comparsa di risposta, verifica delle eccezioni e domande.', 'Trattazione e istruzione · verifiche preliminari, memorie, udienza e prove.', 'Decisione · provvedimenti di rimessione e atti conclusivi secondo il modulo applicabile.'],
    action: 'Annota l’ultimo provvedimento e il prossimo adempimento. Distingui la data fissata dal giudice dalle scadenze che dipendono dalla legge.',
    example: 'Nel fascicolo trovi citazione, comparsa e un provvedimento sulle verifiche preliminari. Leggi il provvedimento prima di tentare di ricostruire le prossime scadenze.',
    missing: 'Per ricostruire il calendario servono il rito applicato, la data d’introduzione e i provvedimenti del fascicolo.',
    route: '#atlante/civile-ordinario/introduzione',
    refs: [['cpc','163','Citazione'],['cpc','167','Comparsa di risposta'],['cpc','171-bis','Verifiche preliminari'],['cpc','183','Prima comparizione e trattazione']]
  },
  {
    id: 'penale-udienza', area: 'Penale', title: 'Riconoscere la fase dell’udienza penale',
    keywords: 'preparare udienza penale avviso verbale fase dibattimento predibattimentale preliminare gup',
    phase: 'Da identificare nel provvedimento di convocazione',
    context: 'Leggi intestazione, oggetto e dispositivo dell’avviso o decreto. La sola indicazione della data non identifica il tipo d’udienza.',
    checks: ['Individua giudice, numero di procedimento, rito e parti.', 'Leggi l’atto che ha fissato l’udienza e l’ultimo verbale.', 'Annota l’attività prevista e confronta i termini con il dominus.'],
    action: 'Se ricorre una citazione diretta, controlla il decreto e la disciplina dell’udienza predibattimentale. Se trovi un avviso di udienza preliminare, leggi la richiesta e il relativo avviso. Nel dibattimento parti anche dall’ultimo verbale.',
    example: 'L’atto reca “decreto di citazione a giudizio” e fissa una prima udienza. Identifica l’autorità e il riferimento normativo nel documento prima di preparare una lista testimoni.',
    missing: 'Occorrono atto di convocazione completo, ultimo verbale e indicazioni su chi assistiamo.',
    route: '#atlante/penale-citazione-diretta/decreto',
    refs: [['cpp','419','Avvisi nell’udienza preliminare'],['cpp','552','Decreto di citazione'],['cpp','554-bis','Udienza predibattimentale']]
  },
  {
    id: 'archiviazione', area: 'Penale', title: 'Richiesta di archiviazione e opposizione',
    keywords: 'archiviazione procedimento persona offesa richiesta pm opposizione gip indagini suppletive',
    phase: 'Il PM chiede l’archiviazione, decide il giudice',
    context: 'Distingui la richiesta del pubblico ministero dal provvedimento del giudice. Se assisti la persona offesa, verifica se e come è stata avvisata e quale disciplina si applica al motivo della richiesta.',
    checks: ['Acquisisci richiesta, avviso e prova della notifica.', 'Leggi le ragioni della richiesta e individua gli atti consultabili.', 'Valuta se esistono indagini suppletive concrete e quali elementi potrebbero emergere.'],
    action: 'L’eventuale opposizione alla richiesta richiede una verifica dei presupposti, del termine e del contenuto. Distinguila dai rimedi contro un provvedimento di archiviazione già emesso.',
    example: 'La richiesta si fonda sull’impossibilità di individuare un presente al fatto. Nel fascicolo manca l’audizione di una persona indicata con recapito nella denuncia illustrativa. Valuta il contributo specifico che potrebbe apportare.',
    missing: 'Motivo preciso della richiesta, regola applicabile all’avviso e riscontri già effettuati.',
    route: '#atlante/archiviazione-penale/richiesta',
    refs: [['cpp','408','Richiesta e avviso'],['cpp','409','Decisioni del giudice'],['cpp','410','Opposizione']]
  },
  {
    id: 'semplificato', area: 'Civile', title: 'Procedimento semplificato di cognizione',
    keywords: 'procedimento rito semplificato ricorso cognizione controversia documentale istruzione',
    phase: 'Scelta del rito e introduzione',
    context: 'Leggi la domanda, individua il giudice e valuta se i fatti sono controversi, se la prova è documentale o se occorre un’istruzione più ampia.',
    checks: ['Verifica l’ambito del rito e l’eventuale applicazione di una disciplina speciale.', 'Distingui il ricorso introduttivo dal decreto che fissa l’udienza.', 'Controlla notificazione, costituzione e possibili decadenze.'],
    action: 'Se il rito è applicabile, imposta il ricorso specificando fatti, prove e richieste. Se il giudizio è già iniziato, parti dal provvedimento che individua il rito e le attività da compiere.',
    example: 'Le parti discutono soprattutto l’interpretazione di un documento. Raccogli contratto, corrispondenza e clausole invocate prima di valutare la scelta del rito.',
    missing: 'Competenza, disciplina applicabile alla data della domanda e reale portata delle contestazioni.',
    refs: [['cpc','281-decies','Ambito'],['cpc','281-undecies','Forma della domanda e costituzione'],['cpc','281-duodecies','Procedimento']]
  },
  {
    id: 'esecuzione', area: 'Civile', title: 'Dal titolo all’esecuzione forzata',
    keywords: 'esecuzione esecutivo titolo precetto pignoramento credito beni terzi',
    phase: 'Attuazione coattiva del diritto',
    context: 'Prima di avviare l’esecuzione, distingui il titolo, l’intimazione ad adempiere e l’atto con cui inizia l’esecuzione. Identifica la prestazione e l’eventuale tipo di espropriazione.',
    checks: ['Verifica che il documento sia titolo utilizzabile e che il diritto risulti attuale.', 'Ricostruisci notifiche, eventuali sospensioni e pagamento parziale.', 'Verifica contenuto e durata di efficacia del precetto, quando richiesto.'],
    action: 'Accertati col dominus della sequenza applicabile al titolo e al tipo di esecuzione. Se il provvedimento è contestato, distingui i problemi relativi al diritto di procedere da quelli relativi alla regolarità degli atti.',
    example: 'Un creditore esibisce un provvedimento e il debitore ha già pagato una parte della somma. Ricalcola il residuo e verifica la qualità del titolo prima dell’intimazione.',
    missing: 'Prova delle notifiche, elementi sui pagamenti e stato del titolo, incluse eventuali sospensioni.',
    refs: [['cpc','474','Titolo esecutivo'],['cpc','480','Precetto'],['cpc','481','Efficacia del precetto'],['cpc','491','Inizio dell’espropriazione']]
  },
  {
    id: 'appello-civile', area: 'Civile', title: 'Valutare un appello civile',
    keywords: 'appello civile impugnare sentenza civile decisione primo grado riforma motivi',
    phase: 'Dopo la sentenza di primo grado',
    context: 'Acquisisci sentenza, fascicolo e prova di eventuale notificazione. Distingui decisione contestata, questione che si vuole rimettere in discussione e risultato richiesto.',
    checks: ['Verifica impugnabilità, giudice competente e termine.', 'Individua il capo da impugnare e leggi i passaggi della motivazione.', 'Confronta le richieste con gli atti del primo grado e verifica i limiti a nuove domande e prove.'],
    action: 'Se l’appello è il mezzo pertinente, struttura i motivi attorno agli errori che ritieni rilevanti e indica come chiedi di riformare la decisione.',
    example: 'La sentenza assume che il pagamento non sia documentato. Individua se la quietanza era già nel fascicolo, dove si trova e in che modo incide sulla decisione.',
    missing: 'Prova dell’eventuale notificazione, atti di primo grado e disciplina temporale.',
    refs: [['cpc','325','Termini brevi'],['cpc','327','Limite temporale'],['cpc','342','Forma dell’appello'],['cpc','345','Domande ed eccezioni nuove']]
  },
];

export const sources = [
  ['Normativa', 'Normattiva', 'https://www.normattiva.it/', 'Confronta il testo vigente con quello applicabile alla data del caso.'],
  ['Pubblicazione ufficiale', 'Gazzetta Ufficiale', 'https://www.gazzettaufficiale.it/', 'Verifica pubblicazione, entrata in vigore e modifiche.'],
  ['Giurisprudenza', 'Corte di Cassazione', 'https://www.cortedicassazione.it/', 'Leggi il testo integrale e confronta fatti, questione e principio.'],
  ['Prassi e depositi', 'Portale dei Servizi Telematici', 'https://pst.giustizia.it/', 'Controlla canale, servizio, specifiche e avvisi operativi.'],
  ['Prassi e protocolli', 'Ministero della Giustizia', 'https://www.giustizia.it/', 'Identifica l’ufficio competente e la data della prassi citata.'],
  ['Diritto dell’Unione', 'EUR-Lex', 'https://eur-lex.europa.eu/', 'Seleziona la versione consolidata e verifica l’atto originario.'],
  ['Convenzione europea', 'HUDOC', 'https://hudoc.echr.coe.int/', 'Filtra per articolo, organo, data e tipo di decisione.']
];

export const documents = {
  condanna: {
    title: 'Estratto di sentenza penale',
    fragments: [
      ['Autorità', 'Tribunale di Esempio · Sezione penale · R.G. SIM-03', 'Identifica l’ufficio e il grado. Servono per inquadrare quale impugnazione è prevista.'],
      ['Motivazione', 'La ricostruzione si fonda sul riconoscimento operato dal teste T.', 'Confronta l’affermazione col verbale. Specifica quale passaggio contesti e per quale ragione.'],
      ['Dispositivo', 'Il Tribunale dichiara l’imputato responsabile del fatto contestato.', 'Isola il capo della decisione. Verifica il deposito della motivazione e gli eventuali avvisi.']
    ],
    sequence: ['Verbale con esame del testimone', 'Lettura del dispositivo', 'Deposito della motivazione']
  },
  indagini: {
    title: 'Estratto di avviso di conclusione delle indagini',
    fragments: [
      ['Mittente', 'Procura della Repubblica presso il Tribunale di Esempio · R.G.N.R. SIM-02', 'Cerca il numero del registro nelle richieste di accesso per individuare il fascicolo.'],
      ['Addebito', 'Si comunica che si procede in relazione al fatto descritto nell’allegato A.', 'Leggi l’addebito provvisorio per identificare condotta e circostanze.'],
      ['Accesso agli atti', 'La documentazione relativa alle indagini è depositata presso la segreteria del pubblico ministero.', 'Verifica come accedere ai documenti e controlla la notifica prima di calendarizzare le attività.']
    ],
    sequence: ['Acquisizione degli elementi di indagine', 'Notifica dell’avviso di conclusione', 'Esame degli atti e valutazione delle attività difensive']
  },
  decreto: {
    title: 'Estratto di decreto ingiuntivo',
    fragments: [
      ['Autorità', 'Tribunale di Esempio · R.G. SIM-01 · Decreto ingiuntivo', 'Prendi nota dell’ufficio che ha emesso il provvedimento.'],
      ['Ingiunzione', 'Si ingiunge alla società debitrice il pagamento di euro 3.000 oltre accessori.', 'Distingui capitale, accessori e spese. Confronta le singole componenti con il ricorso e i pagamenti.'],
      ['Avvertimenti', 'Il pagamento e l’eventuale opposizione sono disciplinati secondo i termini indicati nel provvedimento integrale.', 'Recupera la versione notificata e la prova della notifica. Verifica termini ed esecutorietà sul provvedimento completo.']
    ],
    sequence: ['Presentazione del ricorso', 'Emissione del decreto', 'Notifica del decreto al debitore']
  }
};

export const actExamples = {
  indagini: {
    title: 'Memoria difensiva dopo l’avviso di conclusione delle indagini',
    sections: [
      ['Intestazione', 'Alla Procura della Repubblica presso il Tribunale di Esempio. Procedimento R.G.N.R. SIM-02. Memoria nell’interesse della persona sottoposta alle indagini, assistita dal difensore.', 'Ricava ufficio e numero dall’avviso. Verifica la nomina e identifica l’atto cui la memoria risponde.'],
      ['Fatto e riscontro', 'L’avviso colloca il fatto alle ore 15 del 12 maggio. L’allegato 1, registro dimostrativo degli accessi, indica per lo stesso orario la presenza in una sede diversa. Si chiede di confrontare il registro con le dichiarazioni riportate nel verbale del 15 maggio.', 'Indica un punto dell’addebito, il documento che lo riguarda e la verifica che proponi. Evita conclusioni più ampie di quelle sostenute dal documento.'],
      ['Richieste e allegati', 'Si chiede di acquisire il registro in originale e di verificare le modalità con cui sono registrati gli accessi. Si allega copia fittizia del registro. Luogo, data, firma del difensore.', 'Controlla se ha senso chiedere integrazioni, depositare altri documenti o valutare l’interrogatorio. Verifica termini e modalità di deposito.']
    ]
  },
  credito: {
    title: 'Ricorso per decreto ingiuntivo · esempio didattico',
    sections: [
      ['Intestazione e parti', 'Al Tribunale di Esempio. La società Alfa Dimostrativa, rappresentata dal difensore, ricorre nei confronti della società Beta Dimostrativa.', 'Prima di usare l’intestazione, verifica competenza, identificazione delle parti e procura.'],
      ['Rapporto e prova', 'Beta ha ordinato beni per 3.000 euro, consegnati il 10 marzo. Il pagamento scadeva il 10 aprile. Dopo la scadenza, Beta ha riconosciuto per iscritto il debito. Si producono ordine, documento di consegna e riconoscimento.', 'Collega ogni fatto a un allegato. Spiega perché il credito è esigibile e individua quale documento costituisce prova scritta.'],
      ['Richiesta e allegati', 'Si chiede di ingiungere a Beta il pagamento di 3.000 euro e delle spese da liquidare. Si allegano procura, ordine, documento di consegna e riconoscimento. Luogo, data, firma del difensore.', 'Separa capitale, accessori e spese. Prima di depositare ricontrolla importi, eventuali richieste ulteriori, requisiti e allegati.']
    ]
  },
  condanna: {
    title: 'Motivo di appello penale · esempio didattico',
    sections: [
      ['Decisione e punto contestato', 'Al giudice dell’appello, da individuare verificata la competenza. Nel procedimento fittizio SIM-03, si impugna la sentenza di condanna limitatamente al punto relativo all’identificazione dell’imputato.', 'Nella versione definitiva individua giudice, estremi della sentenza, soggetto che impugna e capi o punti. Verifica il mezzo e le condizioni di ammissibilità.'],
      ['Critica alla motivazione', 'La sentenza attribuisce al teste T. un riconoscimento certo. Il verbale dell’esame riporta invece che il teste ha distinto solo un indumento e non ha visto il viso. Si contesta il passaggio che tratta la dichiarazione come identificazione personale.', 'Collega il motivo a una precisa affermazione della sentenza e al passaggio dell’atto su cui si fonda la critica.'],
      ['Richiesta', 'Si chiede la riforma della decisione sul punto indicato e l’assoluzione per insufficienza degli elementi di identificazione.', 'Spiega il rapporto tra il motivo e la richiesta. Controlla forma, termine, sottoscrizione e modalità di presentazione sul caso concreto.']
    ]
  }
};
