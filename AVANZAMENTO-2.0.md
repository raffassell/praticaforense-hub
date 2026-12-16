# PraticaForense Hub 2.0

## Disponibile sul branch hub-2

- Dashboard con sidebar adattiva, sei ingressi operativi e ricerca locale. La ricerca usa parole chiave e termini equivalenti curati per dieci situazioni.
- Orientamento condizionale con risposta «Non lo so», schede con fase, verifiche, norme ed esempi fittizi, e collegamenti fra attività.
- Lettura guidata con tre estratti fittizi annotabili e quiz di ordinamento, schede di preparazione, tre esempi commentati e un editor di scalette scaricabili, ricerca guidata con generatore di query e dieci esercizi con soluzione.
- Atlante con quattro mappe operative: decreto ingiuntivo e opposizione, conclusione delle indagini, processo civile ordinario e citazione diretta a giudizio. Le sei lezioni iniziali registrano le risposte corrette. Ripresa, preferiti e progressi sono nel salvataggio locale separato per account e nel backup JSON.
- Navigazione verso gli strumenti esistenti, compresi codici, glossario, udienze, calcolatori, PEC, ripasso e Palestra.

## Copertura ancora da estendere

- Accademia completa, intero atlante e mappe specialistiche. Le mappe del rito ordinario civile e della citazione diretta coprono il percorso didattico essenziale. Restano da approfondire le varianti e le impugnazioni.
- Catalogo degli atti e facsimili annotati e compilati. L’editor attuale produce una scaletta didattica.
- Fascicoli simulati più ampi, simulatori progressivi, livelli, ripasso degli errori, cronologia completa, pannello contestuale globale e assistente collegato alla sezione.
- Navigazione sistematica dei quattro codici, schede articolo approfondite e revisione dei calcolatori.

## Verifica giuridica

Le nuove schede didattiche sono marcate da verificare. I collegamenti puntano a fonti istituzionali. Verificare singole norme, rubriche, eccezioni, date e regime transitorio prima della pubblicazione. Non sono state aggiunte massime o pronunce. I contenuti ereditati richiedono l’audit puntuale previsto dal progetto.

## Infrastruttura e rilascio

- Asset statici con moduli JavaScript, Worker Cloudflare esistente, autenticazione Supabase e dati già distribuiti tra Supabase, D1 e browser. Per questa milestone i nuovi dati personali sono solo locali.
- Questa milestone non richiede una migrazione. Prima di un futuro rilascio verificare sul database remoto lo stato delle migrazioni ereditate in `migrations/` e usare lo script di verifica in `supabase/`. Conservare un backup dei dati personali prima della prova.
- Dopo autorizzazione, verificare ambiente e backup, creare un deploy di verifica, provare gli accessi e approvare la promozione. Per rollback selezionare la versione Cloudflare precedente e mantenere le tabelle aggiuntive.

## Test eseguiti

- Chromium a 390, 768 e 1440 px, con sessione e dati fittizi. Ricerca per sei situazioni, assistente decisionale, passaggio alle norme, ritorno dalla scheda Codici, scaletta scaricabile, generatore di query, cronologia documentale, preferiti, progressi ed entrata in Palestra.
- Esportazione e ripristino JSON di preferiti e progressi provati su tablet. Nessun accesso ai dati remoti durante i test.
- I 30 riferimenti delle schede sono presenti nell’archivio locale dei codici. Questo controllo non attesta la vigenza né il significato giuridico dei testi.
- I portali di Normattiva, Gazzetta Ufficiale, Cassazione, PST e Ministero hanno risposto con HTTP 200 al controllo automatico. EUR-Lex ha restituito HTTP 202 e HUDOC HTTP 403. La navigazione interattiva su questi due portali resta da verificare.

## Convivenza con l’Hub esistente

La Dashboard originale apre il sito. Il menu orizzontale è comune a tutte le schermate e include le sezioni originali, la Scrivania 2.0 e gli accessi diretti ai nuovi percorsi. Su smartphone la barra scorre orizzontalmente. Il layout interno delle sezioni originali resta quello di partenza.

## Mappa del processo penale

La voce «Processo penale» apre una mappa con quattro ingressi documentali e ritorno al ramo consultato. Le schede su conclusione delle indagini e citazione diretta si collegano ai nuovi percorsi per archiviazione e rinvio a giudizio. Gli esempi sono fittizi. I richiami sono stati riscontrati nell’archivio locale e restano soggetti a verifica di vigenza e applicabilità. L’amministrativo conserva i riferimenti esistenti.

Gli esiti principali sono visibili direttamente nei rami della mappa penale. Il menu superiore raggruppa le pagine in Home, Procedimenti, Strumenti ed Esame. La Dashboard conserva il contatore in «Avanzamento della pratica», in fondo e chiuso all’apertura.

Le schede dell’Atlante aprono con la fase e i primi controlli operativi. Esempio, riferimenti e panoramica delle fasi sono consultabili a richiesta. La mappa civile offre un ingresso per documento nel processo ordinario e nel procedimento monitorio, con ritorno alla fase selezionata.
