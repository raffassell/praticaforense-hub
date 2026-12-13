# Chat Gemini di PraticaForense Hub

La chat compare dopo l’accesso. Cerca prima nel Glossario. Per le domande nuove, ogni utente collega una propria chiave Gemini. La chiave viene inviata via HTTPS al Worker dell’Hub per la singola chiamata a Google e resta in memoria nel browser fino alla ricarica, alla disconnessione o al clic su **Scollega**. Il Worker non registra la chiave e non la salva nel database. Google applica al progetto della chiave le relative quote e tariffe.

Lo storico è privato per account. Si può riaprire o eliminare una conversazione. A Gemini vengono trasmessi la domanda e fino a otto scambi precedenti della stessa conversazione. Solo il proprietario configurato in `AGENT_OWNER_EMAIL` può ricevere e approvare proposte da pubblicare nel Glossario comune.

## Aggiornamento dalla versione attuale

1. In Cloudflare apri **D1 → praticaforense-editor → Console**. Esegui le due istruzioni in `migrations/0002_chat_gemini.sql`. Puoi eseguirle una per volta. Le istruzioni sono ripetibili.
2. Carica su GitHub i file dello ZIP conservando il percorso `migrations/0002_chat_gemini.sql`. Se GitHub chiede come salvare, scegli un commit su `main` per avviare la pubblicazione.
3. In **Cloudflare → Workers & Pages → praticaforense-hub → Deployments** attendi la build riuscita. Il database D1 e il secret del proprietario sono quelli già configurati.
4. Accedi all’Hub e apri il fumetto. Espandi **Chiave API Gemini**, incolla la tua chiave e premi **Collega per questa sessione**. Prova una domanda nuova e ricarica la pagina per verificare lo storico.

Il login usa gli account già presenti in Supabase. L’aggiornamento non introduce registrazione pubblica o abbonamenti. Il precedente contatore Workers AI rimane nel database per compatibilità e non viene usato dalla chat Gemini.

## Archivio d’esame

I casi già importati si consultano da **Palestra Esame → Archivio delle tracce d’esame**.

## Verifiche di conservazione e ripristino

- D1: la cartella `migrations/` contiene in ordine lo schema delle bozze, lo storico e le correzioni del Glossario. Provare l'inizializzazione in un ambiente separato. Prima di applicare migrazioni a un D1 esistente, verificare backup, schema reale e registro delle migrazioni.
- Supabase: `supabase/inventario_sola_lettura.sql` inventaria colonne, permessi e RLS senza aprire dati personali. Prima di ampliare l'accesso, verificare per `udienze` e `massime` le operazioni tra due account di test indipendenti. Il backup della pagina non sostituisce un backup di Supabase o D1.
- Browser: il backup v4 include la data di inizio pratica e ripristina copie locali associate all’account in uso. La sincronizzazione conserva i record importati che non esistono nel cloud. Una copia identica al dato cloud viene deduplicata. Una versione importata diversa con lo stesso identificativo resta come copia locale. L’archivio v3 rimane disponibile per il recupero dal dispositivo usato in precedenza, mediante **Esporta backup della versione precedente**, riservato al proprietario dell’Hub. Le copie del browser non sono un archivio cifrato.
- Pubblicazione: `.assetsignore` ammette esplicitamente le risorse del sito e i JSON dei codici e delle tracce. Quando si aggiunge una risorsa, rivedere la lista. Le tracce già pubbliche mantengono gli URL esistenti. Prima di renderle parte di un servizio con accesso riservato, verificare diritti di ripubblicazione e gating sul Worker.
