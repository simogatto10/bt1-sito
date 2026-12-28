# bt1.it: come lavorano insieme Claude e ChatGPT

Regola di Paolo, 23/12/2026: tutto ciò che serve si condivide su GitHub, quando è opportuno. Paolo decide.

> **Questo repository è pubblico.** Qui vanno solo sito, grafica e note tecniche. Mai clienti, offerte, prezzi, provvigioni, contratti, dati personali o familiari, password o chiavi.

## Regole
1. La copia di riferimento è il ramo `main`: ogni modifica va online da sola su bt1.it (GitHub Pages). ChatGPT Sites non serve più il dominio.
2. Prima di iniziare: scaricare l'ultima versione di `main` e leggere questo file. Un'automazione (`b31-bot`) aggiorna `data/news.json` più volte al giorno.
3. ChatGPT lavora su un ramo suo, `chatgpt/<argomento>`. Claude controlla, unisce a `main` e verifica il sito online.
4. Se ChatGPT non riesce a scrivere su GitHub, mette i file su Dropbox e Claude li porta qui.
5. A fine lavoro si aggiorna lo «Stato» qui sotto: fatto, da fare, dubbi.
6. Se qualcosa non torna, si scrive **SEGNALAZIONE** e si avvisa Paolo. Non si indovina.
7. Non si toccano senza accordo: `CNAME`, DNS, area riservata `/cockpit/`.

## Struttura
| Pagina | Contenuto |
|---|---|
| `index.html` | Copertina; «Entra» apre `/en.html` |
| `en.html`, `it.html`, `es.html` | Home nelle tre lingue |
| `it/…/`, `en/…/`, `es/…/` | Una pagina per voce di menu: Approccio, Competenze, Metodo, Paesi (indirizzo /mercati/), Contatti |
| `market-trend-update/` | Mappa interattiva dei mercati |
| `assets/b31.css` | Stile comune a home e pagine |
| `cockpit/` | Area riservata |
| `assets/copertina-b31.jpg` | Foto della copertina |
| `assets/b31-topbar.js`, `data/news.json` | Striscia con ora, meteo e notizie |

`/` e `/index.html` sono la stessa pagina: i link alla home inglese devono puntare a `/en.html`. I vecchi link come `bt1.it/#contatti` vengono inoltrati alla pagina corrispondente (`/en/contact/`).

## Stato al 23/12/2026
- **Fatto:** nuova copertina online (`b5eba34`), grafica di ChatGPT, pubblicazione di Claude.
- **Fatto (24/12):** su telefono la testata di `it.html`, `en.html`, `es.html` mostra sia il menu sia IT / EN / ES; testi e grafica invariati.
- **Da risolvere:** l'integrazione GitHub di ChatGPT legge ma non riesce a scrivere (riferito da ChatGPT il 23/12).
- **Da fare (richiesta di Paolo, 23/12):** zona interattiva nel sito con dati collegati e aggiornati, vedi sotto.

## Market Trend Update, `/market-trend-update/` (24/12/2026, pubblicata con l'ok di Paolo)
- Il vecchio indirizzo `/mercati/` inoltra qui.
- Mappa interattiva di 18 Paesi, tre lingue (`/market-trend-update/#it`, `#en`, `#es`). I dati stanno in `market-trend-update/edizioni/AAAA-MM.json`; le edizioni passate non si modificano e non si cancellano.
- Le nuove edizioni si pubblicano solo dopo l'ok di Paolo. Mai dati commerciali (clienti, dealer, trattative).
- Accanto alle fonti ci sono sigle neutre, non i loghi ufficiali: FMI, ONU, WTO e banche ne limitano l'uso.

- **28/12/2026, con l'ok di Paolo:** nelle tre home la mappa è già aperta, sotto l'apertura. La home usa `assets/mtu-embed.js`, generato da `scripts/build_mtu_embed.py`: se cambia `market-trend-update/index.html`, rilanciare lo script e aumentare `?v=` nelle home. I dati mensili si aggiornano da soli.
- «Fonti e metodo» resta sempre visibile; l'elenco delle fonti è chiuso solo su telefono.
- «Entra» apre la home inglese (confermato da Paolo il 28/12).

- Prima voce del menu, in color oro: «Overview mercati» (`class="ov"`), porta alla home della lingua, che resta la pagina di arrivo dopo «Entra» (Paolo, 28/12).

## Pagina Mercati (28/12/2026, pubblicata con l'ok di Paolo)
- `it/mercati/`, `en/markets/`, `es/mercados/`: un Paese alla volta. Testi e fonti per Paese in `assets/mercati.js`, stile in `assets/mercati.css`; i numeri arrivano da soli dall'ultima edizione del Market Trend Update.
- Regola di Paolo: massima attenzione a correttezza, veridicità e attualità. Ogni affermazione ha la sua fonte; le norme sono riassunte a dicembre 2026 e vanno ricontrollate.
- La mappa del singolo Paese è `assets/mtu-embed.js` con `data-solo="PER"`: stessi dati e stesse schede della mappa generale.
- Se cambiano `mercati.js` o `mercati.css`, aumentare `?v=` nelle tre pagine.

## Prossimo lavoro: zona interattiva America Latina
Riferimento grafico di Paolo: `.github/riferimenti/zona-interattiva-latam.jpg` (mappa al centro, pannelli ai lati, stile sala dati). È un'indicazione di stile, all'incirca.

- **I numeri dell'immagine non si usano:** sono inventati o sbagliati (per esempio Città del Messico 100 milioni di abitanti, PIL regionale 6,80 milioni di dollari). Ogni dato va preso da una fonte ufficiale, con fonte e anno visibili.
- **Contenuti:** mappa con Paesi e città cliccabili; popolazione, PIL e crescita per Paese; collegamenti tra le città.
- **Aggiornamento:** automatico, con lo stesso metodo delle notizie (azione GitHub che scrive in `data/`).
- **Dati commerciali** (clienti, dealer, trattative): mai in questa zona pubblica; solo nel cockpit riservato.
- **Divisione proposta:** ChatGPT la grafica, su ramo `chatgpt/zona-interattiva`; Claude dati, funzionamento, prove e pubblicazione.
- **Da decidere (Paolo):** pagina pubblica, cockpit riservato o entrambi.
