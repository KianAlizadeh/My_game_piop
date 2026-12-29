// AI-gebruik: dit bestand is geschreven met hulp van Claude (zie ai-bronnen/).
// Koppelt de pagina aan het spel: schermen, knoppen, toetsen en de spel-lus.

const element = (id) => document.getElementById(id);
const SCHERMEN = ['menu', 'uitleg', 'uitslagen', 'wedstrijd'];

const canvas = element('canvas');
const ctx = maakCanvasKlaar(canvas);
const invoer = { omhoog: false, omlaag: false, muisY: null };

let spel = null;
let spelerNaam = 'Speler';
let gepauzeerd = false;
let vorigeTijd = 0;
let tegoed = 0;                 // tijd die het spel nog moet inhalen

/* ---------- Schermen ---------- */

function toonScherm(naam) {
  for (const scherm of SCHERMEN) {
    element(scherm).hidden = scherm !== naam;
  }
  window.scrollTo(0, 0);
}

// Maakt voor elke tegenstander uit de lijst een keuzerondje in het menu.
function vulTegenstanders(gekozenId) {
  for (const tegenstander of TEGENSTANDERS) {
    const label = document.createElement('label');
    label.className = 'tegenstander';
    label.innerHTML = `
      <input type="radio" name="tegenstander" value="${tegenstander.id}">
      <span><strong>${tegenstander.naam}</strong><small>${tegenstander.omschrijving}</small></span>
      <span class="niveau">${tegenstander.niveau}</span>`;
    label.querySelector('input').checked = tegenstander.id === gekozenId;
    element('tegenstanders').append(label);
  }
}

function toonUitslagen() {
  const lijst = leesUitslagen();
  const rijen = lijst.map((uitslag) => {
    const rij = document.createElement('tr');
    const cellen = [uitslag.datum, uitslag.speler, uitslag.tegen, uitslag.stand, uitslag.rally];
    for (const tekst of cellen) {
      rij.insertCell().textContent = tekst;   // textContent, want de naam is vrije invoer
    }
    return rij;
  });
  element('uitslagen-lijst').replaceChildren(...rijen);
  element('uitslagen-tabel').hidden = lijst.length === 0;
  element('wis-uitslagen').hidden = lijst.length === 0;
  element('geen-uitslagen').hidden = lijst.length > 0;
  toonScherm('uitslagen');
}

/* ---------- Instellingen ---------- */

function leesFormulier() {
  const velden = element('instellingen').elements;
  return {
    naam: velden.naam.value.trim(),
    tegenstander: velden.tegenstander.value,
    doel: Number(velden.doel.value),
    geluid: velden.geluid.checked
  };
}

function herstelInstellingen() {
  const bewaard = leesOpslag('instellingen', {});
  vulTegenstanders(zoekTegenstander(bewaard.tegenstander).id);
  const velden = element('instellingen').elements;
  if (typeof bewaard.naam === 'string') velden.naam.value = bewaard.naam.slice(0, 14);
  if ([5, 11, 21].includes(bewaard.doel)) velden.doel.value = String(bewaard.doel);
  velden.geluid.checked = bewaard.geluid !== false;
  toonKleurenVanKeuze();
}

// De pagina krijgt meteen de kleuren van de tegenstander die je aanklikt.
function toonKleurenVanKeuze() {
  kleurPagina(zoekTegenstander(leesFormulier().tegenstander).kleuren);
}

/* ---------- Wedstrijd ---------- */

function startWedstrijd() {
  const keuze = leesFormulier();
  schrijfOpslag('instellingen', keuze);
  zetGeluid(keuze.geluid);
  startAudio();

  spelerNaam = keuze.naam || 'Speler';
  spel = maakSpel(zoekTegenstander(keuze.tegenstander), keuze.doel);
  invoer.omhoog = invoer.omlaag = false;
  invoer.muisY = null;

  element('naam-speler').textContent = spelerNaam;
  element('naam-computer').textContent = spel.tegenstander.naam;
  toonScherm('wedstrijd');
  gaVerder();
}

function pauzeer() {
  if (!spel || gepauzeerd || spel.fase === 'klaar') return;
  gepauzeerd = true;
  toonVenster('Pauze', `Het staat ${spel.score.speler}-${spel.score.computer}.`, true);
}

function gaVerder() {
  gepauzeerd = false;
  invoer.omhoog = invoer.omlaag = false;
  element('venster').hidden = true;
  canvas.focus();
}

function stopWedstrijd() {
  spel = null;
  toonScherm('menu');
}

function toonVenster(titel, tekst, kanVerder) {
  element('venster-titel').textContent = titel;
  element('venster-tekst').textContent = tekst;
  element('verder').hidden = !kanVerder;
  element('opnieuw').textContent = kanVerder ? 'Opnieuw beginnen' : 'Revanche';
  element('venster').hidden = false;
  element(kanVerder ? 'verder' : 'opnieuw').focus();
}

function rondAf() {
  const stand = `${spel.score.speler}-${spel.score.computer}`;
  const naam = spel.tegenstander.naam;
  bewaarUitslag({
    datum: new Date().toLocaleDateString('nl-NL'),
    speler: spelerNaam, tegen: naam, stand, rally: spel.langsteRally
  });
  const seconden = Math.round(spel.speeltijd);
  const tijd = `${Math.floor(seconden / 60)}:${String(seconden % 60).padStart(2, '0')}`;
  toonVenster(
    spel.winnaar === 'speler' ? 'Gewonnen!' : `${naam} wint`,
    `Eindstand ${stand}. Langste rally: ${spel.langsteRally}${spel.langsteRally === 1 ? ' slag' : ' slagen'}. Speeltijd: ${tijd}.`,
    false
  );
}

// Zet een tekst alleen in de pagina als hij veranderd is.
function zetTekst(id, tekst) {
  if (element(id).textContent !== String(tekst)) element(id).textContent = tekst;
}

function werkSchermBij() {
  zetTekst('score-speler', spel.score.speler);
  zetTekst('score-computer', spel.score.computer);
  let melding = '';
  if (spel.fase === 'opslag') {
    melding = spel.serveerder === 'speler'
      ? 'Jouw opslag: druk op spatie of klik'
      : `Opslag van ${spel.tegenstander.naam}`;
  }
  zetTekst('melding', melding);
}

// Wordt elke beeldverversing aangeroepen. Hoe snel het scherm ook is,
// het spel rekent in vaste stapjes en loopt dus overal even snel.
function spelLus(tijd) {
  const verstreken = Math.min((tijd - vorigeTijd) / 1000, 0.1);
  vorigeTijd = tijd;
  if (spel) {
    if (!gepauzeerd && spel.fase !== 'klaar') {
      tegoed += verstreken;
      while (tegoed >= STAP) {
        werkSpelBij(spel, invoer, STAP);
        tegoed -= STAP;
      }
      if (spel.fase === 'klaar') rondAf();
    }
    werkSchermBij();
    tekenSpel(ctx, spel);
  }
  requestAnimationFrame(spelLus);
}

/* ---------- Besturing ---------- */

const TOETSEN = { ArrowUp: 'omhoog', KeyW: 'omhoog', ArrowDown: 'omlaag', KeyS: 'omlaag' };

function toetsIngedrukt(event) {
  if (!spel || spel.fase === 'klaar') return;
  if (event.code === 'KeyP' || event.code === 'Escape') {
    if (event.repeat) return;
    if (gepauzeerd) gaVerder();
    else pauzeer();
    return;
  }
  if (gepauzeerd) return;
  if (TOETSEN[event.code]) {
    invoer[TOETSEN[event.code]] = true;
    event.preventDefault();     // anders scrolt de pagina mee
  } else if (event.code === 'Space' && event.target.tagName !== 'BUTTON') {
    event.preventDefault();
    if (spel.serveerder === 'speler') slaOp(spel);
  }
}

function toetsLosgelaten(event) {
  if (TOETSEN[event.code]) invoer[TOETSEN[event.code]] = false;
}

// Rekent de plek van de muis om naar de hoogte op de tafel.
function volgMuis(event) {
  const vak = canvas.getBoundingClientRect();
  if (vak.height === 0) return;
  invoer.muisY = (event.clientY - vak.top) / vak.height * TAFEL.hoogte;
}

function klikOpTafel(event) {
  volgMuis(event);
  if (spel && !gepauzeerd && spel.serveerder === 'speler') slaOp(spel);
}

element('instellingen').addEventListener('submit', (event) => {
  event.preventDefault();
  startWedstrijd();
});
element('tegenstanders').addEventListener('change', toonKleurenVanKeuze);
element('naar-uitleg').addEventListener('click', () => toonScherm('uitleg'));
element('naar-uitslagen').addEventListener('click', toonUitslagen);
element('wis-uitslagen').addEventListener('click', () => {
  if (!confirm('Weet je zeker dat je alle uitslagen wilt wissen?')) return;
  schrijfOpslag('uitslagen', []);
  toonUitslagen();
});
for (const knop of document.querySelectorAll('.terug')) {
  knop.addEventListener('click', () => toonScherm('menu'));
}
element('pauze').addEventListener('click', pauzeer);
element('verder').addEventListener('click', gaVerder);
element('opnieuw').addEventListener('click', startWedstrijd);
element('stoppen').addEventListener('click', stopWedstrijd);

document.addEventListener('keydown', toetsIngedrukt);
document.addEventListener('keyup', toetsLosgelaten);
element('wedstrijd').addEventListener('pointermove', volgMuis);
canvas.addEventListener('pointerdown', klikOpTafel);
window.addEventListener('blur', pauzeer);   // andere tab of ander venster

herstelInstellingen();
requestAnimationFrame(spelLus);
