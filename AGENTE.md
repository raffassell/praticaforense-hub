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
