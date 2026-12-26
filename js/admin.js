/* Admin lazy: caricato solo dopo login editor/admin.
   HTML pannello + editor opere/categorie, upload, impostazioni,
   Carte, cestino, utenti, presentazione/PDF. */
(function(){
document.getElementById('editorTools').innerHTML="      <p class=\"manager-note\" id=\"roleNote\" hidden></p>\n      <div id=\"adminHome\" aria-label=\"Funzioni di gestione\">\n        <div class=\"admin-grid admin-home-row\"><button class=\"admin-tile\" type=\"button\" id=\"adminHomeTile\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m4 11 8-7 8 7M6 9.5V20h12V9.5\"/></svg><span>Tutte</span></button></div>\n        <p class=\"admin-group-title\">Contenuti</p>\n        <div class=\"admin-grid\">\n          <button class=\"admin-tile \" type=\"button\" data-admin-go=\"images\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><circle cx=\"9\" cy=\"10\" r=\"1.8\"/><path d=\"m4 18 5-5 3 3 3-3 5 5\"/></svg><span>Opere</span></button>\n          <button class=\"admin-tile \" type=\"button\" data-admin-go=\"images\" data-admin-scroll=\".nw-cat-stack\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 4h7l9 9-7 7-9-9Z\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.6\"/></svg><span>Categorie</span></button>\n          <button class=\"admin-tile \" type=\"button\" data-admin-go=\"site\" data-admin-sub=\"content\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 6V4h14v2M12 4v16M9 20h6\"/></svg><span>Testi &amp; Contatti</span></button>\n          <button class=\"admin-tile\" type=\"button\" data-admin-go=\"images\" data-admin-scroll=\"#featuredCard\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z\"/></svg><span>Evidenza</span></button>\n          <button class=\"admin-tile \" type=\"button\" data-admin-go=\"site\" data-admin-sub=\"blocks\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 9h18M7 6.5h.01M10 6.5h.01\"/></svg><span>Finestre</span></button>\n        </div>\n        <p class=\"admin-group-title\">Aspetto</p>\n        <div class=\"admin-grid\">\n          <button class=\"admin-tile \" type=\"button\" data-admin-go=\"site\" data-admin-sub=\"appearance\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"8.5\" cy=\"10\" r=\"1.2\"/><circle cx=\"12\" cy=\"7.5\" r=\"1.2\"/><circle cx=\"15.5\" cy=\"10\" r=\"1.2\"/><path d=\"M12 21c4 0 9-2.5 9-7\"/></svg><span>Layout &amp; Colori</span></button>\n          <button class=\"admin-tile \" type=\"button\" id=\"adminVeTile\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m5 19 9.5-9.5M15 4l.7 1.8L17.5 6.5l-1.8.7L15 9l-.7-1.8L12.5 6.5l1.8-.7ZM19 11l.5 1.2 1.2.5-1.2.5L19 14.4l-.5-1.2-1.2-.5 1.2-.5Z\"/></svg><span>Editor visuale</span></button>\n          <button class=\"admin-tile \" type=\"button\" data-admin-go=\"site\" data-admin-sub=\"carte\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"6\" y=\"3\" width=\"12\" height=\"18\" rx=\"2\" transform=\"rotate(8 12 12)\"/><path d=\"M12 8l1.2 2.6L16 11l-2.8.4L12 14l-1.2-2.6L8 11l2.8-.4Z\"/></svg><span>Carte</span></button>\n          <button class=\"admin-tile \" type=\"button\" id=\"adminBgTile\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 16c3-4 6-4 9 0s6 4 9 0\"/></svg><span>Sfondo pagina</span></button>\n        </div>\n        <p class=\"admin-group-title\">Utenti</p>\n        <div class=\"admin-grid\">\n          <button class=\"admin-tile \" type=\"button\" data-admin-go=\"users\" id=\"adminUsersTile\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5a3.5 3.5 0 0 1 0 6.6M18.5 14.9c1.6.8 2.5 2.4 2.5 5.1\"/></svg><span>Utenti</span></button>\n          <button class=\"admin-tile\" type=\"button\" data-admin-go=\"visits\" id=\"adminVisitsTile\" hidden><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 21s-7-5.3-7-11a7 7 0 0 1 14 0c0 5.7-7 11-7 11Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.8\"/></svg><span>Visite</span></button>\n        </div>\n        <p class=\"admin-group-title\">Altro</p>\n        <div class=\"admin-grid\">\n          <button class=\"admin-tile\" type=\"button\" id=\"presBtn\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"m10 8 5 2.5-5 2.5Z\"/><path d=\"M12 17v3M8 21h8\"/></svg><span>Presentazione</span></button>\n          <button class=\"admin-tile\" type=\"button\" id=\"printBtn\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h8l4 4v14H6Z\"/><path d=\"M14 3v4h4\"/><path d=\"M12 11v6M9.5 14.5 12 17l2.5-2.5\"/></svg><span>Esporta PDF</span></button>\n          <button class=\"admin-tile \" type=\"button\" data-site-action=\"preview\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg><span>Anteprima</span></button>\n          <button class=\"admin-tile \" type=\"button\" data-site-action=\"export\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v11M7 11l5 5 5-5M4 20h16\"/></svg><span>Esporta JSON</span></button>\n          <button class=\"admin-tile \" type=\"button\" data-site-action=\"import\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 15V4M7 8l5-5 5 5M4 20h16\"/></svg><span>Importa JSON</span></button>\n          <button class=\"admin-tile primary\" type=\"button\" data-site-action=\"save\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 3h11l4 4v14H5Z\"/><path d=\"M8 3v5h8V3M8 21v-7h8v7\"/></svg><span>Salva sito</span></button>\n          <button class=\"admin-tile \" type=\"button\" id=\"adminLogoutTile\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9\"/></svg><span>Esci</span></button>\n        </div>\n      </div>\n      <div id=\"adminBackBar\" hidden>\n        <button class=\"admin-back\" type=\"button\" id=\"adminBackBtn\"><svg class=\"fz-ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m14 5-7 7 7 7\"/></svg><span>Tutte le funzioni</span></button>\n        <span id=\"adminSectionTitle\"></span>\n      </div>\n\n      <nav class=\"admin-tabs\" aria-label=\"Aree amministrative\">\n        <button class=\"admin-tab active\" type=\"button\" data-admin-tab=\"site\"><svg class=\"fz-ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1\"/></svg><span>Modifica sito</span></button>\n        <button class=\"admin-tab\" type=\"button\" data-admin-tab=\"users\" id=\"usersTab\"><svg class=\"fz-ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5a3.5 3.5 0 0 1 0 6.6M18.5 14.9c1.6.8 2.5 2.4 2.5 5.1\"/></svg><span>Gestisci utenti</span></button>\n      </nav>\n\n      <!-- Schermata opere -->\n      <section class=\"admin-pane\" id=\"imagesPane\" data-admin-pane=\"images\" hidden>\n        <div class=\"nw-shell\">\n          <div class=\"nw-banner\">\n            <div>\n              <div class=\"nw-banner-title\">Opere</div>\n            </div>\n            <div class=\"nw-metrics\">\n              <span class=\"nw-chip\" id=\"studioWorksCount\">0 opere</span>\n              <span class=\"nw-chip\" id=\"studioCatsCount\">0 categorie</span>\n            </div>\n          </div>\n\n          <div class=\"nw-top-grid\">\n            <div class=\"nw-card\">\n              <div class=\"nw-card-head\">\n                <span class=\"nw-card-title\">Aggiungi nuove opere</span>\n              </div>\n              <form class=\"nw-form-grid\" id=\"uploadForm\">\n                <div class=\"nw-dropzone nw-full\" id=\"nwDropzone\">\n                  <div class=\"nw-dropzone-top\">\n                    <button class=\"nw-dropzone-pick\" type=\"button\" data-pick-file=\"newImage\" title=\"Seleziona o trascina immagini (JPG, PNG, WebP, GIF · max 50 MB)\" aria-label=\"Seleziona o trascina immagini (JPG, PNG, WebP, GIF, max 50 MB)\"><svg class=\"fz-ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><circle cx=\"9\" cy=\"10\" r=\"1.8\"/><path d=\"m4 18 5-5 3 3 3-3 5 5\"/></svg></button>\n                  </div>\n                  <input id=\"newImage\" type=\"file\" accept=\"image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif,video/*,.mov,.m4v,.mp4,.webm,.3gp\" multiple aria-required=\"true\" hidden>\n                  <div class=\"upload-preview\" id=\"uploadPreview\" aria-label=\"Anteprima file selezionati\"></div>\n                </div>\n\n                <label class=\"editor-field\">Titolo (vuoto = nome file)\n                  <input id=\"newTitle\" type=\"text\" maxlength=\"120\">\n                  <small class=\"field-hint\" id=\"uploadTitlePreview\"></small>\n                </label>\n\n                <label class=\"editor-field\">Categoria\n                  <select id=\"newCategory\"></select>\n                </label>\n\n                <label class=\"editor-field\">Numero (vuoto = automatico)\n                  <span class=\"inline-input-btn\">\n                    <input id=\"newNumber\" type=\"number\" min=\"1\" max=\"9999\" step=\"1\" inputmode=\"numeric\">\n                    <button class=\"editor-button\" type=\"button\" id=\"suggestNumberBtn\" title=\"Suggerisci prossimo numero libero\">Prossimo</button>\n                  </span>\n                </label>\n\n                <label class=\"editor-field\">Strumenti / Tag\n                  <input id=\"newNoteTag\" type=\"text\" maxlength=\"80\" placeholder=\"es. Procreate, Figura, Bozza\">\n                </label>\n\n                <label class=\"editor-field nw-full\">Descrizione (facoltativa, applicata a tutte)\n                  <textarea id=\"newDescription\" maxlength=\"1000\" rows=\"2\"></textarea>\n                </label>\n\n                <button class=\"editor-button primary nw-full\" type=\"submit\">Aggiungi opere alla galleria</button>\n                <div class=\"fz-up nw-full\" id=\"uploadProgress\" hidden><div class=\"fz-up-track\"><div class=\"fz-up-bar\" id=\"uploadProgressBar\"></div></div><span id=\"uploadProgressLabel\"></span></div>\n                <p class=\"editor-status nw-full\" id=\"uploadStatus\" role=\"status\" aria-live=\"polite\"></p>\n              </form>\n            </div>\n\n            <div class=\"nw-cat-stack\">\n              <div class=\"nw-card\">\n                <div class=\"nw-card-head\">\n                  <span class=\"nw-card-title\">Categorie</span>\n                </div>\n                <div class=\"category-presets\">\n                  <button class=\"editor-button\" type=\"button\" data-quick-cat=\"Illustrazioni\">+ Illustrazioni</button>\n                  <button class=\"editor-button\" type=\"button\" data-quick-cat=\"Schizzi\">+ Schizzi</button>\n                  <button class=\"editor-button\" type=\"button\" data-quick-cat=\"Personaggi\">+ Personaggi</button>\n                </div>\n                <form class=\"nw-cat-add\" id=\"categoryForm\">\n                  <label class=\"editor-field\">Nuova categoria<input id=\"categoryName\" type=\"text\" maxlength=\"40\" required></label>\n                  <button class=\"editor-button\" type=\"submit\">Crea</button>\n                </form>\n                <div class=\"category-list\" id=\"categoryList\"></div>\n              </div>\n            </div>\n          </div>\n\n          \n          <div class=\"nw-card\" id=\"featuredCard\">\n            <div class=\"nw-card-head\"><span class=\"nw-card-title\">Opere in evidenza</span></div>\n            <div id=\"featuredList\"></div>\n            <div class=\"nw-toolbar\">\n              <select id=\"featuredAddSelect\" aria-label=\"Opera da aggiungere in evidenza\"></select>\n              <button class=\"editor-button\" type=\"button\" id=\"featuredAddBtn\">Aggiungi</button>\n            </div>\n            <div class=\"nw-toolbar\">\n              <button class=\"nw-dropzone-pick\" type=\"button\" data-pick-file=\"featuredUploadInput\" title=\"Seleziona immagini per evidenza\" aria-label=\"Seleziona immagini per evidenza\"><svg class=\"fz-ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><circle cx=\"9\" cy=\"10\" r=\"1.8\"/><path d=\"m4 18 5-5 3 3 3-3 5 5\"/></svg></button><input id=\"featuredUploadInput\" type=\"file\" accept=\"image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif,video/*,.mov,.m4v,.mp4,.webm,.3gp\" multiple aria-label=\"Carica nuove opere in evidenza\" hidden>\n              <button class=\"editor-button primary\" type=\"button\" id=\"featuredUploadBtn\">Carica in evidenza</button>\n            </div>\n            <p class=\"editor-status\" id=\"featuredStatus\" role=\"status\" aria-live=\"polite\"></p>\n          </div>\n          <div class=\"nw-card\">\n            <div class=\"nw-card-head\"><span class=\"nw-card-title\">Manutenzione</span></div>\n            <div class=\"nw-toolbar\">\n              <button class=\"editor-button\" type=\"button\" id=\"genThumbsBtn\">Genera miniature mancanti</button>\n            </div>\n            <p class=\"editor-status\" id=\"genThumbsStatus\" role=\"status\" aria-live=\"polite\"></p>\n          </div>\n          <div class=\"nw-card\" id=\"trashCard\">\n            <div class=\"nw-card-head\"><span class=\"nw-card-title\">Cestino</span></div>\n            <div id=\"trashList\"></div>\n            <p class=\"editor-status\" id=\"trashStatus\" role=\"status\" aria-live=\"polite\"></p>\n          </div>\n          <div class=\"nw-card\">\n            <div class=\"nw-card-head\">\n              <span class=\"nw-card-title\">Opere</span>\n            </div>\n            <div class=\"nw-toolbar\" aria-label=\"Filtra elenco opere\">\n              <input id=\"workSearchInput\" type=\"search\" placeholder=\"Cerca per titolo, tag, numero o descrizione…\">\n              <select id=\"workFilterCategory\"><option value=\"all\">Tutte le categorie</option></select>\n              <button class=\"editor-button\" id=\"toggleAllCatBlocks\" type=\"button\">Comprimi gruppi</button>\n              <button class=\"editor-button\" id=\"workFilterReset\" type=\"button\">Reset</button>\n            </div>\n\n            <div class=\"nw-bulk\" id=\"bulkWorkBar\" aria-label=\"Azioni rapide sulle opere selezionate\">\n              <span id=\"bulkSelectedCount\">0 selezionate</span>\n              <div class=\"nw-bulk-group\">\n                <button class=\"editor-button\" type=\"button\" id=\"bulkSelectVisible\">Seleziona visibili</button>\n                <button class=\"editor-button\" type=\"button\" id=\"bulkClearSelection\">Deseleziona</button>\n                <select id=\"bulkTargetCategory\" aria-label=\"Categoria di destinazione per selezione multipla\"></select>\n                <button class=\"editor-button\" type=\"button\" id=\"bulkMoveBtn\">Sposta</button>\n                <button class=\"editor-button danger\" type=\"button\" id=\"bulkDeleteBtn\">Elimina</button>\n              </div>\n            </div>\n\n            <div id=\"workList\"></div>\n          </div>\n        </div>\n      </section>\n\n      <section class=\"admin-pane\" id=\"usersPane\" data-admin-pane=\"users\" hidden>\n        <section class=\"user-manager\" id=\"userManager\" aria-labelledby=\"userManagerTitle\">\n          <h3 id=\"userManagerTitle\">Utenti e permessi</h3>\n          <div class=\"user-list\" id=\"userList\"></div>\n        </section>\n      </section>\n\n\n      <section class=\"admin-pane\" id=\"visitsPane\" data-admin-pane=\"visits\" hidden>\n        <section class=\"user-manager\" aria-labelledby=\"visitsTitle\">\n          <h3 id=\"visitsTitle\">Visite al sito</h3>\n          <p class=\"manager-note\">Solo data, ora, città e Paese: nessun indirizzo IP viene salvato.</p>\n          <button class=\"editor-button\" type=\"button\" id=\"visitsRefresh\">Aggiorna</button>\n          <p class=\"editor-status\" id=\"visitsStatus\" role=\"status\" aria-live=\"polite\"></p>\n          <div class=\"visit-list\" id=\"visitList\"></div>\n        </section>\n      </section>\n\n      <section class=\"admin-pane\" id=\"sitePane\" data-admin-pane=\"site\">\n        <div class=\"site-settings\" id=\"siteSettings\" hidden>\n          <div class=\"site-quickbar\" role=\"region\" aria-label=\"Azioni rapide modifica sito\">\n            <div class=\"site-quickbar-group\">\n              <button class=\"editor-button\" type=\"button\" data-site-action=\"preview\">Anteprima dal vivo</button>\n              <button class=\"editor-button\" type=\"button\" data-site-action=\"export\">Esporta JSON</button>\n              <button class=\"editor-button\" type=\"button\" data-site-action=\"import\">Importa JSON</button>\n            </div>\n            <button class=\"editor-button primary\" type=\"button\" data-site-action=\"save\">Salva tutto il sito</button>\n          </div>\n          <nav class=\"site-subnav\" aria-label=\"Sezioni modifica sito\">\n            <button class=\"site-subtab active\" type=\"button\" data-site-subtab=\"content\">✎ Testi &amp; Contatti</button>\n            <button class=\"site-subtab\" type=\"button\" data-site-subtab=\"appearance\">◈ Layout &amp; Colori</button>\n            <button class=\"site-subtab\" type=\"button\" data-site-subtab=\"blocks\">❖ Finestre &amp; Contenuti</button>\n            <button class=\"site-subtab\" type=\"button\" data-site-subtab=\"carte\">✦ Carte</button>\n          </nav>\n          <form class=\"site-settings-form\" id=\"siteSettingsForm\">\n            <div class=\"site-subpane span-2\" data-site-subpane=\"content\">\n              <div class=\"settings-group\">\n                <div class=\"settings-group-title\">Intestazione principale</div>\n                <div class=\"site-settings-form\">\n                  <label class=\"editor-field\">Sovratitolo<input name=\"kicker\" type=\"text\" maxlength=\"100\"></label>\n                  <label class=\"editor-field\">Testo anteprima immagini<input name=\"showcaseHint\" type=\"text\" maxlength=\"200\"></label>\n                  <label class=\"editor-field span-2\">Titolo (puoi andare a capo)<textarea name=\"title\" maxlength=\"160\" rows=\"2\" required></textarea></label>\n                  <label class=\"editor-field span-2\">Sottotitolo<textarea name=\"subtitle\" maxlength=\"1000\" rows=\"3\"></textarea></label>\n                </div>\n              </div>\n              <div class=\"settings-group\">\n                <div class=\"settings-group-title\">Biografia &amp; Contatti</div>\n                <div class=\"site-settings-form\">\n                  <label class=\"editor-field span-2\">Titolo sezione informazioni<input name=\"aboutTitle\" type=\"text\" maxlength=\"80\"></label>\n                  <label class=\"editor-field span-2\">Testo informazioni<textarea name=\"aboutText\" maxlength=\"1000\" rows=\"3\"></textarea></label>\n                  <label class=\"editor-field\">Email di contatto<input name=\"contactEmail\" type=\"email\" maxlength=\"200\"></label>\n                  <label class=\"editor-field\">Link Instagram<input name=\"instagramUrl\" type=\"url\" maxlength=\"500\" placeholder=\"https://instagram.com/...\"></label>\n                  <label class=\"editor-field\">Scuola<input name=\"studentScuola\" type=\"text\" maxlength=\"160\" placeholder=\"es. Liceo Artistico …\"></label>\n                  <label class=\"editor-field\">Indirizzo<input name=\"studentIndirizzo\" type=\"text\" maxlength=\"160\" placeholder=\"es. Arti figurative\"></label>\n                  <label class=\"editor-field\">Classe<input name=\"studentClasse\" type=\"text\" maxlength=\"60\" placeholder=\"es. 5ª A\"></label>\n                  <label class=\"editor-field span-2\">PCTO / esperienze (una per riga)<textarea name=\"studentPcto\" maxlength=\"3000\" rows=\"3\"></textarea></label>\n                  <label class=\"editor-field span-2\">Testo copyright<input name=\"copyright\" type=\"text\" maxlength=\"300\"></label>\n                </div>\n              </div>\n              <div class=\"settings-save-bar\">\n                <button class=\"editor-button\" type=\"button\" data-site-action=\"preview\">Anteprima dal vivo</button>\n                <button class=\"editor-button\" type=\"button\" id=\"resetContentDefaults\">Ripristina testi</button>\n                <button class=\"editor-button\" type=\"button\" data-site-action=\"export\">Esporta JSON</button>\n                <button class=\"editor-button\" type=\"button\" data-site-action=\"import\">Importa JSON</button>\n                <input id=\"importSettingsFile\" type=\"file\" accept=\"application/json,.json\" hidden>\n                <button class=\"editor-button primary\" type=\"submit\">Salva tutto il sito</button>\n              </div>\n            </div>\n            <div class=\"site-subpane span-2\" data-site-subpane=\"appearance\" hidden>\n              <div class=\"settings-group\">\n                <div class=\"settings-group-title\">Griglia e larghezza</div>\n                <div class=\"site-settings-form\">\n                  <label class=\"editor-field\">Galleria<select name=\"columns\" aria-label=\"Colonne galleria\"><option value=\"2\">2</option><option value=\"3\">3</option><option value=\"4\">4</option></select></label>\n                  <label class=\"editor-field\">Larghezza contenuto<select name=\"maxWidth\"><option value=\"960\">Stretta</option><option value=\"1120\">Standard</option><option value=\"1320\">Ampia</option></select></label>\n                </div>\n              </div>\n              <div class=\"settings-group\">\n                <div class=\"settings-group-title\">Palette colori e preset</div>\n                <div class=\"preset-bar\" role=\"group\" aria-label=\"Preset colori\">\n                  <button class=\"editor-button\" type=\"button\" data-palette=\"gold\">Oro notturno</button>\n                  <button class=\"editor-button\" type=\"button\" data-palette=\"editorial\">Carta editoriale</button>\n                  <button class=\"editor-button\" type=\"button\" data-palette=\"cobalt\">Inchiostro &amp; Ottone</button>\n                </div>\n                <div class=\"site-settings-form\">\n                  <label class=\"editor-field\">Sfondo<input name=\"bg\" type=\"color\"></label>\n                  <label class=\"editor-field\">Pannelli<input name=\"panel\" type=\"color\"></label>\n                  <label class=\"editor-field\">Testo<input name=\"ink\" type=\"color\"></label>\n                  <label class=\"editor-field\">Testo secondario<input name=\"muted\" type=\"color\"></label>\n                  <label class=\"editor-field span-2\">Colore evidenza<input name=\"accent\" type=\"color\"></label>\n                </div>\n              </div>\n              <div class=\"settings-save-bar\">\n                <button class=\"editor-button\" type=\"button\" data-site-action=\"preview\">Anteprima layout</button>\n                <button class=\"editor-button\" type=\"button\" id=\"resetAppearanceDefaults\">Ripristina layout e colori</button>\n                <button class=\"editor-button primary\" type=\"submit\">Salva tutto il sito</button>\n              </div>\n            </div>\n          </form>\n          <div class=\"site-subpane span-2\" data-site-subpane=\"carte\" hidden>\n            <div class=\"settings-group\">\n              <div class=\"settings-group-title\">Pesca una carta</div>\n              <div class=\"carte-preview\" aria-hidden=\"true\">\n                <div class=\"carte-preview-card\" id=\"cartePreviewCard\">\n                  <span class=\"carte-preview-rarity\" id=\"cartePreviewRarity\">★★ Rara</span>\n                  <span class=\"carte-preview-orn\">✦</span>\n                  <span class=\"carte-preview-name\">FernanZ</span>\n                  <span class=\"carte-preview-dust\" id=\"cartePreviewDust\"></span>\n                </div>\n              </div>\n              <div class=\"site-settings-form carte-form\">\n                <label class=\"editor-field carte-row\"><span>Dimensione carta <output data-carte-out=\"size\"></output></span><input type=\"range\" data-carte=\"size\" min=\"70\" max=\"130\" step=\"5\"></label>\n                <label class=\"editor-field carte-row\"><span>Intensità alone <output data-carte-out=\"glow\"></output></span><input type=\"range\" data-carte=\"glow\" min=\"0\" max=\"200\" step=\"10\"></label>\n                <label class=\"editor-field carte-row\"><span>Velocità gira-carta <output data-carte-out=\"flipMs\"></output></span><input type=\"range\" data-carte=\"flipMs\" min=\"300\" max=\"1400\" step=\"50\"></label>\n                <label class=\"editor-field carte-row\"><span>Pausa mazzo Mescola <output data-carte-out=\"pileMs\"></output></span><input type=\"range\" data-carte=\"pileMs\" min=\"0\" max=\"900\" step=\"20\"></label>\n                <label class=\"editor-field carte-row\"><span>Inclinazione al dito <output data-carte-out=\"tilt\"></output></span><input type=\"range\" data-carte=\"tilt\" min=\"0\" max=\"200\" step=\"10\"></label>\n                <label class=\"editor-field carte-row\"><span>Particelle dorate <output data-carte-out=\"particleCount\"></output></span><input type=\"range\" data-carte=\"particleCount\" min=\"0\" max=\"30\" step=\"1\"></label>\n                <label class=\"editor-field carte-row\"><span>Soglia Leggendaria <output data-carte-out=\"legendMax\"></output></span><input type=\"range\" data-carte=\"legendMax\" min=\"0\" max=\"50\" step=\"1\"></label>\n                <label class=\"editor-field carte-row\"><span>Soglia Rara <output data-carte-out=\"rareMax\"></output></span><input type=\"range\" data-carte=\"rareMax\" min=\"0\" max=\"50\" step=\"1\"></label>\n                <label class=\"carte-check\"><input type=\"checkbox\" data-carte=\"particles\"> Mostra particelle</label>\n                <label class=\"carte-check\"><input type=\"checkbox\" data-carte=\"rarity\"> Mostra badge rarità</label>\n              </div>\n              <p class=\"carte-note\">Soglie rarità: numero massimo di opere nella categoria (0 = automatica, come ora). Le modifiche si vedono subito e si salvano da sole.</p>\n              <div class=\"settings-save-bar\">\n                <button class=\"editor-button\" type=\"button\" id=\"carteReset\">Ripristina carte</button>\n                <button class=\"editor-button primary\" type=\"button\" id=\"carteTry\">Prova le carte</button>\n              </div>\n              <p class=\"editor-status\" id=\"carteStatus\" role=\"status\" aria-live=\"polite\"></p>\n            </div>\n          </div>\n          <div class=\"site-subpane\" data-site-subpane=\"blocks\" hidden>\n            <section class=\"block-manager\" aria-labelledby=\"blockManagerTitle\">\n              <h3 id=\"blockManagerTitle\">Finestre e contenuti</h3>\n              <div class=\"block-toolbar\">\n                <button class=\"editor-button icon-tile-btn\" type=\"button\" data-add-block=\"text\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 6V4h14v2M12 4v16M9 20h6\"/></svg><span>Testo</span></button>\n                <button class=\"editor-button icon-tile-btn\" type=\"button\" data-add-block=\"image\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><circle cx=\"9\" cy=\"10\" r=\"1.8\"/><path d=\"m4 18 5-5 3 3 3-3 5 5\"/></svg><span>Immagine</span></button>\n                <button class=\"editor-button icon-tile-btn\" type=\"button\" data-add-block=\"video\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"6\" width=\"13\" height=\"12\" rx=\"2\"/><path d=\"m16 10.5 5-3v9l-5-3\"/></svg><span>Video</span></button>\n                <button class=\"editor-button icon-tile-btn\" type=\"button\" data-add-block=\"button\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"8\" width=\"18\" height=\"8\" rx=\"4\"/><path d=\"M8 12h8\"/></svg><span>Pulsante</span></button>\n                <button class=\"editor-button icon-tile-btn\" type=\"button\" data-add-block=\"link\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5\"/><path d=\"M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5\"/></svg><span>Link</span></button>\n                <button class=\"editor-button\" type=\"button\" data-block-vis=\"show\">Mostra tutte</button>\n                <button class=\"editor-button\" type=\"button\" data-block-vis=\"hide\">Nascondi tutte</button>\n                <button class=\"editor-button\" type=\"button\" id=\"clearAllBlocks\">Svuota finestre</button>\n                <button class=\"editor-button primary\" type=\"button\" id=\"saveBlocksNow\">Salva finestre</button>\n              </div>\n              <div class=\"block-list\" id=\"blockList\"></div>\n            </section>\n          </div>\n        </div>\n      </section>\n";
workList=document.getElementById('workList');
function renderSiteSettingsForm(){
  const form=document.getElementById('siteSettingsForm');
  Object.entries(siteSettings).forEach(([k,v])=>{
    const f=form.elements.namedItem(k);
    if(f&&!['blocks','canvas','domOverrides','pageBg','featuredIds','anni','thumbs','catIntros','trash','workMeta','student','carte'].includes(k))f.value=String(v);
  });
  const st=cleanStudent(siteSettings.student);
  [['studentScuola',st.scuola],['studentIndirizzo',st.indirizzo],['studentClasse',st.classe],['studentPcto',st.pcto]]
    .forEach(([n,val])=>{const f=form.elements.namedItem(n);if(f)f.value=val});
  renderCarteSettings();
  renderBlockEditor();
}

/* --- Carte: pannello Modifica sito > Carte. Anteprima dal vivo,
   salvataggio automatico con debounce, merge-safe via persistSitePayload
   (solo la chiave carte cambia rispetto alla base). Solo canEdit. --- */
let carteSaveTimer=0,carteLastSaved=null;
const carteFmt={size:v=>v+'%',glow:v=>v+'%',tilt:v=>v+'%',
  flipMs:v=>(v/1000).toFixed(2).replace('.',',')+' s',pileMs:v=>v+' ms',
  particleCount:v=>String(v),
  legendMax:v=>v>0?'≤ '+v+' opere':'Automatica',rareMax:v=>v>0?'≤ '+v+' opere':'Automatica'};
function renderCartePreview(cfg){
  const card=document.getElementById('cartePreviewCard');if(!card)return;
  card.style.transform=`scale(${cfg.size/100}) rotate(-4deg)`;
  const g=cfg.glow/100;
  const _lt=document.documentElement.dataset.theme==='light';card.style.boxShadow=`0 18px 44px rgba(0,0,0,.${_lt?35:55}),0 0 ${Math.round(38*g)}px ${_lt?'rgba(45,212,191,':'rgba(216,178,90,'}${(.55*g).toFixed(2)})`;
  const badge=document.getElementById('cartePreviewRarity');
  if(badge)badge.style.display=cfg.rarity?'':'none';
  const dust=document.getElementById('cartePreviewDust');
  if(dust){const n=cfg.particles?cfg.particleCount:0;
    if(dust.childElementCount!==n){dust.replaceChildren();
      for(let i=0;i<n;i++){const p=document.createElement('i');
        p.style.left=(6+Math.random()*88)+'%';p.style.top=(8+Math.random()*84)+'%';
        const s=3+Math.random()*4;p.style.width=s+'px';p.style.height=s+'px';dust.appendChild(p)}}}
}
function renderCarteSettings(){
  const cfg=carteCfg();siteSettings.carte=cfg;
  document.querySelectorAll('[data-carte]').forEach(inp=>{
    const k=inp.dataset.carte;
    if(inp.type==='checkbox')inp.checked=Boolean(cfg[k]);else inp.value=cfg[k];
  });
  document.querySelectorAll('[data-carte-out]').forEach(o=>{
    const k=o.dataset.carteOut;o.textContent=carteFmt[k]?carteFmt[k](cfg[k]):String(cfg[k]);
  });
  renderCartePreview(cfg);
  renderCarteWorkRarity();
}
function scheduleCarteSave(){
  clearTimeout(carteSaveTimer);
  const st=document.getElementById('carteStatus');if(st)st.textContent='Salvataggio…';
  carteSaveTimer=setTimeout(async()=>{
    const cfg=cleanCarte(siteSettings.carte);
    const ok=await persistSitePayload({...siteSettings,carte:cfg},'Impostazioni carte salvate.');
    if(ok){carteLastSaved=cfg;if(st)st.textContent='Salvato.'}
    else if(carteLastSaved){siteSettings.carte=carteLastSaved;window.fzApplyCarte?.();renderCarteSettings();
      if(st)st.textContent='Salvataggio non riuscito: valori precedenti ripristinati.'}
  },700);
}
document.querySelectorAll('[data-carte]').forEach(inp=>{
  inp.addEventListener('input',()=>{
    if(!canEdit())return;
    if(!carteLastSaved)carteLastSaved=carteCfg();
    const cfg=carteCfg(),k=inp.dataset.carte;
    cfg[k]=inp.type==='checkbox'?inp.checked:Number(inp.value);
    siteSettings.carte=cleanCarte(cfg);
    window.fzApplyCarte?.();renderCarteSettings();scheduleCarteSave();
  });
});
document.getElementById('carteReset')?.addEventListener('click',()=>{
  if(!canEdit())return;
  if(!carteLastSaved)carteLastSaved=carteCfg();
  siteSettings.carte={...defaultSiteSettings.carte,rarityByWork:{}};
  window.fzApplyCarte?.();renderCarteSettings();scheduleCarteSave();
});

/* --- Carte: rarita' per singola opera, dentro il pannello Carte.
   Automatica = soglie categoria; scelta manuale salvata in
   site_settings.carte.rarityByWork[workId] (merge-safe, debounce). --- */
let carteWorkQuery='';
function carteAutoRarity(w,cfg){
  const counts={};works.forEach(x=>{const c=workCategoryId(x);counts[c]=(counts[c]||0)+1});
  const vals=Object.values(counts),mine=counts[workCategoryId(w)]||99;
  const legendTh=cfg.legendMax>0?cfg.legendMax:(vals.length>1?Math.min(...vals):-1);
  if(mine<=legendTh)return'legend';
  const rareTh=cfg.rareMax>0?cfg.rareMax:(vals.length>1?Math.max(...vals)-1:-1);
  return mine<=rareTh?'rare':'common';
}
const CARTE_RARITY_LABEL={legend:'★★★ Leggendaria',rare:'★★ Rara',common:'★ Comune'};
function renderCarteWorkRarity(){
  const list=document.getElementById('carteWorkList');if(!list)return;
  const cfg=carteCfg(),q=carteWorkQuery.trim().toLowerCase();
  const pool=works.filter(w=>w&&w.id&&w.src&&!isVideoSrc(w.src));
  const shown=q?pool.filter(w=>String(w.title||'').toLowerCase().includes(q)):pool;
  const manualCount=pool.filter(w=>cfg.rarityByWork[w.id]).length;
  const count=document.getElementById('carteWorkCount');
  if(count)count.textContent=shown.length+' opere'+(manualCount?' · '+manualCount+' manuali':'');
  list.replaceChildren();
  if(!shown.length){const e=document.createElement('p');e.className='carte-note';
    e.textContent=pool.length?'Nessuna opera trovata.':'Nessuna opera ancora.';list.appendChild(e);return}
  shown.forEach(w=>{
    const row=document.createElement('div');row.className='carte-work-row';
    const img=document.createElement('img');img.src=thumbFor(w);img.alt='';img.loading='lazy';img.decoding='async';
    const meta=document.createElement('div');meta.className='carte-work-meta';
    const title=document.createElement('span');title.className='carte-work-title';title.textContent=w.title||'Senza titolo';
    const cat=(categories.find(x=>x.id===workCategoryId(w))||{}).name||'';
    const auto=carteAutoRarity(w,cfg),manual=cfg.rarityByWork[w.id]||'';
    const sub=document.createElement('span');sub.className='carte-work-sub';
    sub.textContent=(cat?cat+' · ':'')+(manual?'Manuale':'Automatica: '+CARTE_RARITY_LABEL[auto]);
    meta.append(title,sub);
    const sel=document.createElement('select');sel.className='carte-work-select';
    sel.setAttribute('aria-label','Rarità di '+(w.title||'opera'));
    [['','Automatica'],['legend','★★★ Leggendaria'],['rare','★★ Rara'],['common','★ Comune']]
      .forEach(([v,label])=>{const o=document.createElement('option');o.value=v;o.textContent=label;sel.appendChild(o)});
    sel.value=manual;row.dataset.rarity=manual||auto;
    sel.addEventListener('change',()=>{
      if(!canEdit())return;
      if(!carteLastSaved)carteLastSaved=carteCfg();
      const next=carteCfg();
      if(sel.value)next.rarityByWork[w.id]=sel.value;else delete next.rarityByWork[w.id];
      siteSettings.carte=cleanCarte(next);
      window.fzApplyCarte?.();renderCarteWorkRarity();scheduleCarteSave();
    });
    row.append(img,meta,sel);list.appendChild(row);
  });
}
(function buildCarteWorkRarity(){
  const pane=document.querySelector('[data-site-subpane="carte"] .settings-group');if(!pane)return;
  const wrap=document.createElement('div');wrap.className='carte-works';
  const head=document.createElement('div');head.className='carte-works-head';
  const h=document.createElement('span');h.textContent='Rarità per opera';
  const count=document.createElement('span');count.id='carteWorkCount';count.className='carte-work-count';
  head.append(h,count);
  const note=document.createElement('p');note.className='carte-note';
  note.textContent='Scegli la rarità di ogni foto. Automatica usa le soglie qui sopra; la scelta manuale vince sempre.';
  const search=document.createElement('input');search.type='search';search.id='carteWorkSearch';
  search.placeholder='Cerca un’opera…';search.setAttribute('aria-label','Cerca un’opera');
  search.addEventListener('input',()=>{carteWorkQuery=search.value;renderCarteWorkRarity()});
  const list=document.createElement('div');list.id='carteWorkList';list.className='carte-work-list';
  wrap.append(head,note,search,list);
  const bar=pane.querySelector('.settings-save-bar');
  if(bar)pane.insertBefore(wrap,bar);else pane.appendChild(wrap);
})();

document.getElementById('carteTry')?.addEventListener('click',()=>{
  if(!canEdit())return;
  closeManagerPanel();document.getElementById('drawBtn')?.click();
});

function syncFormToSiteSettings(form){
  const v=Object.fromEntries(new FormData(form));
  CONTENT_KEYS.forEach(k=>{if(v[k]!==undefined)siteSettings[k]=String(v[k])});
  if([2,3,4].includes(+v.columns))siteSettings.columns=+v.columns;
  if([960,1120,1320].includes(+v.maxWidth))siteSettings.maxWidth=+v.maxWidth;
  COLOR_KEYS.forEach(k=>{if(isHex(v[k]))siteSettings[k]=v[k]});
}

function previewActiveSiteForm(){
  syncFormToSiteSettings(document.getElementById('siteSettingsForm'));
  fzCacheSettings(siteSettings);
  applySiteSettings();
  setEditorStatus('Anteprima aggiornata dal vivo. Clicca “Salva tutto il sito” per renderla permanente.');
}

function exportSiteSettingsJson(){
  syncFormToSiteSettings(document.getElementById('siteSettingsForm'));
  const backup={exportedAt:new Date().toISOString(),settings:siteSettings,works,categories};
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='fernanz-portfolio-backup.json';a.click();
  URL.revokeObjectURL(url);
  setEditorStatus('Backup completo esportato (impostazioni, opere e categorie).');
}

const importFileInput=document.getElementById('importSettingsFile');
document.querySelectorAll('[data-site-action]').forEach(btn=>{
  btn.onclick=()=>{
    const act=btn.dataset.siteAction;
    if(act==='preview')previewActiveSiteForm();
    else if(act==='export')exportSiteSettingsJson();
    else if(act==='import')importFileInput?.click();
    else if(act==='save')document.getElementById('siteSettingsForm')?.requestSubmit();
  };
});

document.getElementById('resetContentDefaults')?.addEventListener('click',()=>{
  const form=document.getElementById('siteSettingsForm');
  CONTENT_KEYS.forEach(k=>{siteSettings[k]=defaultSiteSettings[k];if(form.elements.namedItem(k))form.elements.namedItem(k).value=defaultSiteSettings[k]});
  applySiteSettings();
  setEditorStatus('Testi e contatti riportati ai valori predefiniti (non ancora salvati).');
});

document.querySelectorAll('[data-palette]').forEach(btn=>{
  btn.onclick=()=>{
    const p=COLOR_PRESETS[btn.dataset.palette];if(!p)return;
    const form=document.getElementById('siteSettingsForm');
    Object.entries(p).forEach(([k,v])=>{siteSettings[k]=v;if(form.elements.namedItem(k))form.elements.namedItem(k).value=v});
    applySiteSettings();
    setEditorStatus(`Palette “${btn.textContent}” applicata in anteprima.`);
  };
});

document.getElementById('resetAppearanceDefaults')?.addEventListener('click',()=>{
  const form=document.getElementById('siteSettingsForm');
  APPEARANCE_KEYS.forEach(k=>{siteSettings[k]=defaultSiteSettings[k];if(form.elements.namedItem(k))form.elements.namedItem(k).value=String(defaultSiteSettings[k])});
  siteSettings.pageBg={...defaultSiteSettings.pageBg};
  applySiteSettings();
  setEditorStatus('Griglia e colori ripristinati ai valori predefiniti (non ancora salvati).');
});

importFileInput?.addEventListener('change',async()=>{
  const f=importFileInput.files?.[0];importFileInput.value='';if(!f)return;
  try{
    const parsed=JSON.parse(await f.text());
    if(!parsed||typeof parsed!=='object')throw new Error('File JSON non valido.');
    hydrateSiteSettings(parsed.settings&&typeof parsed.settings==='object'?parsed.settings:parsed);
    renderSiteSettingsForm();
    setEditorStatus('Backup JSON importato. Clicca “Salva tutto il sito” per salvarlo su Supabase.');
  }catch(err){setEditorStatus(`Importazione JSON non riuscita: ${err.message}`)}
});

document.querySelectorAll('[data-block-vis]').forEach(btn=>{
  btn.onclick=()=>{
    const show=btn.dataset.blockVis==='show';
    (siteSettings.blocks||[]).forEach(b=>{b.visible=show});
    renderBlockEditor();renderBlockPreview();
    setEditorStatus(show?'Tutte le finestre impostate su visibili.':'Tutte le finestre impostate su nascoste.');
  };
});

document.getElementById('clearAllBlocks')?.addEventListener('click',()=>{
  if(!(siteSettings.blocks||[]).length||!confirm('Rimuovere tutte le finestre personalizzate?'))return;
  siteSettings.blocks=[];renderBlockEditor();renderBlockPreview();
  setEditorStatus('Finestre svuotate (ricordati di salvare).');
});

function renderBlockEditor(){
  const list=document.getElementById('blockList');
  list.replaceChildren();
  const blocks=Array.isArray(siteSettings.blocks)?siteSettings.blocks:[];
  const makeField=(labelTxt,type,key,val,wide=false)=>{
    const l=document.createElement('label');l.className=`editor-field${wide?' block-wide':''}`;l.textContent=labelTxt;
    const inp=document.createElement(type==='textarea'?'textarea':'input');
    if(type==='text'||type==='url')inp.type=type;
    inp.value=val||'';inp.maxLength=key==='body'?2000:500;
    if(type==='textarea')inp.rows=3;
    inp.dataset.blockField=key;l.appendChild(inp);return l;
  };
  blocks.forEach((b,i)=>{
    const card=document.createElement('div');card.className=`block-card${b.visible===false?' is-hidden':''}`;
    const fields=document.createElement('div');fields.className='block-fields';
    const typeLbl=document.createElement('label');typeLbl.className='editor-field';typeLbl.textContent='Tipo finestra';
    const typeSel=document.createElement('select');typeSel.dataset.blockField='type';
    [['text','Testo'],['image','Immagine'],['video','Video'],['button','Pulsante'],['link','Link / Embed']].forEach(([v,t])=>typeSel.add(new Option(t,v)));
    typeSel.value=['text','image','video','button','link'].includes(b.type)?b.type:'text';typeLbl.appendChild(typeSel);

    const makeUpload=(lblTxt,accept,onFile)=>{
      const l=document.createElement('label');l.className='editor-field block-wide';l.textContent=lblTxt;
      const inp=document.createElement('input');inp.type='file';inp.accept=accept;
      inp.onchange=async()=>{
        if(!inp.files[0])return;
        try{inp.disabled=true;await onFile(inp.files[0]);renderBlockEditor();renderBlockPreview()}
        catch(err){setEditorStatus(`Caricamento non riuscito: ${err.message}`)}
        finally{inp.disabled=false}
      };
      l.appendChild(inp);return l;
    };

    const layLbl=document.createElement('label');layLbl.className='editor-field';layLbl.textContent='Posizione immagine/video';
    const laySel=document.createElement('select');laySel.dataset.blockField='layout';
    [['right','Destra'],['left','Sinistra'],['reverse','In alto/sinistra invertita']].forEach(([v,t])=>laySel.add(new Option(t,v)));
    laySel.value=b.layout||'right';layLbl.appendChild(laySel);

    fields.append(
      typeLbl,
      makeField('Titolo','text','title',b.title),
      makeField('Testo','textarea','body',b.body,true),
      makeField('URL immagine','url','imageUrl',b.imageUrl,true),
      makeField('URL video YouTube, Vimeo o MP4','url','videoUrl',b.videoUrl,true),
      makeField('URL esterno o Embed (YouTube, Vimeo, link)','url','embedUrl',b.embedUrl,true),
      makeField('Etichetta pulsante','text','buttonLabel',b.buttonLabel),
      makeField('Link pulsante','url','buttonUrl',b.buttonUrl),
      makeUpload('Oppure carica un’immagine','image/jpeg,image/png,image/webp,image/gif',async f=>{const u=await uploadImage(f);b.imageUrl=u.src;setEditorStatus('Immagine della finestra caricata. Ricordati di salvare il sito.')}),
      makeUpload('Oppure carica un file video (MP4, WebM, MOV)','video/*,.mov,.m4v,.mp4,.webm',async f=>{const u=await uploadMediaFile(f);b.type='video';b.videoUrl=u.src;setEditorStatus('File video caricato. Ricordati di salvare il sito.')}),
      layLbl
    );

    const actions=document.createElement('div');actions.className='block-actions';
    const mkAct=(txt,fn,dis=false,danger=false)=>{const btn=document.createElement('button');btn.type='button';btn.className=`editor-button${danger?' danger':''}`;btn.textContent=txt;btn.disabled=dis;btn.onclick=fn;return btn};
    actions.append(
      mkAct(b.visible!==false?'Visibile':'Nascosta',()=>{b.visible=b.visible===false;renderBlockEditor();renderBlockPreview()}),
      mkAct(b.page?'Pagina ✓':'Rendi pagina',()=>{b.page=!b.page;renderBlockEditor();renderBlockPreview();syncCatViewFromHash()}),
      ...(b.page?[mkAct('Apri pagina',()=>{location.hash='#pagina/'+encodeURIComponent(b.id)})]:[]),
      mkAct('Duplica',()=>{blocks.splice(i+1,0,{...b,id:blockId()});renderBlockEditor();renderBlockPreview()}),
      mkAct('Su',()=>{[blocks[i-1],blocks[i]]=[blocks[i],blocks[i-1]];renderBlockEditor();renderBlockPreview()},i===0),
      mkAct('Giù',()=>{[blocks[i],blocks[i+1]]=[blocks[i+1],blocks[i]];renderBlockEditor();renderBlockPreview()},i===blocks.length-1),
      mkAct('Elimina',()=>{if(confirm('Eliminare questa finestra dal sito?')){blocks.splice(i,1);renderBlockEditor();renderBlockPreview()}},false,true)
    );

    const onEdit=ev=>{const k=ev.target.dataset.blockField;if(!k)return;b[k]=ev.target.value;if(k==='visible')card.classList.toggle('is-hidden',b.visible===false);renderBlockPreview()};
    card.oninput=onEdit;card.onchange=onEdit;
    card.append(fields,actions);list.appendChild(card);
  });
}

/* Ultima versione nota dal database: al salvataggio si rilegge la
   versione corrente e si applicano solo le chiavi davvero cambiate
   in locale, così un salvataggio non sovrascrive modifiche recenti
   (evidenza, sfondo, miniature, cestino…) fatte altrove. */

async function loadUsers(){
  if(currentRole!=='admin')return;
  const list=document.getElementById('userList');
  const {data,error}=await supabaseClient.from('site_users').select('id,email,role').order('email');
  if(error){setEditorStatus(`Impossibile caricare gli utenti: ${error.message}`);return}
  list.replaceChildren();
  data.forEach(p=>{
    const row=document.createElement('div');row.className='user-row';
    const idn=document.createElement('span');idn.textContent=p.email||'Email non disponibile';
    if(p.id===currentUser.id){const s=document.createElement('small');s.textContent='Il tuo account';idn.appendChild(s)}
    const sel=document.createElement('select');sel.setAttribute('aria-label',`Ruolo per ${p.email}`);
    [['viewer','Solo visualizzazione'],['editor','Può modificare'],['admin','Amministratore']].forEach(([r,l])=>sel.add(new Option(l,r)));
    sel.value=p.role;sel.disabled=p.id===currentUser.id;
    sel.onchange=async()=>{
      const nr=sel.value;sel.disabled=true;
      const {error:re}=await supabaseClient.rpc('set_site_user_role',{target_user_id:p.id,new_role:nr});
      sel.disabled=p.id===currentUser.id;
      if(re){sel.value=p.role;setEditorStatus(`Modifica ruolo non riuscita: ${re.message}`);return}
      p.role=nr;setEditorStatus(`Ruolo aggiornato per ${p.email}.`);
    };
    row.append(idn,sel);list.appendChild(row);
  });
}

/* --- Categorie & Opere --- */
const nextNumberedTag=(catId,exceptId=null)=>{
  const nums=works.filter(w=>w.id!==exceptId&&workCategoryId(w)===catId).map(w=>numberFromTag(w.tag)||0);
  return '#'+String(Math.max(0,...nums)+1).padStart(2,'0');
};
const numberedTag=(catId,val,exceptId=null)=>{
  const n=val.trim()?Number(val.trim()):Number(nextNumberedTag(catId,exceptId).slice(1));
  if(!Number.isInteger(n)||n<1||n>9999)throw new Error('Il numero deve essere tra 1 e 9999.');
  if(works.some(w=>w.id!==exceptId&&workCategoryId(w)===catId&&numberFromTag(w.tag)===n)){
    throw new Error(`Il numero #${String(n).padStart(2,'0')} è già utilizzato nella categoria selezionata.`);
  }
  return '#'+String(n).padStart(2,'0');
};
const tagForWork=(catId,numVal,exceptId=null)=>catId==='study'&&!numVal.trim()?'Study':numberedTag(catId,numVal,exceptId);

function populateCategorySelect(select,selected,includeAll=false){
  select.replaceChildren();
  if(includeAll){const a=document.createElement('option');a.value='all';a.textContent='Tutte le categorie';select.appendChild(a)}
  categories.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.name;select.appendChild(o)});
  select.value=categories.some(c=>c.id===selected)?selected:(includeAll?'all':categories[0]?.id||'');
}

function renderCategorySelect(){
  const s=document.getElementById('newCategory'),f=document.getElementById('workFilterCategory'),b=document.getElementById('bulkTargetCategory');
  populateCategorySelect(s,s.value||categories[0]?.id||'');
  if(f)populateCategorySelect(f,f.value||'all',true);
  if(b)populateCategorySelect(b,b.value||categories[0]?.id||'');
}

async function createCategoryByName(rawName){
  const name=String(rawName||'').trim();
  if(!name){setEditorStatus('Il nome della categoria non può essere vuoto.');return false}
  if(categories.some(c=>c.name.toLocaleLowerCase()===name.toLocaleLowerCase())){setEditorStatus('Esiste già una categoria con questo nome.');return false}
  const cat={id:crypto.randomUUID(),name,position:Math.max(-1,...categories.map(c=>c.position))+1,is_system:false};
  if(supabaseClient){
    const res=await supabaseClient.from('categories').insert(cat).select().single();
    if(res.error){setEditorStatus(`Aggiunta categoria non riuscita: ${res.error.message}`);return false}
    categories.push({...res.data});
  }else{categories.push(cat)}
  categories.sort((a,b)=>a.position-b.position);
  renderCategoryEditor();renderEditor();renderGallery();
  setEditorStatus(`Categoria “${name}” aggiunta.`);return true;
}

document.querySelectorAll('[data-quick-cat]').forEach(b=>{b.onclick=()=>createCategoryByName(b.dataset.quickCat)});

function renderCategoryEditor(){
  renderCategorySelect();
  syncStudioCounters();
  const list=document.getElementById('categoryList');list.replaceChildren();
  categories.forEach(c=>{
    const cnt=works.filter(w=>workCategoryId(w)===c.id).length;
    const row=document.createElement('div');row.className='category-row';
    const nameIn=document.createElement('input');nameIn.type='text';nameIn.maxLength=40;nameIn.value=c.name;nameIn.setAttribute('aria-label',`Nome categoria ${c.name}`);
    const badge=document.createElement('span');badge.className='category-count';badge.textContent=`${cnt} ${cnt===1?'opera':'opere'}`;
    const save=document.createElement('button');save.type='button';save.className='editor-button';save.textContent='Salva';
    save.onclick=async()=>{
      const name=nameIn.value.trim();
      if(!name){setEditorStatus('Il nome della categoria non può essere vuoto.');return}
      if(categories.some(x=>x.id!==c.id&&x.name.toLocaleLowerCase()===name.toLocaleLowerCase())){setEditorStatus('Esiste già una categoria con questo nome.');return}
      if(supabaseClient){
        const res=await supabaseClient.from('categories').update({name}).eq('id',c.id).select().single();
        if(res.error){setEditorStatus(`Modifica categoria non riuscita: ${res.error.message}`);return}
      }
      categories=categories.map(x=>x.id===c.id?{...x,name}:x);
      renderCategoryEditor();renderEditor();renderGallery();setEditorStatus('Categoria aggiornata.');
    };
    const del=document.createElement('button');del.type='button';del.className='editor-button danger';del.textContent='Elimina';
    del.disabled=c.is_system;del.title=c.is_system?'Le categorie predefinite non si possono eliminare':'';
    del.onclick=async()=>{
      if(c.is_system)return;
      if(works.some(w=>w.category===c.id)){setEditorStatus('Sposta prima le immagini in un’altra categoria, poi potrai eliminarla.');return}
      if(!confirm(`Eliminare la categoria “${c.name}”?`))return;
      if(supabaseClient){const {error}=await supabaseClient.from('categories').delete().eq('id',c.id);if(error){setEditorStatus(`Eliminazione categoria non riuscita: ${error.message}`);return}}
      categories=categories.filter(x=>x.id!==c.id);
      renderCategoryEditor();renderEditor();renderGallery();setEditorStatus('Categoria eliminata.');
    };
    const introIn=document.createElement('input');introIn.type='text';introIn.maxLength=240;introIn.placeholder='Introduzione (una riga)';introIn.value=(siteSettings.catIntros&&siteSettings.catIntros[c.id])||'';introIn.setAttribute('aria-label',`Introduzione categoria ${c.name}`);
    introIn.onchange=async()=>{siteSettings.catIntros={...(siteSettings.catIntros||{}),[c.id]:introIn.value.trim()};await persistSitePayload({...siteSettings},'Introduzione categoria salvata.');renderGallery()};
    row.append(nameIn,introIn,badge,save,del);list.appendChild(row);
  });
}

document.getElementById('categoryForm').onsubmit=async e=>{
  e.preventDefault();
  const nameIn=document.getElementById('categoryName');
  if(await createCategoryByName(nameIn.value))e.currentTarget.reset();
};

document.getElementById('suggestNumberBtn')?.addEventListener('click',()=>{
  const nextTag=nextNumberedTag(document.getElementById('newCategory')?.value||'num');
  const numIn=document.getElementById('newNumber');
  if(numIn)numIn.value=String(Number(nextTag.slice(1)));
});

function syncUploadPreview(){
  const imgIn=document.getElementById('newImage'),titleIn=document.getElementById('newTitle'),prev=document.getElementById('uploadPreview'),hint=document.getElementById('uploadTitlePreview');
  const files=[...(imgIn?.files||[])];
  if(prev){
    prev.replaceChildren();
    files.slice(0,8).forEach(f=>{const u=URL.createObjectURL(f);
      if(isVideoFile(f)){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.title=f.name;v.addEventListener('loadedmetadata',()=>{try{v.currentTime=Math.min(.1,(v.duration||1)/2)}catch{}},{once:true});v.src=u;prev.appendChild(v)}
      else{const im=new Image();im.alt=f.name;im.src=u;im.onload=()=>URL.revokeObjectURL(u);prev.appendChild(im)}});
  }
  if(hint){
    if(!files.length){hint.textContent='';return}
    hint.textContent=files.length===1?`Titolo: ${titleIn?.value.trim()||(files[0].name.replace(/\.[^.]+$/,'').trim()||'Immagine')}`:`${files.length} file selezionati: useranno i rispettivi nomi file`;
  }
}
document.getElementById('newImage')?.addEventListener('change',syncUploadPreview);
document.getElementById('newTitle')?.addEventListener('input',syncUploadPreview);

document.querySelectorAll('[data-pick-file]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.pickFile)?.click()));
const dropzone=document.getElementById('nwDropzone');
dropzone?.addEventListener('dragover',e=>{e.preventDefault();dropzone.classList.add('is-over')});
dropzone?.addEventListener('dragleave',()=>dropzone.classList.remove('is-over'));
dropzone?.addEventListener('drop',e=>{
  e.preventDefault();dropzone.classList.remove('is-over');
  const imgIn=document.getElementById('newImage');
  if(!imgIn||!e.dataTransfer?.files?.length)return;
  const dt=new DataTransfer();
  for(const f of e.dataTransfer.files)dt.items.add(f);
  imgIn.files=dt.files;
  syncUploadPreview();
});

function updateBulkUi(){
  const lbl=document.getElementById('bulkSelectedCount');
  if(lbl)lbl.textContent=`${selectedWorkIds.size} ${selectedWorkIds.size===1?'selezionata':'selezionate'}`;
}

async function quickMoveWorkCategory(workId,targetCatId){
  const i=works.findIndex(w=>w.id===workId);if(i<0)return;
  const cur=works[i];if(workCategoryId(cur)===targetCatId)return;
  const tag=tagForWork(targetCatId,'',cur.id);
  const tCat=categories.find(c=>c.id===targetCatId);
  if(supabaseClient){
    const {data,error}=await supabaseClient.from('works').update({category:targetCatId,tag}).eq('id',cur.id).select('*').single();
    if(error){setEditorStatus(`Spostamento categoria non riuscito: ${error.message}`);renderEditor();return}
    works[i]={...cur,...data,note_tag:data.note_tag??cur.note_tag??''};
  }else{works[i]={...cur,category:targetCatId,tag}}
  renderGallery();renderCategoryEditor();renderEditor();
  setEditorStatus(`“${cur.title}” spostata in “${tCat?.name||targetCatId}”.`);
}

async function reorderWorkToTarget(sourceId,targetId){
  if(!sourceId||!targetId||sourceId===targetId)return;
  const fromIdx=works.findIndex(w=>w.id===sourceId);
  const toIdx=works.findIndex(w=>w.id===targetId);
  if(fromIdx<0||toIdx<0)return;
  const reordered=[...works];
  const [moved]=reordered.splice(fromIdx,1);
  reordered.splice(toIdx,0,moved);
  const updatedList=reordered.map((w,pos)=>({...w,position:pos}));

  if(supabaseClient){
    const changed=updatedList.filter(w=>{
      const orig=works.find(x=>x.id===w.id);
      return !orig||orig.position!==w.position;
    });
    for(const item of changed){
      const {error}=await supabaseClient.from('works').update({position:item.position}).eq('id',item.id);
      if(error){setEditorStatus(`Riordino non riuscito: ${error.message}`);return}
    }
  }
  works=updatedList;
  renderGallery();renderEditor();
  setEditorStatus(`Posizione aggiornata per “${moved.title}” (nuovo ordine #${toIdx+1}).`);
}

function attachWorkRowDrag(grip,row,itemsBox){
  grip.onpointerdown=e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    e.stopPropagation();
    const sourceId=row.dataset.workId;
    const rows=[...itemsBox.querySelectorAll('.nw-item')];
    const sx=e.clientX,sy=e.clientY;
    let active=false,dropTarget=null;

    const clearMarkers=()=>rows.forEach(r=>r.classList.remove('dragging-row','drop-target-above','drop-target-below'));
    const onMove=m=>{
      if(!active&&Math.hypot(m.clientX-sx,m.clientY-sy)<4)return;
      if(!active){active=true;row.classList.add('dragging-row')}
      rows.forEach(r=>r.classList.remove('drop-target-above','drop-target-below'));
      dropTarget=null;
      for(const r of rows){
        if(r===row)continue;
        const rect=r.getBoundingClientRect();
        if(m.clientY>=rect.top-6&&m.clientY<=rect.bottom+6){
          dropTarget=r;
          const after=m.clientY>rect.top+rect.height/2;
          r.classList.add(after?'drop-target-below':'drop-target-above');
          break;
        }
      }
    };
    const onUp=()=>{
      window.removeEventListener('pointermove',onMove);
      window.removeEventListener('pointerup',onUp);
      window.removeEventListener('pointercancel',onUp);
      clearMarkers();
      if(active&&dropTarget){
        reorderWorkToTarget(sourceId,dropTarget.dataset.workId);
      }
    };
    window.addEventListener('pointermove',onMove);
    window.addEventListener('pointerup',onUp);
    window.addEventListener('pointercancel',onUp);
  };
}

function buildWorkRow(work,index,itemsBox){
  const wCat=workCategoryId(work);
  const isOpen=openWorkSettingsIds.has(work.id);
  const card=document.createElement('div');
  card.className=`nw-item${isOpen?' is-settings-open':''}`;
  card.dataset.workId=work.id;

  /* Riga livello compatta stile Procreate: anteprima + info + azioni rapide + pulsante ⚙ */
  const layerRow=document.createElement('div');layerRow.className='nw-layer-row';

  const dragGrip=document.createElement('span');dragGrip.className='row-drag-grip';dragGrip.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1" fill="currentColor" stroke="none"/></svg>';dragGrip.title='Trascina per riordinare';
  attachWorkRowDrag(dragGrip,card,itemsBox);

  const selChk=document.createElement('input');selChk.type='checkbox';selChk.className='work-select-chk';
  selChk.checked=selectedWorkIds.has(work.id);
  selChk.setAttribute('aria-label',`Seleziona ${work.title}`);
  selChk.onchange=()=>{if(selChk.checked)selectedWorkIds.add(work.id);else selectedWorkIds.delete(work.id);updateBulkUi()};

  const img=document.createElement('img');img.className='nw-layer-thumb';img.src=thumbFor(work);img.alt=work.title;img.loading='lazy';

  const info=document.createElement('div');info.className='nw-layer-info';
  const titleEl=document.createElement('div');titleEl.className='nw-layer-title';titleEl.textContent=work.title;
  const subEl=document.createElement('div');subEl.className='nw-layer-sub';
  const badge=document.createElement('span');badge.className='layer-badge';badge.textContent=`#${index+1} · ${work.tag||''}`;
  subEl.appendChild(badge);
  if(work.note_tag){
    const tagSpan=document.createElement('span');tagSpan.textContent=`[${work.note_tag}]`;subEl.appendChild(tagSpan);
  }
  info.append(titleEl,subEl);

  const actions=document.createElement('div');actions.className='nw-layer-actions';
  const upBtn=document.createElement('button');upBtn.type='button';upBtn.className='editor-button';upBtn.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>';upBtn.title='Sposta su';upBtn.disabled=index===0;upBtn.onclick=()=>moveWork(index,-1);
  const dnBtn=document.createElement('button');dnBtn.type='button';dnBtn.className='editor-button';dnBtn.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';dnBtn.title='Sposta giù';dnBtn.disabled=index===works.length-1;dnBtn.onclick=()=>moveWork(index,1);

  const gearBtn=document.createElement('button');
  gearBtn.type='button';
  gearBtn.className=`editor-button nw-gear-btn${isOpen?' is-active':''}`;
  gearBtn.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></svg>';
  gearBtn.title='Impostazioni e modifica opera';
  gearBtn.setAttribute('aria-label',`Impostazioni per ${work.title}`);
  gearBtn.setAttribute('aria-expanded',String(isOpen));
  gearBtn.onclick=()=>{
    const nowOpen=!openWorkSettingsIds.has(work.id);
    if(nowOpen)openWorkSettingsIds.add(work.id);else openWorkSettingsIds.delete(work.id);
    card.classList.toggle('is-settings-open',nowOpen);
    gearBtn.classList.toggle('is-active',nowOpen);
    gearBtn.setAttribute('aria-expanded',String(nowOpen));
  };

  const delBtn=document.createElement('button');delBtn.type='button';delBtn.className='editor-button danger';delBtn.textContent='Elimina';
  delBtn.onclick=async()=>{
    if(works.length===1){setEditorStatus('Deve rimanere almeno un’immagine.');return}
    if(!confirm(`Spostare “${work.title}” nel cestino? Potrai ripristinarla.`))return;
    await softDeleteWorks([work]);
  };

  actions.append(upBtn,dnBtn,gearBtn,delBtn);
  layerRow.append(dragGrip,selChk,img,info,actions);

  /* Cassetto impostazioni dettagliate (aperto tramite il pulsante ⚙) */
  const drawer=document.createElement('div');drawer.className='nw-item-drawer';
  const mkLbl=(txt,ctrl,span2=false)=>{const l=document.createElement('label');l.className=`editor-field${span2?' nw-span2':''}`;l.textContent=txt;l.appendChild(ctrl);return l};
  const titleIn=document.createElement('input');titleIn.type='text';titleIn.maxLength=120;titleIn.value=work.title;
  const catSel=document.createElement('select');populateCategorySelect(catSel,wCat);
  const numIn=document.createElement('input');numIn.type='number';numIn.min='1';numIn.max='9999';numIn.step='1';numIn.inputmode='numeric';numIn.value=numberFromTag(work.tag)||'';
  const saveNumBtn=document.createElement('button');saveNumBtn.type='button';saveNumBtn.className='editor-button';saveNumBtn.textContent='Num';saveNumBtn.title='Salva solo il numero';
  const numBox=document.createElement('span');numBox.className='inline-input-btn';numBox.append(numIn,saveNumBtn);
  const noteIn=document.createElement('input');noteIn.type='text';noteIn.maxLength=80;noteIn.value=work.note_tag||'';
  const descIn=document.createElement('textarea');descIn.maxLength=1000;descIn.rows=2;descIn.value=work.description||'';
  const fileIn=document.createElement('input');fileIn.type='file';fileIn.accept=FZ_VIDEO_ACCEPT;

  const saveBtn=document.createElement('button');saveBtn.type='button';saveBtn.className='editor-button primary';saveBtn.textContent='Salva modifiche';
  const closeDrawerBtn=document.createElement('button');closeDrawerBtn.type='button';closeDrawerBtn.className='editor-button';closeDrawerBtn.textContent='Chiudi';
  closeDrawerBtn.onclick=()=>{openWorkSettingsIds.delete(work.id);card.classList.remove('is-settings-open');gearBtn.classList.remove('is-active');gearBtn.setAttribute('aria-expanded','false')};

  /* Maturità: anno, riflessione, processo */
  const wm=metaFor(work);
  const annoIn=document.createElement('input');annoIn.type='text';annoIn.maxLength=30;annoIn.placeholder='es. 2024/25 · 4ª';annoIn.value=wm.anno||'';
  const rifIsp=document.createElement('textarea');rifIsp.maxLength=1500;rifIsp.rows=2;rifIsp.value=wm.riflessione.ispirazione||'';
  const rifTec=document.createElement('textarea');rifTec.maxLength=1500;rifTec.rows=2;rifTec.value=wm.riflessione.tecnica||'';
  const rifImp=document.createElement('textarea');rifImp.maxLength=1500;rifImp.rows=2;rifImp.value=wm.riflessione.imparato||'';
  const procBox=document.createElement('div');procBox.className='proc-editor nw-span2';
  const procTitle=document.createElement('div');procTitle.className='proc-editor-title';procTitle.textContent='Processo — foto delle fasi (bozza → opera finita)';
  const procList=document.createElement('div');procList.className='proc-editor-list';
  const renderProcList=()=>{
    procList.replaceChildren();
    const steps=metaFor(work).process;
    if(!steps.length){const p=document.createElement('p');p.className='editor-status';p.textContent='Nessuna foto di processo. Aggiungile qui sotto: si vedranno aprendo l’opera.';procList.appendChild(p)}
    steps.forEach((step,si)=>{
      const row=document.createElement('div');row.className='proc-editor-row';
      const im=document.createElement('img');im.src=thumbSrc(step.src);im.alt='';im.loading='lazy';
      const cap=document.createElement('input');cap.type='text';cap.maxLength=200;cap.placeholder=`Fase ${si+1} — didascalia (facoltativa)`;cap.value=step.caption||'';
      cap.onchange=async()=>{const m=metaFor(work);m.process[si].caption=cap.value.trim();await saveWorkMeta(work.id,m,'Didascalia processo salvata.')};
      const mkB=(txt,title,fn)=>{const b=document.createElement('button');b.type='button';b.className='editor-button';b.textContent=txt;b.title=title;b.onclick=fn;return b};
      const move=async d=>{const m=metaFor(work);const j=si+d;if(j<0||j>=m.process.length)return;[m.process[si],m.process[j]]=[m.process[j],m.process[si]];await saveWorkMeta(work.id,m,'Ordine processo salvato.');renderEditor()};
      row.append(im,cap,mkB('↑','Sposta prima',()=>move(-1)),mkB('↓','Sposta dopo',()=>move(1)),
        mkB('✕','Elimina foto processo',async()=>{if(!confirm('Eliminare questa foto del processo?'))return;
          const m=metaFor(work);const [gone]=m.process.splice(si,1);await saveWorkMeta(work.id,m,'Foto processo eliminata.');
          window.fzStoragePathsForSrc(gone.src).then(ps=>{if(ps.length&&supabaseClient)supabaseClient.storage.from('gallery').remove(ps).catch(()=>{})});
          renderEditor()}));
      procList.appendChild(row);
    });
  };
  renderProcList();
  const procFile=document.createElement('input');procFile.type='file';procFile.accept=FZ_VIDEO_ACCEPT;procFile.multiple=true;
  const procAdd=document.createElement('button');procAdd.type='button';procAdd.className='editor-button primary';procAdd.textContent='Aggiungi foto / video processo';
  procAdd.onclick=async()=>{
    const files=[...procFile.files];
    if(!files.length){rowStatus.textContent='Scegli prima le foto o i video del processo.';procFile.focus();return}
    procAdd.disabled=true;
    try{
      const m=metaFor(work);
      const res=await fzPool(files,3,f=>uploadImage(f),(d,t)=>{rowStatus.textContent=`Caricamento processo ${d} di ${t}…`});
      const bad=res.find(r=>!r.ok);if(bad)throw bad.error;
      res.forEach(r=>m.process.push({src:r.value.src,caption:''}));
      await saveWorkMeta(work.id,m,'Foto del processo aggiunte.');
      procFile.value='';renderGallery();renderEditor();
      const st2=workList.querySelector(`[data-work-id="${CSS.escape(work.id)}"] .row-status`);
      if(st2)st2.textContent='Foto del processo aggiunte.';
    }catch(err){rowStatus.textContent=`Processo non caricato: ${err.message}`}
    finally{procAdd.disabled=false}
  };
  const procAddRow=document.createElement('div');procAddRow.className='proc-add-row';procAddRow.append(procFile,procAdd);
  procBox.append(procTitle,procList,procAddRow);

  /* Punti di annotazione: tocca l'immagine per aggiungere una nota */
  const hotBox=document.createElement('div');hotBox.className='proc-editor nw-span2';
  const hotTitle=document.createElement('div');hotTitle.className='proc-editor-title';hotTitle.textContent='Annotazioni — tocca un punto dell’opera per aggiungere una nota (tecnica, luce, composizione)';
  const hotStage=document.createElement('div');hotStage.className='hot-editor-stage';
  const hotImg=document.createElement('img');hotImg.src=thumbFor(work);hotImg.alt=work.title||'';hotImg.loading='lazy';hotImg.draggable=false;
  hotStage.appendChild(hotImg);
  const hotList=document.createElement('div');hotList.className='proc-editor-list';
  const renderHot=()=>{
    hotStage.querySelectorAll('.hot-dot').forEach(d=>d.remove());
    hotList.replaceChildren();
    (metaFor(work).hotspots||[]).forEach((h,hi)=>{
      const d=document.createElement('span');d.className='hot-dot';d.style.left=(h.x*100)+'%';d.style.top=(h.y*100)+'%';d.textContent=hi+1;hotStage.appendChild(d);
      const row=document.createElement('div');row.className='proc-editor-row';
      const t=document.createElement('span');t.className='hot-editor-note';t.textContent=(hi+1)+'. '+h.note;
      const del=document.createElement('button');del.type='button';del.className='editor-button';del.textContent='✕';del.title='Elimina annotazione';
      del.onclick=async()=>{const m=metaFor(work);m.hotspots.splice(hi,1);await saveWorkMeta(work.id,m,'Annotazione eliminata.');renderHot()};
      row.append(t,del);hotList.appendChild(row);
    });
  };
  hotStage.onclick=async e=>{
    const r=hotImg.getBoundingClientRect();if(!r.width)return;
    const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(x<0||x>1||y<0||y>1)return;
    const note=prompt('Nota per questo punto (es. tratteggio, luce, composizione):','');
    if(note===null||!note.trim())return;
    const m=metaFor(work);m.hotspots=[...(m.hotspots||[]),{x,y,note:note.trim().slice(0,240)}].slice(0,12);
    await saveWorkMeta(work.id,m,'Annotazione aggiunta.');renderHot();
  };
  renderHot();
  hotBox.append(hotTitle,hotStage,hotList);

  const drawerBtns=document.createElement('div');drawerBtns.className='nw-item-btns nw-span2';drawerBtns.append(saveBtn,closeDrawerBtn);

  const gridBox=document.createElement('div');gridBox.className='nw-item-grid';
  const rowStatus=document.createElement('p');rowStatus.className='row-status nw-span2';rowStatus.setAttribute('role','status');
  gridBox.append(
    mkLbl('Titolo',titleIn),
    mkLbl('Categoria',catSel),
    mkLbl('Numero',numBox),
    mkLbl('Strumenti / Tag',noteIn),
    mkLbl('Descrizione',descIn,true),
    mkLbl('Anno scolastico / classe',annoIn),
    mkLbl('Riflessione — ispirazione',rifIsp,true),
    mkLbl('Riflessione — tecnica',rifTec,true),
    mkLbl('Riflessione — cosa ho imparato',rifImp,true),
    procBox,
    hotBox,
    mkLbl('Sostituisci file (immagine o video)',fileIn,true),
    drawerBtns,
    rowStatus
  );

  saveNumBtn.onclick=async()=>{
    const prev=works.find(x=>x.id===work.id);if(!prev)return;
    const wi=works.indexOf(prev);
    rowStatus.textContent='Salvataggio numero…';saveNumBtn.disabled=true;
    try{
      const tag=tagForWork(catSel.value,numIn.value,prev.id);
      if(supabaseClient){
        const {data,error}=await supabaseClient.from('works').update({tag,category:catSel.value}).eq('id',prev.id).select('*').single();
        if(error)throw error;
        if(data.tag!==tag)throw new Error('Il database non ha confermato il numero richiesto.');
        works[wi]={...prev,...data};
      }else{
        works[wi]={...prev,tag,category:catSel.value};
      }
      renderGallery();
      numIn.value=numberFromTag(works[wi].tag)||'';
      badge.textContent=`#${wi+1} · ${works[wi].tag||''}`;
      rowStatus.textContent=works[wi].tag==='Study'?'Salvato · Senza numero':`Numero salvato: ${works[wi].tag}`;
      setEditorStatus(`Numero aggiornato per “${works[wi].title}”.`);
    }catch(err){rowStatus.textContent=`Numero non salvato: ${err.message}`;setEditorStatus(`Numero non salvato: ${err.message}`)}
    finally{saveNumBtn.disabled=false}
  };

  saveBtn.onclick=async()=>{
    const newTitle=titleIn.value.trim();
    if(!newTitle){setEditorStatus('Il titolo non può essere vuoto.');return}
    const prev=works.find(x=>x.id===work.id);if(!prev)return;
    const wi=works.indexOf(prev);
    let repPath;
    rowStatus.textContent='Salvataggio modifiche…';
    try{
      const tag=tagForWork(catSel.value,numIn.value,prev.id);
      let src=prev.src;
      if(fileIn.files[0]){const up=await uploadImage(fileIn.files[0]);src=up.src;repPath=up.paths||[up.path]}
      const noteTag=noteIn.value.trim();
      const updated={src,title:newTitle,tag,category:catSel.value,description:descIn.value.trim()};
      if(supabaseClient){
        let res=await supabaseClient.from('works').update({...updated,note_tag:noteTag}).eq('id',prev.id).select().single();
        if(res.error&&/note_tag/i.test(res.error.message||''))res=await supabaseClient.from('works').update(updated).eq('id',prev.id).select().single();
        if(res.error)throw res.error;
        works[wi]={...prev,...res.data,note_tag:res.data.note_tag??noteTag};
      }else{
        works[wi]={...prev,...updated,note_tag:noteTag};
      }
      fileIn.value='';
      const mNow=metaFor(prev);
      await saveWorkMeta(prev.id,{process:mNow.process,hotspots:mNow.hotspots||[],anno:annoIn.value.trim(),
        riflessione:{ispirazione:rifIsp.value.trim(),tecnica:rifTec.value.trim(),imparato:rifImp.value.trim()}},
        'Modifiche, riflessione e anno salvati.');
      renderGallery();renderEditor();
      const statusEl=workList.querySelector(`[data-work-id="${CSS.escape(prev.id)}"] .row-status`);
      if(statusEl)statusEl.textContent='Modifiche salvate.';
      setEditorStatus('Modifiche salvate.');
    }catch(err){
      if(repPath&&supabaseClient)await supabaseClient.storage.from('gallery').remove(Array.isArray(repPath)?repPath:[repPath]);
      rowStatus.textContent=`Non salvato: ${err.message}`;setEditorStatus(`Salvataggio non riuscito: ${err.message}`);return;
    }
    if(repPath&&supabaseClient){
      const oldPaths=await window.fzStoragePathsForSrc(prev.src);
      if(oldPaths.length){const {error}=await supabaseClient.storage.from('gallery').remove(oldPaths);if(error)setEditorStatus(`Modifica salvata; non è stato possibile rimuovere il vecchio file: ${error.message}`)}
    }
  };

  drawer.appendChild(gridBox);
  card.append(layerRow,drawer);
  return card;
}

function getFilteredWorksEntries(){
  const q=(document.getElementById('workSearchInput')?.value||'').trim().toLocaleLowerCase();
  const catF=document.getElementById('workFilterCategory')?.value||'all';
  return works.map((work,index)=>({work,index})).filter(({work})=>{
    if(catF!=='all'&&workCategoryId(work)!==catF)return false;
    return !q||`${work.title||''} ${work.tag||''} ${work.note_tag||''} ${work.description||''}`.toLocaleLowerCase().includes(q);
  });
}


function featuredWorks(){
  const ids=cleanFeaturedIds(siteSettings.featuredIds);
  if(!ids||!ids.length)return works.slice(0,9);
  return ids.map(id=>works.find(w=>w.id===id)).filter(Boolean);
}
async function saveFeatured(ids){
  siteSettings.featuredIds=cleanFeaturedIds(ids);
  renderFeaturedEditor();renderGallery();
  await persistSitePayload({...siteSettings,featuredIds:siteSettings.featuredIds},'Opere in evidenza aggiornate.');
}
function renderFeaturedEditor(){
  const list=document.getElementById('featuredList'),sel=document.getElementById('featuredAddSelect');
  if(!list||!sel)return;
  const cur=featuredWorks(),curIds=cur.map(w=>w.id);
  list.replaceChildren();
  cur.forEach((w,i)=>{
    const row=document.createElement('div');row.className='featured-row';
    const im=document.createElement('img');im.src=thumbFor(w);im.alt='';im.loading='lazy';
    const t=document.createElement('span');t.textContent=w.title||'Opera';
    const mk=(label,title,fn,dis)=>{const b=document.createElement('button');b.type='button';b.className='editor-button';b.innerHTML=label;b.title=title;b.disabled=Boolean(dis);b.onclick=fn;return b};
    row.append(im,t,
      mk('<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>','Sposta su',()=>{const ids=[...curIds];[ids[i-1],ids[i]]=[ids[i],ids[i-1]];saveFeatured(ids)},i===0),
      mk('<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>','Sposta giù',()=>{const ids=[...curIds];[ids[i+1],ids[i]]=[ids[i],ids[i+1]];saveFeatured(ids)},i===cur.length-1),
      mk('<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>','Togli dall\'evidenza',()=>saveFeatured(curIds.filter(id=>id!==w.id))));
    list.appendChild(row);
  });
  sel.replaceChildren();
  works.filter(w=>!curIds.includes(w.id)).forEach(w=>sel.add(new Option(w.title||'Opera',w.id)));
  document.getElementById('featuredAddBtn').disabled=!sel.options.length;
}
document.getElementById('featuredAddBtn')?.addEventListener('click',()=>{
  const id=document.getElementById('featuredAddSelect').value;if(!id)return;
  saveFeatured([...featuredWorks().map(w=>w.id),id]);
});
document.getElementById('featuredUploadBtn')?.addEventListener('click',async()=>{
  const inp=document.getElementById('featuredUploadInput'),st=document.getElementById('featuredStatus');
  const files=[...inp.files];
  if(!files.length){st.textContent='Scegli almeno un\'immagine o un video da caricare.';inp.focus();return}
  const cat=document.getElementById('newCategory').value||categories[0]?.id||'study';
  const newIds=[];const pos0=Math.max(-1,...works.map(x=>x.position))+1;
  const num0=Math.max(0,...works.filter(w=>workCategoryId(w)===cat).map(w=>numberFromTag(w.tag)).filter(Boolean))+1;
  const res=await fzPool(files,3,async(f,i)=>{
    const up=await uploadImage(f);
    const base={id:crypto.randomUUID(),position:pos0+i,src:up.src,
      title:f.name.replace(/\.[^.]+$/,'').trim().slice(0,120)||'Immagine',
      tag:cat==='study'?'Study':numberedTag(cat,String(num0+i)),
      category:cat,description:''};
    let r=await supabaseClient.from('works').insert({...base,note_tag:''}).select().single();
    if(r.error&&/note_tag/i.test(r.error.message||''))r=await supabaseClient.from('works').insert(base).select().single();
    if(r.error)throw r.error;return r.data;
  },(d,t,f)=>{st.textContent=`Caricamento ${d} di ${t}: ${f.name}…`});
  const badF=res.find(r=>!r.ok);
  res.forEach(r=>{if(r.ok){works.push({...r.value,note_tag:r.value.note_tag??''});newIds.push(r.value.id)}});
  if(badF){st.textContent=`Errore: ${badF.error.message}`;if(!newIds.length)return}
  works.sort((x,y)=>x.position-y.position);inp.value='';
  await saveFeatured([...featuredWorks().map(w=>w.id),...newIds]);
  renderEditor();st.textContent='Caricate in evidenza.';
});


/* --- Cestino: eliminazione morbida (originale conservato) --- */
async function softDeleteWorks(list){
  const ids=new Set(list.map(w=>w.id));
  const entries=list.map(w=>({work:{...w},deletedAt:new Date().toISOString()}));
  siteSettings.trash=[...entries,...cleanTrash(siteSettings.trash).filter(e=>!ids.has(e.work.id))].slice(0,100);
  works=works.filter(w=>!ids.has(w.id));
  ids.forEach(id=>{selectedWorkIds.delete(id);openWorkSettingsIds.delete(id)});
  renderGallery();renderCategoryEditor();renderEditor();renderTrash();updateBulkUi();
  const ok=await persistSitePayload({...siteSettings},list.length===1?'Opera spostata nel cestino.':'Opere spostate nel cestino.');
  if(!ok)setEditorStatus('Spostamento nel cestino non salvato sul server: ricarica la pagina per verificare.');
  return ok;
}
function renderTrash(){
  const list=document.getElementById('trashList');if(!list)return;
  const trash=cleanTrash(siteSettings.trash);
  list.replaceChildren();
  if(!trash.length){
    const p=document.createElement('p');p.className='editor-status';
    p.textContent='Il cestino è vuoto. Le opere eliminate finiscono qui e si possono ripristinare.';
    list.appendChild(p);return;
  }
  trash.forEach(entry=>{
    const w=entry.work;
    const row=document.createElement('div');row.className='featured-row';
    const im=document.createElement('img');im.src=thumbFor(w);im.alt='';
    const t=document.createElement('span');t.textContent=w.title||'Opera';
    const restore=document.createElement('button');restore.type='button';restore.className='editor-button';restore.textContent='Ripristina';
    restore.onclick=async()=>{
      siteSettings.trash=cleanTrash(siteSettings.trash).filter(e=>e.work.id!==w.id);
      if(!works.some(x=>x.id===w.id)){works.push({...w});works.sort((a,b)=>(a.position||0)-(b.position||0))}
      renderGallery();renderCategoryEditor();renderEditor();renderTrash();
      await persistSitePayload({...siteSettings},'Opera ripristinata dal cestino.');
    };
    const purge=document.createElement('button');purge.type='button';purge.className='editor-button danger';purge.textContent='Elimina per sempre';
    purge.onclick=async()=>{
      if(!confirm(`Eliminare per sempre “${w.title||'Opera'}”? Il file originale verrà cancellato.`))return;
      try{
        if(supabaseClient){
          const {error}=await supabaseClient.from('works').delete().eq('id',w.id);
          if(error)throw error;
          const paths=[...(await window.fzStoragePathsForSrc(w.src)),storagePath((siteSettings.thumbs||{})[w.src]||'')].filter(Boolean);
          if(paths.length)await supabaseClient.storage.from('gallery').remove(paths);
          if(siteSettings.thumbs)delete siteSettings.thumbs[w.src];
        }
        siteSettings.trash=cleanTrash(siteSettings.trash).filter(e=>e.work.id!==w.id);
        renderTrash();
        await persistSitePayload({...siteSettings},'Opera eliminata definitivamente.');
      }catch(err){setEditorStatus(`Eliminazione definitiva non riuscita: ${err.message}`)}
    };
    row.append(im,t,restore,purge);list.appendChild(row);
  });
}

/* --- Genera miniature mancanti per le opere vecchie --- */
let fzGenThumbsRunning=false;
async function generateMissingThumbs(){
  const btn=document.getElementById('genThumbsBtn'),st=document.getElementById('genThumbsStatus');
  if(fzGenThumbsRunning)return;
  if(!supabaseClient){if(st)st.textContent='Supabase non configurato.';return}
  const thumbs=siteSettings.thumbs||{};
  const missing=works.filter(w=>w.src&&!thumbs[w.src]&&!/\.gif(\?|$)/i.test(w.src)&&!isVideoSrc(w.src));
  if(!missing.length){if(st)st.textContent='Tutte le opere hanno già una miniatura.';return}
  fzGenThumbsRunning=true;if(btn)btn.disabled=true;
  let done=0,failed=0;
  for(const w of missing){
    if(st)st.textContent=`Miniature: ${done+failed+1} di ${missing.length} — ${w.title||'Opera'}…`;
    try{
      const resp=await fetch(w.src);
      if(!resp.ok)throw new Error('HTTP '+resp.status);
      const blob=await resp.blob();
      const tb=await makeThumb(new File([blob],'thumb',{type:blob.type||'image/jpeg'}));
      if(!tb){siteSettings.thumbs={...(siteSettings.thumbs||{}),[w.src]:w.src};done++;continue}
      const base=storagePath(w.src);
      const tpath=base?base.replace(/\.[^.]+$/,'')+'-thumb.webp':crypto.randomUUID()+'-thumb.webp';
      const {error}=await supabaseClient.storage.from('gallery').upload(tpath,tb,{cacheControl:'3600',contentType:'image/webp',upsert:true});
      if(error)throw error;
      const {data}=supabaseClient.storage.from('gallery').getPublicUrl(tpath);
      siteSettings.thumbs={...(siteSettings.thumbs||{}),[w.src]:data.publicUrl};
      done++;if(done%8===0)await persistSitePayload({...siteSettings},'Miniature in corso…');
    }catch{failed++}
  }
  await persistSitePayload({...siteSettings},'Miniature generate.');
  renderGallery();
  if(st)st.textContent=`Fatto: ${done} miniature create${failed?`, ${failed} non riuscite`:''}.`;
  if(btn)btn.disabled=false;fzGenThumbsRunning=false;
}
document.getElementById('genThumbsBtn')?.addEventListener('click',()=>generateMissingThumbs());
let fzAutoThumbsScheduled=false;
function scheduleAutoThumbs(){
  if(fzAutoThumbsScheduled||!canEdit())return;
  if(navigator.connection&&navigator.connection.saveData)return;
  const thumbs=siteSettings.thumbs||{};
  if(!works.some(w=>w.src&&!thumbs[w.src]&&!/\.gif(\?|$)/i.test(w.src)&&!isVideoSrc(w.src)))return;
  fzAutoThumbsScheduled=true;
  setTimeout(()=>{if(canEdit())generateMissingThumbs()},6000);
}

function renderEditor(){
  workList.replaceChildren();
  syncStudioCounters();
  if(editorTools.hidden)return;
  renderCategorySelect();
  updateBulkUi();
  const filtered=getFilteredWorksEntries();
  if(!filtered.length){
    const p=document.createElement('p');p.className='editor-status';p.textContent='Nessuna opera corrisponde ai filtri selezionati.';workList.appendChild(p);return;
  }
  const wrap=document.createElement('div');wrap.className='nw-catalog';
  const known=new Set(categories.map(c=>c.id));
  const groups=categories.map(c=>({id:c.id,name:c.name,entries:filtered.filter(({work})=>workCategoryId(work)===c.id)})).filter(g=>g.entries.length);
  const orphans=filtered.filter(({work})=>!known.has(workCategoryId(work)));
  if(orphans.length)groups.push({id:'other',name:'Altre opere',entries:orphans});

  groups.forEach(g=>{
    const block=document.createElement('section');
    const col=collapsedCatBlocks.has(g.id);
    block.className=`nw-group${col?' is-collapsed':''}`;
    const head=document.createElement('div');head.className='nw-group-head';
    const title=document.createElement('div');title.style.cssText='display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;min-width:0';
    const nm=document.createElement('span');nm.textContent=g.name;nm.style.cssText='overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    const badge=document.createElement('span');badge.className='nw-chip';badge.textContent=`${g.entries.length} ${g.entries.length===1?'opera':'opere'}`;
    title.append(nm,badge);
    const tBtn=document.createElement('button');tBtn.type='button';tBtn.className='editor-button';tBtn.textContent=col?'Espandi':'Comprimi';
    tBtn.onclick=()=>{if(collapsedCatBlocks.has(g.id))collapsedCatBlocks.delete(g.id);else collapsedCatBlocks.add(g.id);renderEditor()};
    head.append(title,tBtn);
    const itemsBox=document.createElement('div');itemsBox.className='nw-group-body';
    g.entries.forEach(({work,index})=>itemsBox.appendChild(buildWorkRow(work,index,itemsBox)));
    block.append(head,itemsBox);wrap.appendChild(block);
  });
  workList.appendChild(wrap);
}

document.getElementById('bulkSelectVisible')?.addEventListener('click',()=>{
  getFilteredWorksEntries().forEach(({work})=>selectedWorkIds.add(work.id));
  renderEditor();
});
document.getElementById('bulkClearSelection')?.addEventListener('click',()=>{
  selectedWorkIds.clear();
  renderEditor();
});
document.getElementById('bulkMoveBtn')?.addEventListener('click',async()=>{
  const targetCatId=document.getElementById('bulkTargetCategory')?.value;
  if(!selectedWorkIds.size||!targetCatId)return;
  const ids=[...selectedWorkIds];
  for(const id of ids){
    await quickMoveWorkCategory(id,targetCatId);
  }
  selectedWorkIds.clear();
  updateBulkUi();
});
document.getElementById('bulkDeleteBtn')?.addEventListener('click',async()=>{
  if(!selectedWorkIds.size)return;
  const count=selectedWorkIds.size;
  if(works.length-count<1){setEditorStatus('Deve rimanere almeno un’immagine nella galleria.');return}
  if(!confirm(`Spostare ${count} ${count===1?'opera selezionata':'opere selezionate'} nel cestino? Potrai ripristinarle.`))return;
  const list=works.filter(w=>selectedWorkIds.has(w.id));
  await softDeleteWorks(list);
});

document.getElementById('toggleAllCatBlocks')?.addEventListener('click',e=>{
  const ids=categories.map(c=>c.id);
  const allCol=ids.length>0&&ids.every(id=>collapsedCatBlocks.has(id));
  if(allCol){collapsedCatBlocks.clear();e.currentTarget.textContent='Comprimi gruppi'}
  else{ids.forEach(id=>collapsedCatBlocks.add(id));e.currentTarget.textContent='Espandi gruppi'}
  renderEditor();
});
document.getElementById('workSearchInput')?.addEventListener('input',renderEditor);
document.getElementById('workFilterCategory')?.addEventListener('change',renderEditor);
document.getElementById('workFilterReset')?.addEventListener('click',()=>{
  const s=document.getElementById('workSearchInput'),c=document.getElementById('workFilterCategory');
  if(s)s.value='';if(c)c.value='all';collapsedCatBlocks.clear();renderEditor();
});

const storagePath=src=>{const m='/storage/v1/object/public/gallery/',i=src.indexOf(m);return i<0?null:decodeURIComponent(src.slice(i+m.length))};

async function moveWork(index,dir){
  const targetIdx=index+dir;
  if(targetIdx<0||targetIdx>=works.length)return;
  const cur=works[index],tgt=works[targetIdx],posA=cur.position,posB=tgt.position;
  try{
    if(supabaseClient){
      const [u1,u2]=await Promise.all([
        supabaseClient.from('works').update({position:posB}).eq('id',cur.id).select('id').single(),
        supabaseClient.from('works').update({position:posA}).eq('id',tgt.id).select('id').single()
      ]);
      if(u1.error||u2.error)throw u1.error||u2.error;
    }
    works[index]={...cur,position:posB};works[targetIdx]={...tgt,position:posA};
    works.sort((a,b)=>a.position-b.position);
    renderGallery();renderEditor();
    setEditorStatus(`Livello aggiornato: “${cur.title}” spostato ${dir<0?'su':'giù'}.`);
  }catch(err){setEditorStatus(`Livello non modificato: ${err.message}`)}
}

async function fzUploadOne(blob,path,ctype){
  await new Promise(async(resolve,reject)=>{
    let token=null;
    try{let{data}=await supabaseClient.auth.getSession();if(!data?.session){const r=await supabaseClient.auth.refreshSession();data=r.data}token=data?.session?.access_token||null}catch{}
    if(!token)return reject(new Error('Sessione scaduta: esci e accedi di nuovo, poi riprova il caricamento.'));
    const xhr=new XMLHttpRequest();let sent=0;fzUp.start(blob.size);
    xhr.open('POST',`${SUPABASE_URL}/storage/v1/object/gallery/${encodeURIComponent(path)}`);
    xhr.setRequestHeader('apikey',SUPABASE_PUBLISHABLE_KEY);
    xhr.setRequestHeader('Authorization','Bearer '+token);
    xhr.setRequestHeader('Content-Type',ctype);
    xhr.setRequestHeader('x-upsert','false');
    xhr.setRequestHeader('cache-control','max-age=31536000');
    xhr.upload.onprogress=e=>{if(e.lengthComputable){fzUp.add(e.loaded-sent);sent=e.loaded}};
    xhr.onload=()=>{fzUp.end(blob.size-sent);
      if(xhr.status>=200&&xhr.status<300)return resolve();
      let msg='';try{msg=JSON.parse(xhr.responseText)?.message||''}catch{}
      reject(new Error(/mime|content.?type|not allowed/i.test(msg)?`Formato non accettato dal server (${ctype}). Prova MP4 o MOV.`:/size|too large|exceeded/i.test(msg)?'File troppo grande per il server: riprova.':`Caricamento non riuscito: ${msg||('HTTP '+xhr.status)}`))};
    xhr.onerror=()=>{fzUp.end(blob.size-sent);reject(new Error('Caricamento non riuscito: connessione interrotta. Riprova.'))};
    xhr.send(blob);
  });
  return supabaseClient.storage.from('gallery').getPublicUrl(path).data.publicUrl;
}
async function uploadMediaFile(file,presetPath){
  const mimes={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/webm':'webm','video/ogg':'ogg','video/quicktime':'mov','video/x-m4v':'m4v'};
  const nameExt=(file?.name||'').split('.').pop().toLowerCase();
  const ext=mimes[file?.type]||(['mp4','webm','mov','m4v','ogg','3gp'].includes(nameExt)?nameExt:((file?.type||'').startsWith('video/')?'mp4':null));
  if(!file||!ext)throw new Error('Usa un file immagine (JPG, PNG, WebP, GIF) o video (MP4, WebM, MOV).');
  const isVid=isVideoFile(file)||['mp4','webm','mov','m4v','ogg','3gp'].includes(ext);
  if(file.size>50*1024*1024&&!isVid)throw new Error('Ogni immagine può pesare al massimo 50 MB.');
  if(!supabaseClient)throw new Error('Supabase non configurato.');
  const ctype=({mov:'video/quicktime',m4v:'video/x-m4v',mp4:'video/mp4',webm:'video/webm',ogg:'video/ogg','3gp':'video/3gpp'})[ext]||file.type||'application/octet-stream';
  /* Video >50MB: diviso automaticamente in blocchi da 40MB, senza
     chiedere nulla e senza ricomprimere. Il manifest .fzchunks.mp4
     elenca i blocchi; in riproduzione vengono ricomposti identici. */
  if(isVid&&file.size>50*1024*1024){
    const base=(presetPath||crypto.randomUUID()+'.'+ext).replace(/\.[^.]+$/,'');
    const CH=40*1024*1024,n=Math.ceil(file.size/CH),paths=[],urls=new Array(n);
    try{
      let i=0;
      await Promise.all(Array.from({length:Math.min(3,n)},async()=>{
        while(i<n){const k=i++,path=`${base}.part${String(k+1).padStart(3,'0')}.mp4`;paths.push(path);
          urls[k]=await fzUploadOne(file.slice(k*CH,Math.min(file.size,(k+1)*CH)),path,'video/mp4')}
      }));
      const manifestPath=base+'.fzchunks.mp4';paths.push(manifestPath);
      const manifest=JSON.stringify({fzChunks:1,type:ctype,ext,size:file.size,chunks:urls});
      const src=await fzUploadOne(new Blob([manifest],{type:'video/mp4'}),manifestPath,'video/mp4');
      return {path:manifestPath,paths,src,chunked:true};
    }catch(err){
      if(paths.length)await supabaseClient.storage.from('gallery').remove(paths).catch(()=>{});
      throw err;
    }
  }
  const path=presetPath||`${crypto.randomUUID()}.${ext}`;
  const src=await fzUploadOne(file,path,ctype);
  return {path,paths:[path],src};
}

/* Upload veloce senza perdere qualità: ridimensiona solo oltre 2400px
   (o PNG molto pesanti) in WebP q0.9 visivamente lossless; miniatura
   dalla stessa decodifica, caricata in parallelo; salvataggio
   impostazioni raggruppato una sola volta. Video: mai ricodificati. */
const fzPool=async(items,limit,fn,onDone)=>{let i=0,done=0;const out=new Array(items.length);
  await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{
    while(i<items.length){const k=i++;try{out[k]={ok:true,value:await fn(items[k],k)}}catch(err){out[k]={ok:false,error:err}}
      done++;onDone&&onDone(done,items.length,items[k])}}));return out};
let fzThumbSaveT=0;
const fzScheduleThumbSave=()=>{clearTimeout(fzThumbSaveT);fzThumbSaveT=setTimeout(()=>persistSitePayload({...siteSettings},'Miniature salvate.').catch(()=>{}),1500)};
const fzCanvasBlob=(bmp,w,h,type,q)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const cx=cv.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(bmp,0,0,w,h);
  return new Promise(r=>cv.toBlob(r,type,q))};
async function makeThumb(file,bmp){
  if(file.type==='image/gif')return null;
  try{
    bmp=bmp||await createImageBitmap(file);
    const scale=Math.min(1,512/Math.max(bmp.width,bmp.height));
    if(scale>=1&&file.type==='image/webp')return null;
    return await fzCanvasBlob(bmp,Math.max(1,Math.round(bmp.width*scale)),Math.max(1,Math.round(bmp.height*scale)),'image/webp',.72);
  }catch{return null}
}
async function prepareImage(file){
  if(file.type==='image/gif')return{file,thumb:null};
  let bmp;try{bmp=await createImageBitmap(file)}catch{return{file,thumb:await makeThumb(file)}}
  const maxDim=Math.max(bmp.width,bmp.height);
  const thumbP=makeThumb(file,bmp);
  let out=file;
  if(maxDim>2400||file.size>2.5*1024*1024){
    const sc=Math.min(1,2400/maxDim);
    let blob=await fzCanvasBlob(bmp,Math.round(bmp.width*sc),Math.round(bmp.height*sc),'image/webp',.9);
    if(!blob||blob.type!=='image/webp')blob=await fzCanvasBlob(bmp,Math.round(bmp.width*sc),Math.round(bmp.height*sc),'image/jpeg',.92);
    if(blob&&blob.size<file.size)out=new File([blob],file.name.replace(/\.[^.]+$/,'')+(blob.type==='image/webp'?'.webp':'.jpg'),{type:blob.type});
  }
  return{file:out,thumb:await thumbP};
}
/* Poster video: primo fotogramma (o a 0,1s) -> WebP 512, come le miniature */
function captureVideoPoster(file){
  return new Promise(resolve=>{
    const url=URL.createObjectURL(file),v=document.createElement('video');
    let done=false;const fin=b=>{if(done)return;done=true;URL.revokeObjectURL(url);resolve(b)};
    v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
    v.addEventListener('loadeddata',()=>{try{v.currentTime=Math.min(.1,(v.duration||1)/2)}catch{fin(null)}},{once:true});
    v.addEventListener('seeked',async()=>{
      try{const sc=Math.min(1,512/Math.max(v.videoWidth,v.videoHeight));
        fin(await fzCanvasBlob(v,Math.max(1,Math.round(v.videoWidth*sc)),Math.max(1,Math.round(v.videoHeight*sc)),'image/webp',.72));
      }catch{fin(null)}
    },{once:true});
    v.addEventListener('error',()=>fin(null),{once:true});
    setTimeout(()=>fin(null),4000);
  });
}
async function uploadImage(file){
  if(isVideoFile(file)){
    /* Video: originale intatto (mai ricodificato) + poster in parallelo */
    const base=crypto.randomUUID();
    const ext=({ 'video/quicktime':'mov','video/x-m4v':'m4v','video/webm':'webm','video/ogg':'ogg'}[file.type])||((file.name.split('.').pop()||'').toLowerCase().match(/^(mp4|webm|mov|m4v|ogg)$/)?.[1])||'mp4';
    const posterP=captureVideoPoster(file).catch(()=>null);
    const up=await uploadMediaFile(file,base+'.'+ext);
    const poster=await posterP;
    let posterUrl=null;
    if(poster&&supabaseClient){const {error}=await supabaseClient.storage.from('gallery').upload(base+'-thumb.webp',poster,{cacheControl:'31536000',contentType:poster.type||'image/webp',upsert:true});if(!error)posterUrl=supabaseClient.storage.from('gallery').getPublicUrl(base+'-thumb.webp').data.publicUrl}
    if(posterUrl){up.thumb=posterUrl;siteSettings.thumbs={...(siteSettings.thumbs||{}),[up.src]:posterUrl};fzScheduleThumbSave()}
    return up;
  }
  if(!file||!isMediaFile(file))throw new Error('Usa un’immagine JPG, PNG, WebP, GIF, HEIC o un video MP4, WebM, MOV.');
  let prep=await prepareImage(file);
  if(['image/heic','image/heif'].includes(prep.file.type)||/\.(heic|heif)$/i.test(prep.file.name||'')){
    /* HEIC iPad: decodifica e converti in WebP/JPEG alta qualita' */
    let bmp;try{bmp=await createImageBitmap(file)}catch{throw new Error('Foto HEIC non leggibile da questo browser: esportala come JPG e riprova.')}
    const sc=Math.min(1,2400/Math.max(bmp.width,bmp.height));
    let blob=await fzCanvasBlob(bmp,Math.round(bmp.width*sc),Math.round(bmp.height*sc),'image/webp',.92);
    if(!blob||blob.type!=='image/webp')blob=await fzCanvasBlob(bmp,Math.round(bmp.width*sc),Math.round(bmp.height*sc),'image/jpeg',.94);
    if(!blob)throw new Error('Conversione HEIC non riuscita: esporta la foto come JPG.');
    prep={file:new File([blob],file.name.replace(/\.[^.]+$/,'')+(blob.type==='image/webp'?'.webp':'.jpg'),{type:blob.type}),thumb:prep.thumb||await makeThumb(file,bmp)};
  }
  const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[prep.file.type];
  const base=crypto.randomUUID();
  const up=await uploadMediaFile(prep.file,base+'.'+ext);
  let thumbUrl=null;
  if(prep.thumb&&supabaseClient){const {error}=await supabaseClient.storage.from('gallery').upload(base+'-thumb.webp',prep.thumb,{cacheControl:'31536000',contentType:prep.thumb.type||'image/webp',upsert:true});if(!error)thumbUrl=supabaseClient.storage.from('gallery').getPublicUrl(base+'-thumb.webp').data.publicUrl}
  if(thumbUrl){up.thumb=thumbUrl;siteSettings.thumbs={...(siteSettings.thumbs||{}),[up.src]:thumbUrl};fzScheduleThumbSave()}
  return up;
}



let presList=[],presIdx=0,presCaption=true;
function presShow(){
  const w=presList[presIdx];if(!w)return;
  const img=document.getElementById('presImg'),vid=document.getElementById('presVideo');
  if(isVideoSrc(w.src)){
    img.hidden=true;
    if(vid){vid.hidden=false;vid.poster=posterFor(w)||'';vid.muted=true;window.fzSetVideoSrc(vid,w.src).then(ok=>{if(ok)vid.play?.().catch(()=>{})})}
  }else{
    if(vid){vid.hidden=true;window.fzClearVideoSrc(vid)}
    img.hidden=false;img.src=largeFor(w);img.alt=w.title||'';
  }
  document.getElementById('presCount').textContent=`${presIdx+1} / ${presList.length}`;
  const cap=document.getElementById('presCaption');
  cap.hidden=!presCaption;cap.replaceChildren();
  const h=document.createElement('h2');h.textContent=w.title||'';cap.appendChild(h);
  const meta=[metaFor(w).anno,w.note_tag].filter(Boolean).join(' · ');
  if(meta){const p=document.createElement('p');p.className='pres-meta';p.textContent=meta;cap.appendChild(p)}
  riflessioneParts(w).forEach(([k,t])=>{const p=document.createElement('p');const b=document.createElement('b');b.textContent=k+': ';p.append(b,document.createTextNode(t));cap.appendChild(p)});
  const steps=metaFor(w).process.length;
  if(steps){const p=document.createElement('p');p.className='pres-meta';p.textContent=`Processo: ${steps} ${steps===1?'fase':'fasi'} (apri l’opera per vederle)`;cap.appendChild(p)}
  [presIdx-1,presIdx+1].forEach(i=>{const n=presList[i];if(n&&!isVideoSrc(n.src)){const p=new Image();p.fetchPriority='low';p.src=largeFor(n)}});
}
function presStep(d){if(!presList.length)return;presIdx=(presIdx+d+presList.length)%presList.length;presShow()}
function startPresentazione(){
  presList=currentCatView?works.filter(w=>workCategoryId(w)===currentCatView):featuredWorks();
  if(!presList.length)presList=works;
  if(!presList.length)return;
  presIdx=0;
  const el=document.getElementById('pres');el.hidden=false;document.body.style.overflow='hidden';
  presShow();
  el.requestFullscreen?.().catch(()=>{});
}
function stopPresentazione(){
  const vid=document.getElementById('presVideo');if(vid)vid.pause?.();
  const el=document.getElementById('pres');el.hidden=true;document.body.style.overflow='';
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
}
document.getElementById('presBtn')?.addEventListener('click',startPresentazione);
document.getElementById('presClose')?.addEventListener('click',stopPresentazione);
document.getElementById('presPrev')?.addEventListener('click',()=>presStep(-1));
document.getElementById('presNext')?.addEventListener('click',()=>presStep(1));
document.getElementById('presCapBtn')?.addEventListener('click',()=>{presCaption=!presCaption;presShow()});
document.addEventListener('keydown',e=>{
  const el=document.getElementById('pres');if(!el||el.hidden)return;
  if(e.key==='Escape')stopPresentazione();
  else if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();presStep(1)}
  else if(e.key==='ArrowLeft'){e.preventDefault();presStep(-1)}
  else if(e.key.toLowerCase()==='c'){presCaption=!presCaption;presShow()}
});
(function(){let sx=null;
  const el=document.getElementById('pres');if(!el)return;
  el.addEventListener('pointerdown',e=>{sx=e.clientX},{passive:true});
  el.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;
    if(Math.abs(dx)>60)presStep(dx<0?1:-1)},{passive:true});
})();
/* Esporta PDF (stampa A4) */
function buildPrintRoot(){
  let root=document.getElementById('printRoot');
  if(!root){root=document.createElement('div');root.id='printRoot';document.body.appendChild(root)}
  root.replaceChildren();
  const st=cleanStudent(siteSettings.student);
  const cover=document.createElement('section');cover.className='print-cover';
  const k=document.createElement('p');k.className='print-kicker';k.textContent=siteSettings.kicker||'Portfolio';
  const t=document.createElement('h1');t.textContent=(siteSettings.title||'Portfolio').replace(/\n/g,' ');
  cover.append(k,t);
  [st.scuola,st.indirizzo,st.classe].filter(Boolean).forEach(v=>{const p=document.createElement('p');p.textContent=v;cover.appendChild(p)});
  if(siteSettings.contactEmail){const p=document.createElement('p');p.textContent=siteSettings.contactEmail;cover.appendChild(p)}
  root.appendChild(cover);
  const aboutTxt=(siteSettings.aboutText||'').trim();
  if((aboutTxt&&aboutTxt!==defaultSiteSettings.aboutText)||st.pcto){
    const sec=document.createElement('section');sec.className='print-about';
    const h=document.createElement('h2');h.textContent=siteSettings.aboutTitle||'Chi sono';sec.appendChild(h);
    if(aboutTxt&&aboutTxt!==defaultSiteSettings.aboutText){const p=document.createElement('p');p.textContent=aboutTxt;sec.appendChild(p)}
    if(st.pcto){const h2=document.createElement('h3');h2.textContent='PCTO / esperienze';sec.appendChild(h2);
      st.pcto.split(/\n+/).filter(Boolean).forEach(line=>{const p=document.createElement('p');p.textContent=line;sec.appendChild(p)})}
    root.appendChild(sec);
  }
  works.forEach(w=>{
    const sec=document.createElement('section');sec.className='print-work';
    const im=new Image();im.src=isVideoSrc(w.src)?(posterFor(w)||FZ_VIDEO_PLACEHOLDER):w.src;im.alt=w.title||'';im.loading='eager';sec.appendChild(im);if(isVideoSrc(w.src)){const vp=document.createElement('p');vp.className='print-meta';vp.textContent='Video — vedi la versione online';sec.appendChild(vp)}
    const h=document.createElement('h2');h.textContent=w.title||'';sec.appendChild(h);
    const cat=categories.find(c=>c.id===workCategoryId(w));
    const meta=[cat?cat.name:'',metaFor(w).anno,w.note_tag].filter(Boolean).join(' · ');
    if(meta){const p=document.createElement('p');p.className='print-meta';p.textContent=meta;sec.appendChild(p)}
    if(w.description){const p=document.createElement('p');p.textContent=w.description;sec.appendChild(p)}
    riflessioneParts(w).forEach(([kk,tt])=>{const p=document.createElement('p');const b=document.createElement('b');b.textContent=kk+': ';p.append(b,document.createTextNode(tt));sec.appendChild(p)});
    const steps=metaFor(w).process;
    if(steps.length){
      const h3=document.createElement('h3');h3.textContent='Processo';sec.appendChild(h3);
      const row=document.createElement('div');row.className='print-processo';
      steps.forEach((s,i)=>{const f=document.createElement('figure');const pim=new Image();
        pim.src=isVideoSrc(s.src)?(thumbSrc(s.src)):s.src;pim.alt='';pim.loading='eager';f.appendChild(pim);
        const fc=document.createElement('figcaption');fc.textContent=s.caption||('Fase '+(i+1));f.appendChild(fc);row.appendChild(f)});
      sec.appendChild(row);
    }
    root.appendChild(sec);
  });
  return root;
}
document.getElementById('printBtn')?.addEventListener('click',()=>{
  buildPrintRoot();
  setTimeout(()=>window.print(),350);
});


document.querySelectorAll('[data-admin-tab]').forEach(b=>{b.onclick=()=>switchAdminTab(b.dataset.adminTab)});
document.querySelectorAll('[data-admin-go]').forEach(b=>{b.onclick=()=>{
  currentAdminKey=b.dataset.adminGo+'|'+(b.dataset.adminSub||'')+'|'+(b.dataset.adminScroll||'');
  switchAdminTab(b.dataset.adminGo);
  if(b.dataset.adminSub)document.querySelector(`[data-site-subtab="${b.dataset.adminSub}"]`)?.click();
  if(b.dataset.adminScroll)setTimeout(()=>document.querySelector(b.dataset.adminScroll)?.scrollIntoView({behavior:'smooth',block:'start'}),60);
  else manager.scrollTop=0;
}});
/* Visite: lista admin (RLS: solo ruolo admin puo' leggere). */
async function renderVisits(){
  const list=document.getElementById('visitList'),st=document.getElementById('visitsStatus');
  if(!list||currentRole!=='admin')return;
  st.textContent='Caricamento visite…';
  const {data,error}=await supabaseClient.from('visits')
    .select('created_at,city,country,logged_in').order('created_at',{ascending:false}).limit(100);
  list.replaceChildren();
  if(error){st.textContent='Visite non disponibili: '+error.message;return}
  st.textContent=data.length?`Ultime ${data.length} visite`:'Nessuna visita registrata finora.';
  const fmt=new Intl.DateTimeFormat('it-IT',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
  data.forEach(v=>{
    const row=document.createElement('div');row.className='visit-row';
    const when=document.createElement('span');when.className='visit-when';
    when.textContent=fmt.format(new Date(v.created_at));
    const where=document.createElement('span');where.className='visit-where';
    where.textContent=[v.city,v.country].filter(Boolean).join(', ')||'—';
    const who=document.createElement('span');who.className='visit-who'+(v.logged_in?' on':'');
    who.textContent=v.logged_in?'Con accesso':'Ospite';
    row.append(when,where,who);list.appendChild(row);
  });
}
document.getElementById('adminVisitsTile')?.addEventListener('click',renderVisits);
document.getElementById('visitsRefresh')?.addEventListener('click',renderVisits);
document.getElementById('adminBackBtn').onclick=showAdminHome;
document.getElementById('adminHomeTile')?.addEventListener('click',showAdminHome);
document.getElementById('adminLogoutTile').onclick=()=>logoutButton.click();
document.getElementById('adminVeTile').onclick=async()=>{await ensureVisualEditor();document.getElementById('ve-tg')?.click()};
document.getElementById('adminBgTile').onclick=async()=>{await ensureVisualEditor();document.getElementById('ve-tg')?.click();setTimeout(()=>document.querySelector('#ve-dock [data-a="pagebg"]')?.click(),80)};
document.querySelectorAll('[data-site-subtab]').forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll('[data-site-subtab]').forEach(t=>t.classList.toggle('active',t===b));
    document.querySelectorAll('[data-site-subpane]').forEach(p=>{p.hidden=p.dataset.siteSubpane!==b.dataset.siteSubtab});
    if(b.dataset.siteSubtab==='carte')renderCarteSettings();
  };
});

document.getElementById('saveBlocksNow')?.addEventListener('click',persistBlocksOnly);

document.querySelectorAll('[data-add-block]').forEach(btn=>{
  btn.onclick=()=>{
    const n=(siteSettings.blocks||[]).filter(b=>b.page).length+1;
    const nb={id:blockId(),type:btn.dataset.addBlock,title:'Nuova pagina '+n,body:'',imageUrl:'',videoUrl:'',embedUrl:'',buttonLabel:'',buttonUrl:'',layout:'right',visible:true,page:true};
    (siteSettings.blocks=siteSettings.blocks||[]).push(nb);
    renderBlockEditor();renderBlockPreview();
    location.hash='#pagina/'+encodeURIComponent(nb.id);
    closeManagerPanel();
    ensureVisualEditor().then(()=>setTimeout(()=>document.getElementById('ve-tg')?.click(),80));
    setEditorStatus('Nuova pagina creata: modificala con l’editor visuale e premi Salva.');
  };
});
document.getElementById('siteSettingsForm').onsubmit=async e=>{
  e.preventDefault();if(!canEdit())return;
  const form=e.currentTarget,v=Object.fromEntries(new FormData(form));
  const updated={
    canvas:siteSettings.canvas||[],
    domOverrides:siteSettings.domOverrides||{},
    blocks:(siteSettings.blocks||[]).map(b=>({...b})),
    pageBg:cleanPageBg(siteSettings.pageBg),featuredIds:cleanFeaturedIds(siteSettings.featuredIds),thumbs:siteSettings.thumbs||{},catIntros:siteSettings.catIntros||{},
    heroPrefix:siteSettings.heroPrefix||defaultSiteSettings.heroPrefix,heroWords:siteSettings.heroWords||defaultSiteSettings.heroWords,trash:cleanTrash(siteSettings.trash),
    workMeta:cleanWorkMeta(siteSettings.workMeta),anni:cleanAnni(siteSettings.anni),carte:cleanCarte(siteSettings.carte),
    student:cleanStudent({scuola:v.studentScuola,indirizzo:v.studentIndirizzo,classe:v.studentClasse,pcto:v.studentPcto}),
    columns:+v.columns,
    maxWidth:+v.maxWidth
  };
  CONTENT_KEYS.forEach(k=>{updated[k]=String(v[k]||'').trim()});
  for(const k of COLOR_KEYS){
    updated[k]=String(v[k]||'');
    if(!isHex(updated[k])){setEditorStatus('Usa un colore valido per ogni elemento grafico.');return}
  }
  if(!updated.title){setEditorStatus('Il titolo del sito non può essere vuoto.');return}
  if(updated.contactEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updated.contactEmail)){setEditorStatus('Inserisci un indirizzo email valido.');return}
  if(updated.instagramUrl&&!safeExternalUrl(updated.instagramUrl)){setEditorStatus('Il link Instagram deve iniziare con http:// o https://.');return}
  if(![2,3,4].includes(updated.columns)||![960,1120,1320].includes(updated.maxWidth)){setEditorStatus('Scegli un valore valido.');return}
  const btns=[...form.querySelectorAll('button[type="submit"]')];
  btns.forEach(b=>b.disabled=true);
  await persistSitePayload(updated,'Testi e aspetto aggiornati.');
  btns.forEach(b=>b.disabled=false);
};

document.getElementById('uploadForm').onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget,imgIn=document.getElementById('newImage'),titleIn=document.getElementById('newTitle'),numIn=document.getElementById('newNumber'),noteIn=document.getElementById('newNoteTag'),descIn=document.getElementById('newDescription'),st=document.getElementById('uploadStatus'),subBtn=form.querySelector('button[type="submit"]');
  const files=[...imgIn.files];
  if(!files.length){st.textContent='Scegli almeno un’immagine o un video da caricare.';fzToast(st.textContent,true);imgIn.focus();return}
  for(const f of files){
    if(!isMediaFile(f)){st.textContent=`“${f.name}” (${f.type||'formato sconosciuto'}) non è un’immagine JPG, PNG, WebP, GIF, HEIC o un video MP4, WebM, MOV.`;fzToast(st.textContent,true);return}
    if(f.size>50*1024*1024&&!isVideoFile(f)){st.textContent=`“${f.name}” pesa ${(f.size/1048576).toFixed(1)} MB: supera il limite di 50 MB.`;fzToast(st.textContent,true);return}
  }
  const cat=document.getElementById('newCategory').value;if(!categories.some(c=>c.id===cat)){st.textContent='Categoria non valida: ricarica la pagina e riprova.';fzToast(st.textContent,true);return}const customTitle=titleIn.value.trim(),noteTag=noteIn.value.trim(),description=descIn.value.trim();
  const used=new Set(works.filter(w=>workCategoryId(w)===cat).map(w=>numberFromTag(w.tag)).filter(Boolean));
  const firstNum=numIn.value.trim()?+numIn.value.trim():Math.max(0,...used)+1;
  if(cat!=='study'||numIn.value.trim()){
    if(!Number.isInteger(firstNum)||firstNum<1||firstNum+files.length-1>9999){st.textContent='La numerazione deve rimanere tra 1 e 9999.';return}
    for(let i=0;i<files.length;i++)if(used.has(firstNum+i)){st.textContent=`Il numero #${String(firstNum+i).padStart(2,'0')} è già utilizzato.`;return}
  }
  subBtn.disabled=true;st.textContent=`Caricamento di ${files.length} ${files.length===1?'file':'file'}…`;fzProgress(0,`Caricamento 0% · 0 di ${files.length} file`);let ok=0;const errs=[];const pos0=Math.max(-1,...works.map(x=>x.position))+1;
  const res=await fzPool(files,3,async(f,i)=>{
    let up;
    try{
      const tag=cat==='study'&&!numIn.value.trim()?'Study':numberedTag(cat,String(firstNum+i));
      up=await uploadImage(f);
      const finalTitle=files.length===1&&customTitle?customTitle:(f.name.replace(/\.[^.]+$/,'').trim().slice(0,120)||'Immagine');
      const base={id:crypto.randomUUID(),position:pos0+i,src:up.src,title:finalTitle,tag,category:cat,description};
      let r=await supabaseClient.from('works').insert({...base,note_tag:noteTag}).select().single();
      if(r.error&&/note_tag/i.test(r.error.message||''))r=await supabaseClient.from('works').insert(base).select().single();
      if(r.error)throw new Error(`File caricato ma opera non salvata: ${r.error.message}`);
      return{...r.data,note_tag:r.data.note_tag??noteTag};
    }catch(err){
      if(up)await supabaseClient.storage.from('gallery').remove(up.paths||[up.path]).catch(()=>{});
      throw err;
    }
  },(d,t,f)=>{st.textContent=`Caricamento ${d} di ${t}: ${f.name}…`});
  res.forEach((r,i)=>{if(r.ok){works.push(r.value);ok++}else errs.push(`${files[i].name}: ${r.error.message}`)});
  works.sort((a,b)=>a.position-b.position);
  subBtn.disabled=false;renderGallery();renderEditor();
  if(!errs.length){form.reset();syncUploadPreview();st.textContent=`${ok} ${ok===1?'opera aggiunta':'opere aggiunte'}.`;fzToast(`Caricamento completato: ${st.textContent}`)}
  else{st.textContent=`Caricate ${ok} di ${files.length} opere. Errori: ${errs.join(' · ')}`;fzToast(st.textContent,true)}
  setEditorStatus(st.textContent);
};

window.__fzAdmin={uploadMediaFile,renderSiteSettingsForm,renderBlockEditor,loadUsers,numberedTag,renderCategoryEditor,syncUploadPreview,renderFeaturedEditor,renderTrash,scheduleAutoThumbs,renderEditor,fzPool,uploadImage};
})();
