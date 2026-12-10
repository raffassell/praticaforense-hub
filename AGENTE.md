# Assistente di PraticaForense Hub

La chat compare in basso a destra dopo l’accesso. Cerca prima una voce corrispondente nel Glossario. Per le domande nuove, il Worker può fare una chiamata a Workers AI al giorno secondo il fuso Europe/Rome. Una scheda proposta è visibile al proprietario e diventa una nuova voce del Glossario dopo la conferma. La fonte suggerita dal modello è un riferimento da verificare.

## Attivazione su Cloudflare

Dalla radice del repository, con Node.js e Wrangler autenticato nell’account che gestisce il Worker:

1. Crea il database con `npx wrangler d1 create praticaforense-editor` e copia il suo ID nel campo `database_id` di `wrangler.jsonc`. Se il database esiste già, riusa il suo ID.
2. Applica la migrazione con `npx wrangler d1 migrations apply praticaforense-editor --remote`.
3. Configura `AGENT_OWNER_EMAIL` con `npx wrangler secret put AGENT_OWNER_EMAIL --name praticaforense-hub`. Inserisci l’email confermata che usi per accedere all’Hub tramite Supabase.
4. Usa il flusso di deploy GitHub del Worker per distribuire questa revisione. Per una distribuzione manuale equivalente dalla radice del repository, esegui `npx wrangler deploy`.

La configurazione del Worker include il binding Workers AI, il database D1 e gli asset statici. L’ID D1 di esempio va sostituito prima della distribuzione. L’email del proprietario va registrata solo in Cloudflare.

## Archivio d’esame

I casi sono in `data/esame/` e si consultano da **Palestra Esame → Archivio delle tracce d’esame**. Per rigenerare l’indice con i cinque file sorgente, installa `openpyxl` ed esegui `python tools/importa_tracce.py /percorso/degli/excel/*.xlsx` dalla radice del repository. I fogli annuali per materia replicano le risposte già presenti nei fogli del modulo. I contributi distinti che riportano lo stesso testo sono conservati con i loro commenti.
