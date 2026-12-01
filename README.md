# Casa — Family Operating System

App della famiglia (Oggi, Finanze, Calendario, Liste, Famiglia) con dati condivisi su Postgres.

## Accesso

1. Apri il sito (pubblico: non serve un account Cursor).
2. **Primo avvio:** «Primo avvio: crea la famiglia» — nome famiglia, il tuo nome, email, password (minimo 8 caratteri). La famiglia parte vuota.
3. **Invito:** da Famiglia → Membri un amministratore invita un indirizzo email e copia il link `/invito/…`. Chi riceve il link sceglie nome e password e vede gli stessi dati condivisi.
4. **Accessi successivi:** email e password sulla schermata Accedi.

Fuso `Europe/Rome`, importi in euro, date `GG/MM/AAAA`, settimana da lunedì. «Oggi» segue il calendario reale.

## Cosa non è ancora reale

Collegamenti banca, sincronizzazione Google/Apple/Outlook, notifiche push, caricamento file/ricevute, recupero password via email.

## Sviluppo

```bash
env -u DATABASE_URL npm install
env -u DATABASE_URL npm run dev
```

In locale i dati stanno in PGlite in memoria (si azzerano al riavvio). In produzione `publish-app` crea Postgres e imposta `DATABASE_URL`.
