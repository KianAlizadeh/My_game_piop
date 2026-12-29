# Kantinepingpong

Praktische opdracht JavaScript.

## Groepsleden

- [naam 1 invullen]
- [naam 2 invullen]

## Het programma

Een pingpongspel in de browser. Je speelt tegen een van de drie computertegenstanders
en kiest zelf of je tot 5, 11 of 21 punten speelt.

**Starten:** open `index.html` in een browser. Je hoeft niets te installeren.

**Besturing**

| Actie | Toets |
| --- | --- |
| Batje bewegen | muis, vinger, pijltjes of W en S |
| Opslaan | spatie of klikken |
| Pauze | P of Esc |

**Wat zit erin**

- De regels van tafeltennis: om de twee punten wisselen van opslag en winnen met twee punten verschil.
- Effect: beweeg je batje tijdens het raken en de bal vliegt met een bocht.
- The Goldfish houdt geen rekening met effect. The Stockfish mikt op de hoek waar je niet staat.
- Elke tegenstander heeft eigen kleuren. The Stockfish is ook een schaakprogramma, dus zijn tafel is een schaakbord.
- De laatste tien uitslagen worden bewaard in de browser.

## De code

| Bestand | Wat het doet |
| --- | --- |
| `js/regels.js` | wie wint en wie serveert |
| `js/bal.js` | bewegen, stuiteren, raken en effect |
| `js/computer.js` | de tegenstanders en hoe ze denken |
| `js/tekenen.js` | tekenen op het canvas |
| `js/geluid.js` | tikjes voor de bal |
| `js/opslag.js` | instellingen en uitslagen bewaren |
| `js/spel.js` | het verloop van een wedstrijd |
| `js/menu.js` | schermen, knoppen, toetsen en de spel-lus |

**Waar staan de verplichte onderdelen?**

- Functies: in elk bestand, bijvoorbeeld `bepaalWinnaar`, `voorspelHoogte` en `slaBal`.
- For-loop: `zoekTegenstander` in `js/computer.js`, en het net, het schaakbord en het balspoor in `js/tekenen.js`.
- While-loop: `voorspelHoogte` in `js/computer.js` speelt de baan van de bal alvast af tot hij bij het batje is.
- List: `TEGENSTANDERS` in `js/computer.js`, het balspoor in `js/spel.js` en de uitslagen in `js/opslag.js`.

## AI-gebruik

De code, de opmaak en de tekst van deze readme zijn gemaakt met Claude (Claude Code).
Bovenaan elk bestand staat een comment die dat aangeeft. De prompts staan in
[`ai-bronnen/ai-gesprek.pdf`](ai-bronnen/ai-gesprek.pdf).

[Aanvullen: wat hebben jullie zelf bedacht, aangepast of toegevoegd?]

## Reflectie

[Iedereen schrijft zijn eigen reflectie van minstens 300 woorden, in lopende tekst.]

### Reflectie van [naam 1]

[Verwerk deze vragen:]

- Wat heb je geleerd, en welke techniek of welk concept heb je goed leren gebruiken?
- Wat vond je lastig en hoe heb je dat aangepakt?
- Hoe verliep de samenwerking en hoe waren de taken verdeeld?
- Wat ging goed en wat had beter gekund?
- Waarom dit onderwerp, en welke keuzes heb je gemaakt?
- Welke ontwerpkeuze was belangrijk, en waarom heb je die gemaakt?
- Hoe kijk je terug op je eigen inzet en waar ben je trots op?
- Wat zou je een volgende keer anders doen?

### Reflectie van [naam 2]

[Zelfde vragen, eigen antwoorden.]
