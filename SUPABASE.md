# Configurazione della galleria e degli accessi

Il sito statico usa Supabase per condividere opere, contenuti e ruoli. I visitatori possono vedere la galleria senza accedere; gli utenti autenticati hanno permessi di sola lettura, modifica o amministrazione.

1. Crea un progetto Supabase e il tuo account proprietario in **Authentication → Users**. Disattiva le nuove registrazioni pubbliche.
2. Nel SQL Editor esegui `supabase-setup.sql`. Il primo account già esistente diventa amministratore; gli account già presenti successivi e quelli creati in seguito partono con il ruolo **Solo visualizzazione**.
3. In **Project Settings → API** copia l’URL del progetto e la chiave publishable. Inseriscili in `index.html` al posto dei valori `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY`. Non inserire né pubblicare la chiave `service_role`.
4. Dopo l'accesso il pannello è diviso in **Gestisci immagini**, **Gestisci utenti** e **Modifica sito**. In **Modifica sito** puoi aggiungere finestre di testo, immagini, video e pulsanti, scegliere se mostrarle o nasconderle, modificarne il contenuto e cambiarne l'ordine.
5. Per aggiungere utenti, crea gli account in **Authentication → Users**. Il trigger SQL crea automaticamente il profilo con permesso di sola lettura; un amministratore può poi assegnare **Può modificare** o **Amministratore** nel pannello del sito. Non è possibile cambiare il proprio ruolo e deve rimanere almeno un amministratore.

Le autorizzazioni sono applicate anche con le policy Row Level Security: il ruolo di sola lettura non può modificare galleria, categorie o impostazioni nemmeno chiamando direttamente l’API. Gli editor possono modificare i contenuti del sito, mentre gli amministratori possono anche gestire i ruoli. Se avevi già configurato la vecchia versione, esegui nuovamente lo script aggiornato: crea le tabelle e le policy necessarie senza sostituire i contenuti esistenti.

Il primo accesso di un editor inizializza la galleria condivisa se non contiene ancora opere. Le immagini salvate solo nel browser possono essere importate; altrimenti vengono usate le opere predefinite presenti in `index.html`. È possibile caricare file JPG, PNG, WebP o GIF fino a 50 MB ciascuno. Supabase applica anche un limite complessivo configurabile dalle impostazioni Storage del progetto.
