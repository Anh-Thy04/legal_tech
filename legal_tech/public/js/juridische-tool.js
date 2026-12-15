/*
 * Juridische beslistool: auteursrecht bij in opdracht ontwikkelde websites en software
 * Project Legal Tech - Anh-Thy Tran & Justin Blaauw
 *
 * Deze versie brengt geen eigen opmaak mee. Hij vult de elementen die al op de
 * pagina staan en laat de styling aan app.css over.
 *
 * Verwachte structuur (zie tool.blade.php):
 *   #title_content h1      de onderzoeksvraag, blijft staan
 *   #choice_content h2     de huidige vraag, of de titel van de uitkomst
 *   #choice_actions        container met de twee knoppen
 *   .button_dark           Ja
 *   .button_light          Nee
 *
 * Starten:
 *   JuridischeTool.init();                      standaardselectors
 *   JuridischeTool.init({ vraag: '#eigen_id' }); of je eigen selectors
 *
 * De beslisboom staat in BOOM, onderaan dit blok. Vragen, antwoorden en
 * uitkomsten pas je daar aan zonder de rest van het bestand te raken.
 */

(function (global) {
    'use strict';

    /* ------------------------------------------------------------------ *
     * 1. De beslisboom                                                    *
     * ------------------------------------------------------------------ */

    var START = 'q_werk';

    var BOOM = {

        /* LET OP: deze vraag en q_schepping stellen dezelfde toets en leiden naar
           hetzelfde vak. Overweeg ze samen te voegen tot een vraag. */
        q_werk: {
            tekst: 'Gaat het om een werk?',
            hint: 'Een werk is een voortbrengsel van letterkunde, wetenschap of kunst.',
            ja: 'q_schepping',
            nee: 'u_geen_bescherming'
        },

        q_schepping: {
            tekst: 'Is dit onderdeel een eigen schepping met een persoonlijk stempel?',
            hint: 'Ligt de vorm volledig vast door een technische eis of een standaard, dan is het antwoord nee.',
            ja: 'q_derde',
            nee: 'u_geen_bescherming'
        },

        q_derde: {
            tekst: 'Komt dit onderdeel van een derde, zoals open source of stockmateriaal?',
            ja: 'q_licentie',
            nee: 'q_dienst'
        },

        /* GEWIJZIGD ten opzichte van de flowchart.
           In de chart staat: "Zijn er wetten/regels verbonden aan deze licentie?"
           Die vraag levert altijd "ja" op, en de takken stonden omgekeerd ten
           opzichte van de uitkomsten. Pas de chart op dezelfde manier aan. */
        q_licentie: {
            tekst: 'Is de licentie permissief, zoals MIT of Apache 2.0?',
            hint: 'Nee betekent een copyleft-licentie, zoals de GPL.',
            ja: 'u_derde_permissief',
            nee: 'u_derde_copyleft'
        },

        /* LET OP: een opdrachtgever is geen werkgever. Bedoeld is: is de maker in
           dienst bij de opdrachtgever? Overweeg ook de ja-tak naar q_afstand te
           laten lopen, zodat ook bij eigen personeel de afstand en de broncode
           worden gecontroleerd. */
        q_dienst: {
            tekst: 'Was dit werk gemaakt in dienst bij een opdrachtgever?',
            hint: 'Een arbeidsovereenkomst met gezagsverhouding; een overeenkomst van opdracht telt niet.',
            ja: 'u_opdrachtgever_beperkt',
            nee: 'q_akte'
        },

        q_akte: {
            tekst: 'Is er een ondertekende akte of overdrachtsbeding?',
            ja: 'q_akte_onderdeel',
            nee: 'q_overeenkomst'
        },

        q_akte_onderdeel: {
            tekst: 'Noemt die akte dit onderdeel?',
            ja: 'q_akte_aanpassing',
            nee: 'q_overeenkomst'
        },

        /* LET OP: in de chart gaat de ja-tak naar q_overeenkomst. Dat is dezelfde
           vraag nog een keer. Overweeg ja: 'q_afstand'. */
        q_akte_aanpassing: {
            tekst: 'Noemt de akte ook aanpassing en doorontwikkeling?',
            ja: 'q_overeenkomst',
            nee: 'q_programma'
        },

        /* LET OP: "staat er iets over" telt een uitdrukkelijk verbod als ja.
           Overweeg: "Staat in de overeenkomst dat aanpassen en doorontwikkelen
           is toegestaan?" */
        q_overeenkomst: {
            tekst: 'Staat er iets over aanpassen of doorontwikkelen in de overeenkomst?',
            ja: 'q_afstand',
            nee: 'q_programma'
        },

        q_afstand: {
            tekst: 'Heeft de maker afstand gedaan van zijn verzet tegen wijziging?',
            ja: 'q_broncode',
            nee: 'u_opdrachtgever_beperkt'
        },

        q_broncode: {
            tekst: 'Zijn de broncode en de toegang tot de repository opgeleverd?',
            ja: 'u_opdrachtgever_volledig',
            nee: 'u_opdrachtgever_beperkt'
        },

        q_programma: {
            tekst: 'Is dit onderdeel een computerprogramma?',
            ja: 'u_ontwikkelaar_software',
            nee: 'u_ontwikkelaar_website'
        },

        /* --- Uitkomsten --------------------------------------------------- */

        /* LET OP: art. 10 lid 1 sub 12 Aw zegt juist dat een computerprogramma een
           werk is. De juiste grondslag is art. 1 jo. art. 10 Aw. */
        u_geen_bescherming: {
            type: 'uitkomst',
            titel: 'Geen auteursrechtelijke bescherming',
            tekst: 'Op dit onderdeel rust geen auteursrecht. Niemand kan zich er dus op beroepen. Let wel op afspraken over geheimhouding of exclusiviteit.',
            artikel: 'art. 10 lid 1 sub 12 Aw'
        },

        u_derde_permissief: {
            type: 'uitkomst',
            titel: 'De derde is auteursrechthebbende',
            tekst: 'Je mag dit onderdeel gebruiken en aanpassen binnen de licentie. Behoud de licentietekst en de auteursvermelding en leef de voorwaarden na.',
            artikel: 'art. 2 lid 2 Aw'
        },

        u_derde_copyleft: {
            type: 'uitkomst',
            titel: 'De derde is auteursrechthebbende',
            tekst: 'Ga na of de copyleft-verplichting het hele product raakt: die kan eisen dat het geheel onder dezelfde voorwaarden en met broncode wordt verspreid. Vervang de component zo nodig.',
            artikel: 'art. 2 lid 2 Aw'
        },

        u_opdrachtgever_volledig: {
            type: 'uitkomst',
            titel: 'De opdrachtgever is auteursrechthebbende',
            tekst: 'De maker heeft afstand gedaan van zijn verzet tegen wijziging en de broncode is opgeleverd. Aanpassen en doorontwikkelen door een andere partij mag.',
            artikel: 'art. 2 lid 3 Aw'
        },

        u_opdrachtgever_beperkt: {
            type: 'uitkomst',
            titel: 'De opdrachtgever is rechthebbende, maar de maker houdt persoonlijkheidsrechten',
            tekst: 'Leg de afstand van verzet tegen wijziging vast en spreek de oplevering van de broncode alsnog af voordat je laat doorontwikkelen.',
            artikel: 'art. 25 lid 3 Aw'
        },

        /* LET OP: de garanties staan in art. 45j, 45k en 45l Aw. Art. 45i bepaalt
           alleen wat bij software als verveelvoudigen geldt. "Laden" ontbreekt. */
        u_ontwikkelaar_software: {
            type: 'uitkomst',
            titel: 'De ontwikkelaar is auteursrechthebbende',
            tekst: 'In beeld brengen, foutherstel, reservekopie en testen zijn wettelijk verzekerd. Voor nieuwe functionaliteit moet je toestemming vragen.',
            artikel: 'art. 45i Aw'
        },

        u_ontwikkelaar_website: {
            type: 'uitkomst',
            titel: 'De ontwikkelaar is auteursrechthebbende',
            tekst: 'Er geldt geen wettelijke ondergrens. Vraag toestemming, of kom alsnog een ruimere licentie of een overdracht overeen.',
            artikel: 'art. 13 Aw'
        }
    };

    /* ------------------------------------------------------------------ *
     * 2. Standaardselectors                                               *
     * ------------------------------------------------------------------ */

    var STANDAARD = {
        vraag:    '#choice_content h2',
        hint:     '#choice_hint',
        acties:   '#choice_actions',
        ja:       '.button_dark',
        nee:      '.button_light',
        uitkomst: '#result_content',
        pad:      '#answer_path',
        terug:    '#back_button',
        opnieuw:  '#restart_button'
    };

    /* ------------------------------------------------------------------ *
     * 3. De tool                                                          *
     * ------------------------------------------------------------------ */

    function Tool(opties) {
        opties = opties || {};
        this.sel = Object.assign({}, STANDAARD, opties);
        this.boom = opties.boom || BOOM;
        this.start = opties.start || START;
        this.onResult = opties.onResult;

        this.el = {};
        for (var rol in STANDAARD) {
            this.el[rol] = document.querySelector(this.sel[rol]);
        }

        if (!this.el.vraag) {
            throw new Error('JuridischeTool: element "' + this.sel.vraag + '" niet gevonden.');
        }

        // Oudere browsers zonder History API blijven werken; daar valt de
        // terugknop terug op een interne stap terug zonder URL-wijziging.
        this.historyOk = !!(global.history && typeof global.history.pushState === 'function');

        this.bindKnoppen();
        this.luisterNaarGeschiedenis();

        // De beginstand komt uit de URL, zodat een gedeelde of herladen link
        // meteen op de juiste vraag staat.
        this.volgCode(this.codeUitUrl());
        this.bewaar(codeVanPad(this.pad), true);
        this.teken();
    }

    /* ------------------------------------------------------------------ *
     * Navigatie: de antwoorden staan in de URL als ?a=jjnnj               *
     *
     * Eén letter per beantwoorde vraag, j voor ja en n voor nee. Daarmee
     * is elke stap een eigen vermelding in de geschiedenis van de browser,
     * werkt de terugknop van de browser vanzelf, en kan iemand zijn
     * uitkomst delen of de pagina herladen zonder opnieuw te beginnen.
     * ------------------------------------------------------------------ */

    function codeVanPad(pad) {
        return pad.map(function (stap) {
            return stap.keuze === 'ja' ? 'j' : 'n';
        }).join('');
    }

    /* Loopt de boom vanaf het begin na aan de hand van de code, en zet
       huidig en pad op het resultaat. Een onzinnige code stopt waar hij
       niet meer klopt, zodat een geknutselde URL nooit crasht. */
    Tool.prototype.volgCode = function (code) {
        var huidig = this.start;
        var pad = [];

        for (var i = 0; i < code.length; i++) {
            var knoop = this.boom[huidig];
            if (!knoop || knoop.type === 'uitkomst') break;

            var keuze = code.charAt(i) === 'j' ? 'ja'
                : code.charAt(i) === 'n' ? 'nee'
                    : null;
            if (!keuze) break;

            pad.push({ id: huidig, vraag: knoop.tekst, keuze: keuze });
            huidig = keuze === 'ja' ? knoop.ja : knoop.nee;
        }

        this.huidig = huidig;
        this.pad = pad;
    };

    Tool.prototype.codeUitUrl = function () {
        var match = /[?&]a=([jn]*)/.exec(global.location ? global.location.search : '');
        return match ? match[1] : '';
    };

    Tool.prototype.bewaar = function (code, vervang) {
        if (!this.historyOk) return;
        var url = code ? '?a=' + code : global.location.pathname;
        try {
            global.history[vervang ? 'replaceState' : 'pushState']({ jt: code }, '', url);
        } catch (e) {
            // Bijvoorbeeld bij het openen van een bestand via file://
            this.historyOk = false;
        }
    };

    Tool.prototype.luisterNaarGeschiedenis = function () {
        if (!this.historyOk) return;
        var self = this;
        global.addEventListener('popstate', function (e) {
            var code = (e.state && typeof e.state.jt === 'string') ? e.state.jt : self.codeUitUrl();
            self.volgCode(code);
            self.teken();
        });
    };

    Tool.prototype.terug = function () {
        // De browserknop en deze knop horen hetzelfde te doen, dus laten we
        // de geschiedenis het werk doen in plaats van een eigen stapel.
        if (this.historyOk) {
            global.history.back();
            return;
        }
        if (!this.pad.length) return;
        this.huidig = this.pad.pop().id;
        this.teken();
    };

    Tool.prototype.bindKnoppen = function () {
        var self = this;

        ['ja', 'nee'].forEach(function (keuze) {
            var knop = self.el[keuze];
            if (!knop) return;

            // De knoppen zijn <div>'s. Deze attributen maken ze bedienbaar met
            // toetsenbord en leesbaar voor schermlezers, zonder de CSS te raken.
            if (!knop.hasAttribute('role')) knop.setAttribute('role', 'button');
            if (!knop.hasAttribute('tabindex')) knop.setAttribute('tabindex', '0');

            knop.addEventListener('click', function () { self.antwoord(keuze); });
            knop.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    self.antwoord(keuze);
                }
            });
        });

        bindActie(this.el.terug,   function () { self.terug(); });
        bindActie(this.el.opnieuw, function () { self.herstart(); });
    };

    /* Maakt van een <div> een bedienbare knop, zonder de CSS te raken. */
    function bindActie(el, doen) {
        if (!el) return;
        if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
        el.addEventListener('click', doen);
        el.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doen(); }
        });
    }

    /* Toont of verbergt een element via het hidden-attribuut. Hiervoor moet in
       app.css de regel [hidden] { display: none !important; } staan, anders wint
       een regel als "#choice_actions { display: flex }" van het attribuut. */
    function toon(el, zichtbaar) {
        if (el) el.hidden = !zichtbaar;
    }

    Tool.prototype.herstart = function () {
        this.huidig = this.start;
        this.pad = [];
        this.bewaar('', false);
        this.teken();
    };

    Tool.prototype.antwoord = function (keuze) {
        var knoop = this.boom[this.huidig];
        if (!knoop || knoop.type === 'uitkomst') return;
        this.pad.push({ id: this.huidig, vraag: knoop.tekst, keuze: keuze });
        this.huidig = keuze === 'ja' ? knoop.ja : knoop.nee;
        this.bewaar(codeVanPad(this.pad), false);
        this.teken();
    };

    Tool.prototype.teken = function () {
        var knoop = this.boom[this.huidig];
        if (!knoop) return;

        var isUitkomst = knoop.type === 'uitkomst';

        this.el.vraag.textContent = isUitkomst ? knoop.titel : knoop.tekst;

        if (this.el.hint) {
            this.el.hint.textContent = isUitkomst ? '' : (knoop.hint || '');
            toon(this.el.hint, !isUitkomst && !!knoop.hint);
        }

        toon(this.el.acties, !isUitkomst);
        toon(this.el.terug, this.pad.length > 0);
        toon(this.el.opnieuw, this.pad.length > 0);

        if (this.el.uitkomst) {
            this.el.uitkomst.textContent = '';
            toon(this.el.uitkomst, isUitkomst);
            if (isUitkomst) {
                var p = document.createElement('p');
                p.className = 'result_text';
                p.textContent = knoop.tekst;
                this.el.uitkomst.appendChild(p);

                if (knoop.artikel) {
                    var span = document.createElement('span');
                    span.className = 'result_article';
                    span.textContent = knoop.artikel;
                    this.el.uitkomst.appendChild(span);
                }
            }
        }

        if (this.el.pad) {
            this.el.pad.textContent = '';
            toon(this.el.pad, this.pad.length > 0);
            this.pad.forEach(function (stap) {
                var li = document.createElement('li');
                li.appendChild(document.createTextNode(stap.vraag + ' '));
                var b = document.createElement('b');
                b.textContent = stap.keuze === 'ja' ? 'Ja' : 'Nee';
                li.appendChild(b);
                this.el.pad.appendChild(li);
            }, this);
        }

        if (isUitkomst && typeof this.onResult === 'function') {
            this.onResult({ id: this.huidig, uitkomst: knoop, pad: this.pad.slice() });
        }
    };

    /* ------------------------------------------------------------------ *
     * 4. Publieke interface                                               *
     * ------------------------------------------------------------------ */

    var JuridischeTool = {
        BOOM: BOOM,
        START: START,
        init: function (opties) { return new Tool(opties); }
    };

    if (typeof module === 'object' && module.exports) module.exports = JuridischeTool;
    global.JuridischeTool = JuridischeTool;

})(typeof window !== 'undefined' ? window : this);
