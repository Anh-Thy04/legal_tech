/*
 * Juridische beslistool: auteursrecht bij in opdracht ontwikkelde websites en software
 * Project Legal Tech - Anh-Thy Tran & Justin Blaauw
 *
 * Gebruik:
 *   <div id="tool"></div>
 *   <script src="juridische-tool.js"></script>
 *   <script>JuridischeTool.init({ el: '#tool' });</script>
 *
 * Opties voor init():
 *   el        CSS-selector of DOM-element waarin de tool wordt getekend. Verplicht.
 *   styles    false = geen eigen opmaak injecteren, je schrijft dan zelf CSS. Standaard true.
 *   onResult  functie die wordt aangeroepen zodra een uitkomst is bereikt.
 *
 * De beslisboom staat hieronder in BOOM. Je kunt vragen, antwoorden en uitkomsten
 * daar aanpassen zonder de rest van het bestand aan te raken.
 */

(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 1. De beslisboom                                                    *
   * ------------------------------------------------------------------ *
   * Elke vraag heeft: tekst, ja (volgende id), nee (volgende id).
   * Elke uitkomst heeft: type 'uitkomst', titel, tekst, artikel.
   */

  var START = 'q_werk';

  var BOOM = {

    /* LET OP: deze vraag en q_schepping stellen dezelfde toets en leiden naar
       hetzelfde vak. Overweeg ze samen te voegen tot een vraag. */
    q_werk: {
      tekst: 'Gaat het om een werk?',
      toelichting: 'Een werk is een voortbrengsel van letterkunde, wetenschap of kunst.',
      ja: 'q_schepping',
      nee: 'u_geen_bescherming'
    },

    q_schepping: {
      tekst: 'Is dit onderdeel een eigen schepping met een persoonlijk stempel?',
      toelichting: 'Ligt de vorm volledig vast door een technische eis of een standaard, dan is het antwoord nee.',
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
       Die vraag levert altijd "ja" op, want elke licentie heeft voorwaarden, en
       de takken stonden omgekeerd ten opzichte van de uitkomsten. De vraag is
       hieronder zo geformuleerd dat ja en nee bij de juiste uitkomst uitkomen.
       Pas de chart op dezelfde manier aan, anders lopen tool en chart uiteen. */
    q_licentie: {
      tekst: 'Is de licentie permissief, zoals MIT of Apache 2.0?',
      toelichting: 'Nee betekent een copyleft-licentie, zoals de GPL.',
      ja: 'u_derde_permissief',
      nee: 'u_derde_copyleft'
    },

    /* LET OP: een opdrachtgever is geen werkgever. Bedoeld is: is de maker in
       dienst bij de opdrachtgever? Overweeg ook de ja-tak naar q_afstand te
       laten lopen in plaats van rechtstreeks naar de uitkomst, zodat ook bij
       eigen personeel de afstand en de broncode worden gecontroleerd. */
    q_dienst: {
      tekst: 'Was dit werk gemaakt in dienst bij een opdrachtgever?',
      toelichting: 'Een arbeidsovereenkomst met gezagsverhouding; een overeenkomst van opdracht telt niet.',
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
       vraag nog een keer: noemt de akte het al, dan hoeft de overeenkomst niet
       meer te worden geraadpleegd. Overweeg ja: 'q_afstand'. */
    q_akte_aanpassing: {
      tekst: 'Noemt de akte ook aanpassing en doorontwikkeling?',
      ja: 'q_overeenkomst',
      nee: 'q_programma'
    },

    /* LET OP: "staat er iets over" telt een uitdrukkelijk verbod als ja, en dan
       loopt de gebruiker door naar de gunstige route. Overweeg:
       "Staat in de overeenkomst dat aanpassen en doorontwikkelen is toegestaan?" */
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
       werk is, en onderbouwt dus niet dat er geen bescherming is. De juiste
       grondslag is art. 1 jo. art. 10 Aw, met Endstra en Infopaq. */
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
      titel: 'De opdrachtgever is auteursrechthebbende, maar de maker houdt persoonlijkheidsrechten',
      tekst: 'Leg de afstand van verzet tegen wijziging vast en spreek de oplevering van de broncode alsnog af voordat je laat doorontwikkelen.',
      artikel: 'art. 25 lid 3 Aw'
    },

    /* LET OP: de garanties staan in art. 45j (laden, in beeld brengen,
       foutherstel), art. 45k (reservekopie) en art. 45l (bestuderen en testen).
       Art. 45i bepaalt alleen wat bij software als verveelvoudigen geldt.
       "Laden" ontbreekt nu in de opsomming. */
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
   * 2. Opmaak                                                           *
   * ------------------------------------------------------------------ */

  var CSS = [
    '.jt{--jt-accent:#1d4ed8;--jt-ja:#15803d;--jt-nee:#b91c1c;--jt-rand:#d4d4d8;',
    '--jt-tekst:#18181b;--jt-grijs:#52525b;--jt-vlak:#f4f4f5;',
    'font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--jt-tekst);',
    'max-width:40rem;line-height:1.6}',
    '.jt *{box-sizing:border-box}',
    '.jt__vraag{font-size:1.25rem;font-weight:600;margin:0 0 .5rem}',
    '.jt__toelichting{color:var(--jt-grijs);font-size:.9rem;margin:0 0 1.25rem}',
    '.jt__knoppen{display:flex;gap:.75rem;flex-wrap:wrap}',
    '.jt__knop{flex:1 1 8rem;padding:.75rem 1.25rem;font:inherit;font-weight:600;',
    'border:1px solid var(--jt-rand);border-radius:.5rem;background:#fff;cursor:pointer}',
    '.jt__knop:hover{background:var(--jt-vlak)}',
    '.jt__knop:focus-visible{outline:2px solid var(--jt-accent);outline-offset:2px}',
    '.jt__knop--ja{border-color:var(--jt-ja);color:var(--jt-ja)}',
    '.jt__knop--nee{border-color:var(--jt-nee);color:var(--jt-nee)}',
    '.jt__uitkomst{border:1px solid var(--jt-rand);border-left:4px solid var(--jt-accent);',
    'border-radius:.25rem;padding:1.25rem;background:var(--jt-vlak)}',
    '.jt__uitkomst h3{margin:0 0 .5rem;font-size:1.15rem}',
    '.jt__uitkomst p{margin:0 0 .75rem}',
    '.jt__artikel{display:inline-block;font-size:.85rem;font-weight:600;',
    'color:var(--jt-accent);background:#fff;border:1px solid var(--jt-rand);',
    'border-radius:.25rem;padding:.15rem .5rem}',
    '.jt__pad{margin:1.5rem 0 0;padding:0;list-style:none;font-size:.85rem;color:var(--jt-grijs);',
    'border-top:1px solid var(--jt-rand);padding-top:1rem}',
    '.jt__pad li{margin:.25rem 0}',
    '.jt__pad b{font-weight:600;color:var(--jt-tekst)}',
    '.jt__acties{display:flex;gap:1rem;margin-top:1.25rem}',
    '.jt__link{font:inherit;font-size:.9rem;background:none;border:0;padding:0;',
    'color:var(--jt-accent);text-decoration:underline;cursor:pointer}',
    '.jt__disclaimer{margin-top:1.5rem;font-size:.8rem;color:var(--jt-grijs)}'
  ].join('');

  function injecteerStyles() {
    if (document.getElementById('jt-styles')) return;
    var el = document.createElement('style');
    el.id = 'jt-styles';
    el.textContent = CSS;
    document.head.appendChild(el);
  }

  /* ------------------------------------------------------------------ *
   * 3. De tool                                                          *
   * ------------------------------------------------------------------ */

  function Tool(opties) {
    this.opties = opties || {};
    this.wortel = typeof this.opties.el === 'string'
      ? document.querySelector(this.opties.el)
      : this.opties.el;

    if (!this.wortel) throw new Error('JuridischeTool: element "' + this.opties.el + '" niet gevonden.');

    this.boom = this.opties.boom || BOOM;
    this.start = this.opties.start || START;
    this.wortel.classList.add('jt');
    this.herstart();
  }

  Tool.prototype.herstart = function () {
    this.huidig = this.start;
    this.pad = [];
    this.teken();
  };

  Tool.prototype.antwoord = function (keuze) {
    var knoop = this.boom[this.huidig];
    this.pad.push({ id: this.huidig, vraag: knoop.tekst, keuze: keuze });
    this.huidig = keuze === 'ja' ? knoop.ja : knoop.nee;
    this.teken();
  };

  Tool.prototype.terug = function () {
    var vorige = this.pad.pop();
    if (vorige) this.huidig = vorige.id;
    this.teken();
  };

  Tool.prototype.teken = function () {
    var knoop = this.boom[this.huidig];
    var self = this;

    this.wortel.textContent = '';

    if (!knoop) {
      this.wortel.appendChild(maak('p', { text: 'Onbekende knoop: ' + this.huidig }));
      return;
    }

    var blok = maak('div', { attrs: { 'aria-live': 'polite' } });

    if (knoop.type === 'uitkomst') {
      var kaart = maak('div', { cls: 'jt__uitkomst' });
      kaart.appendChild(maak('h3', { text: knoop.titel }));
      kaart.appendChild(maak('p', { text: knoop.tekst }));
      if (knoop.artikel) kaart.appendChild(maak('span', { cls: 'jt__artikel', text: knoop.artikel }));
      blok.appendChild(kaart);

      if (typeof this.opties.onResult === 'function') {
        this.opties.onResult({ id: this.huidig, uitkomst: knoop, pad: this.pad.slice() });
      }
    } else {
      blok.appendChild(maak('p', { cls: 'jt__vraag', text: knoop.tekst }));
      if (knoop.toelichting) blok.appendChild(maak('p', { cls: 'jt__toelichting', text: knoop.toelichting }));

      var knoppen = maak('div', { cls: 'jt__knoppen' });
      ['ja', 'nee'].forEach(function (keuze) {
        var knop = maak('button', {
          cls: 'jt__knop jt__knop--' + keuze,
          text: keuze === 'ja' ? 'Ja' : 'Nee',
          attrs: { type: 'button' }
        });
        knop.addEventListener('click', function () { self.antwoord(keuze); });
        knoppen.appendChild(knop);
      });
      blok.appendChild(knoppen);
    }

    this.wortel.appendChild(blok);

    if (this.pad.length) {
      var lijst = maak('ol', { cls: 'jt__pad' });
      this.pad.forEach(function (stap) {
        var li = maak('li');
        li.appendChild(document.createTextNode(stap.vraag + ' '));
        li.appendChild(maak('b', { text: stap.keuze === 'ja' ? 'Ja' : 'Nee' }));
        lijst.appendChild(li);
      });
      this.wortel.appendChild(lijst);
    }

    var acties = maak('div', { cls: 'jt__acties' });
    if (this.pad.length) {
      var terug = maak('button', { cls: 'jt__link', text: 'Vorige vraag', attrs: { type: 'button' } });
      terug.addEventListener('click', function () { self.terug(); });
      acties.appendChild(terug);

      var opnieuw = maak('button', { cls: 'jt__link', text: 'Opnieuw beginnen', attrs: { type: 'button' } });
      opnieuw.addEventListener('click', function () { self.herstart(); });
      acties.appendChild(opnieuw);
    }
    this.wortel.appendChild(acties);

    this.wortel.appendChild(maak('p', {
      cls: 'jt__disclaimer',
      text: 'Deze uitkomst is een eerste indicatie op basis van je antwoorden en geen juridisch advies.'
    }));
  };

  function maak(tag, opties) {
    opties = opties || {};
    var el = document.createElement(tag);
    if (opties.cls) el.className = opties.cls;
    if (opties.text) el.textContent = opties.text;
    if (opties.attrs) {
      Object.keys(opties.attrs).forEach(function (k) { el.setAttribute(k, opties.attrs[k]); });
    }
    return el;
  }

  /* ------------------------------------------------------------------ *
   * 4. Publieke interface                                               *
   * ------------------------------------------------------------------ */

  var JuridischeTool = {
    BOOM: BOOM,
    START: START,
    init: function (opties) {
      opties = opties || {};
      if (opties.styles !== false) injecteerStyles();
      return new Tool(opties);
    }
  };

  if (typeof module === 'object' && module.exports) module.exports = JuridischeTool;
  global.JuridischeTool = JuridischeTool;

})(typeof window !== 'undefined' ? window : this);
