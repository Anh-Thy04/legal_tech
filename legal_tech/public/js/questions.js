/*
 * Beslisboom auteursrecht bij in opdracht ontwikkelde websites en software
 * Bijgewerkt naar de herziene flowchart van 16 december.
 *
 * Opbouw: 14 vragen, 11 uitkomsten.
 *
 * Let op de twee staarten onderaan. q_waiver_owner en q_source_owner zijn
 * inhoudelijk gelijk aan q_waiver_license en q_source_license. Ze staan apart
 * omdat de uitkomst verschilt: links is de opdrachtgever rechthebbende, rechts
 * heeft hij alleen een licentie en blijft de opdrachtnemer rechthebbende.
 * Dat onderscheid was de kern van de feedback.
 */

const START = 'q_work';

const QUESTIONS = {

    /* ---------------------------------------------------------------- *
     * 1. Is er een werk?                                                *
     * ---------------------------------------------------------------- */

    q_work: {
        text: 'Heeft dit onderdeel een eigen, oorspronkelijk karakter en draagt het het persoonlijk stempel van de maker?',
        hint: 'Een vorm die volledig vastligt door een technische eis of een standaard is geen werk. Een idee of een functionele wens evenmin.',
        yes: 'q_third_party',
        no: 'o_no_protection',
    },

    /* ---------------------------------------------------------------- *
     * 2. Van wie is het?                                                *
     * ---------------------------------------------------------------- */

    q_third_party: {
        text: 'Komt dit onderdeel van een derde?',
        hint: 'Open source, een bibliotheek, een API of SDK, of stockmateriaal zoals foto’s, iconen en templates.',
        yes: 'q_license_modify',
        no: 'q_employment',
    },

    q_license_modify: {
        text: 'Staat de licentie van de derde toe dat je dit onderdeel aanpast?',
        hint: 'Bij stockmateriaal verbiedt de licentie het maken van afgeleide werken regelmatig. Lees de voorwaarden van de leverancier.',
        yes: 'q_copyleft',
        no: 'o_third_party_forbidden',
    },

    q_copyleft: {
        text: 'Is het een copyleft-licentie, zoals GPL, AGPL of LGPL?',
        hint: 'Nee betekent een permissieve licentie, zoals MIT of Apache 2.0.',
        yes: 'o_third_party_copyleft',
        no: 'o_third_party_permissive',
    },

    q_employment: {
        text: 'Had de maker een arbeidsovereenkomst of ambtelijke aanstelling bij de opdrachtgever?',
        hint: 'Het gaat om loon, een gezagsverhouding en het verrichten van arbeid. Kijk naar wat er feitelijk gebeurde, niet naar de kop boven het contract: een stage-, opdracht- of freelanceovereenkomst telt in de regel niet.',
        yes: 'q_employment_task',
        no: 'q_deed',
    },

    q_employment_task: {
        text: 'Hoorde het maken van dit soort werk tot zijn taak, zodat de werkgever daartoe in redelijkheid opdracht had kunnen geven?',
        hint: 'Werk dat een medewerker buiten zijn taak om maakt valt er niet onder. Is schriftelijk iets anders afgesproken, antwoord dan nee.',
        yes: 'o_employer',
        no: 'q_deed',
    },

    /* ---------------------------------------------------------------- *
     * 3. Is het overgedragen, of is er alleen toestemming?              *
     * ---------------------------------------------------------------- */

    q_deed: {
        text: 'Staat in een door beide partijen ondertekend stuk dat het auteursrecht aan de opdrachtgever wordt overgedragen?',
        hint: 'Dat stuk mag de opdrachtovereenkomst zelf zijn; een apart document is niet nodig. Het gaat erom dat er staat dat het recht overgaat. Een bepaling dat je iets mág is een licentie, geen overdracht.',
        yes: 'q_deed_scope',
        no: 'q_agreement',
    },

    q_deed_scope: {
        text: 'Dekt dat stuk dit onderdeel en het recht om aan te passen en door te ontwikkelen?',
        hint: 'De overdracht reikt niet verder dan er staat. Herbruikbare basiscode en frameworks van de opdrachtnemer vallen er vaak buiten. Is de overdrager een zzp’er, dan wordt onduidelijkheid in zijn voordeel uitgelegd.',
        yes: 'q_waiver_owner',
        no: 'q_agreement',
    },

    q_agreement: {
        text: 'Staat in de overeenkomst dat de opdrachtgever het product mag laten aanpassen en doorontwikkelen?',
        hint: 'Een uitdrukkelijk verbod is een nee. Staat er niets over, dan ook nee: dan geldt alleen de stilzwijgende licentie voor het gebruik waarvoor de opdracht is gegeven.',
        yes: 'q_waiver_license',
        no: 'q_software',
    },

    /* ---------------------------------------------------------------- *
     * 4a. Staart: de opdrachtgever is rechthebbende                     *
     * ---------------------------------------------------------------- */

    q_waiver_owner: {
        text: 'Heeft de maker afstand gedaan van zijn recht zich te verzetten tegen wijziging van het werk?',
        hint: 'Alleen van het verzetsrecht tegen wijziging kan afstand worden gedaan, niet van het verzet tegen aantasting die zijn eer of naam schaadt.',
        yes: 'q_source_owner',
        no: 'o_owner_limited',
    },

    q_source_owner: {
        text: 'Zijn de broncode en de toegang tot de repository opgeleverd?',
        hint: 'Denk ook aan de documentatie en aan hosting- en domeinaccounts op naam van de opdrachtgever.',
        yes: 'o_owner_full',
        no: 'o_owner_limited',
    },

    /* ---------------------------------------------------------------- *
     * 4b. Staart: er is alleen een licentie                             *
     * ---------------------------------------------------------------- */

    q_waiver_license: {
        text: 'Heeft de maker afstand gedaan van zijn recht zich te verzetten tegen wijziging van het werk?',
        hint: 'Alleen van het verzetsrecht tegen wijziging kan afstand worden gedaan, niet van het verzet tegen aantasting die zijn eer of naam schaadt.',
        yes: 'q_source_license',
        no: 'o_license_limited',
    },

    q_source_license: {
        text: 'Zijn de broncode en de toegang tot de repository opgeleverd?',
        hint: 'Denk ook aan de documentatie en aan hosting- en domeinaccounts op naam van de opdrachtgever.',
        yes: 'o_license_full',
        no: 'o_license_limited',
    },

    q_software: {
        text: 'Is dit onderdeel een computerprogramma?',
        hint: 'Een grotendeels statische website is dat niet.',
        yes: 'o_developer_software',
        no: 'o_developer_website',
    },

    /* ---------------------------------------------------------------- *
     * Uitkomsten                                                        *
     * ---------------------------------------------------------------- */

    o_no_protection: {
        type: 'outcome',
        title: 'Geen auteursrecht op dit onderdeel',
        text: 'Niemand kan zich hierop beroepen. Let wel op afspraken over geheimhouding of exclusiviteit.',
        article: 'art. 1 jo. art. 10 Aw',
    },

    o_third_party_forbidden: {
        type: 'outcome',
        title: 'Nee: de licentie verbiedt bewerken',
        text: 'De derde is rechthebbende en staat het maken van afgeleide werken niet toe. Vervang het onderdeel of koop een ruimere licentie.',
        article: 'art. 2 lid 2 Aw',
    },

    o_third_party_permissive: {
        type: 'outcome',
        title: 'De derde is rechthebbende',
        text: 'Aanpassen en doorontwikkelen mag binnen de licentie. Behoud de licentietekst en de auteursvermelding en leef de voorwaarden na.',
        article: 'art. 2 lid 2 Aw',
    },

    o_third_party_copyleft: {
        type: 'outcome',
        title: 'De derde is rechthebbende',
        text: 'Aanpassen mag. Copyleft kan bij verspreiding eisen dat het geheel onder dezelfde licentie en met broncode wordt verspreid. Ga na of dat jullie product raakt en vervang de component zo nodig.',
        article: 'art. 2 lid 2 Aw',
    },

    o_employer: {
        type: 'outcome',
        title: 'De opdrachtgever is rechthebbende',
        text: 'Het auteursrecht is van rechtswege bij de werkgever ontstaan; er is geen akte nodig. Aanpassen en doorontwikkelen mag.',
        article: 'art. 7 Aw',
    },

    o_owner_full: {
        type: 'outcome',
        title: 'De opdrachtgever is rechthebbende',
        text: 'Het recht is overgedragen, de afstand is geregeld en de broncode is er. Aanpassen en doorontwikkelen door een andere partij mag.',
        article: 'art. 3:84 BW jo. art. 2 lid 3 Aw',
    },

    o_owner_limited: {
        type: 'outcome',
        title: 'De opdrachtgever is rechthebbende, maar er moet nog iets worden geregeld',
        text: 'Leg de afstand van verzet tegen wijziging vast, of spreek de oplevering van de broncode alsnog af voordat je laat doorontwikkelen.',
        article: 'art. 25 lid 3 Aw',
    },

    o_license_full: {
        type: 'outcome',
        title: 'De opdrachtnemer is rechthebbende, doorontwikkelen mag',
        text: 'Er is geen overdracht, dus het auteursrecht blijft bij de opdrachtnemer. De overeenkomst staat aanpassen en doorontwikkelen wel toe. Je kunt daardoor niet optreden tegen een derde die de code kopieert, en de opdrachtnemer mag dezelfde code bij een andere klant gebruiken.',
        article: 'art. 2 lid 2 Aw',
    },

    o_license_limited: {
        type: 'outcome',
        title: 'De opdrachtnemer is rechthebbende, er moet nog iets worden geregeld',
        text: 'De overeenkomst staat aanpassen toe, maar leg de afstand van verzet tegen wijziging vast of spreek de oplevering van de broncode af.',
        article: 'art. 2 lid 2 jo. art. 25 lid 3 Aw',
    },

    o_developer_software: {
        type: 'outcome',
        title: 'De opdrachtnemer is rechthebbende',
        text: 'Laden, in beeld brengen, foutherstel, een reservekopie maken en testen zijn wettelijk verzekerd. Voor nieuwe functionaliteit moet je toestemming vragen. Functioneel nabouwen zonder de code over te nemen is een alternatief.',
        article: 'art. 45j tot en met 45l Aw',
    },

    o_developer_website: {
        type: 'outcome',
        title: 'De opdrachtnemer is rechthebbende',
        text: 'Er geldt geen wettelijke ondergrens. Vraag toestemming, of kom alsnog een ruimere licentie of een overdracht overeen.',
        article: 'art. 2 lid 2 jo. art. 13 Aw',
    },
};