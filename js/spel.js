// AI-gebruik: dit bestand is geschreven met hulp van Claude (zie ai-bronnen/).
// Eén wedstrijd: de stand, de besturing van de batjes en de spel-lus.

const STAP = 1 / 120;           // het spel rekent altijd in even grote stapjes
const TOETS_SNELHEID = 480;
const MUIS_SNELHEID = 900;
const SPOOR_LENGTE = 14;

function maakBatje(x, richting) {
  return { x, y: TAFEL.hoogte / 2, vy: 0, breedte: 12, hoogte: 84, richting };
}

// Maakt alle gegevens voor een nieuwe wedstrijd.
function maakSpel(tegenstander, doel) {
  const spel = {
    tegenstander, doel,
    speler: maakBatje(30, 1),
    computer: maakBatje(TAFEL.breedte - 30, -1),
    bal: { x: 0, y: 0, vx: 0, vy: 0, effect: 0, snelheid: 0 },
    spoor: [],
    brein: { wachttijd: 0, doelY: TAFEL.hoogte / 2, gekozen: false },
    score: { speler: 0, computer: 0 },
    eersteServeerder: Math.random() < 0.5 ? 'speler' : 'computer',
    serveerder: null,
    fase: 'opslag',             // 'opslag', 'rally' of 'klaar'
    wachttijd: 0,
    rally: 0,
    langsteRally: 0,
    speeltijd: 0,
    winnaar: null
  };
  zetOpslagKlaar(spel);
  return spel;
}

function zetOpslagKlaar(spel) {
  spel.fase = 'opslag';
  spel.serveerder = bepaalServeerder(spel.score, spel.doel, spel.eersteServeerder);
  spel.wachttijd = spel.serveerder === 'computer' ? 1.3 : 0.4;
  spel.rally = 0;
  spel.spoor = [];
  spel.brein.doelY = willekeurig(120, TAFEL.hoogte - 120);
  plakBalAanBatje(spel);
}

// Tijdens de opslag ligt de bal tegen het batje van de serveerder.
function plakBalAanBatje(spel) {
  const batje = spel[spel.serveerder];
  spel.bal.x = batje.x + batje.richting * (batje.breedte / 2 + BAL_STRAAL);
  spel.bal.y = batje.y;
}

function slaOp(spel) {
  if (spel.fase !== 'opslag' || spel.wachttijd > 0) return;
  const batje = spel[spel.serveerder];
  const { bal, tegenstander } = spel;
  bal.snelheid = tegenstander.startSnelheid;
  bal.vx = bal.snelheid * batje.richting;
  bal.vy = begrens(batje.vy * 0.4, -200, 200) + willekeurig(-110, 110);
  bal.effect = 0;
  spel.fase = 'rally';
  nieuweSlag(spel.brein, tegenstander);
  speelTik(520);
}

// Verplaatst een batje richting doelY, maar nooit sneller dan maxSnelheid.
function beweegBatje(batje, doelY, maxSnelheid, dt) {
  const halve = batje.hoogte / 2;
  const doel = begrens(doelY, halve, TAFEL.hoogte - halve);
  const verschil = begrens(doel - batje.y, -maxSnelheid * dt, maxSnelheid * dt);
  batje.y += verschil;
  batje.vy = verschil / dt;
}

function beweegSpeler(spel, invoer, dt) {
  const richting = (invoer.omlaag ? 1 : 0) - (invoer.omhoog ? 1 : 0);
  if (richting !== 0) {
    invoer.muisY = null;        // toetsen gaan voor de muis
    beweegBatje(spel.speler, spel.speler.y + richting * 100, TOETS_SNELHEID, dt);
  } else if (invoer.muisY !== null) {
    beweegBatje(spel.speler, invoer.muisY, MUIS_SNELHEID, dt);
  } else {
    spel.speler.vy = 0;
  }
}

function verwerkSlag(spel, kant) {
  slaBal(spel.bal, spel[kant], spel.tegenstander.maxSnelheid);
  spel.rally++;
  spel.langsteRally = Math.max(spel.langsteRally, spel.rally);
  if (kant === 'speler') nieuweSlag(spel.brein, spel.tegenstander);
  speelTik(kant === 'speler' ? 520 : 440);
}

function geefPunt(spel, kant) {
  spel.score[kant]++;
  spel.winnaar = bepaalWinnaar(spel.score, spel.doel);
  speelTik(kant === 'speler' ? 780 : 200, 0.25);
  if (spel.winnaar) {
    spel.fase = 'klaar';
  } else {
    zetOpslagKlaar(spel);
  }
}

// Rekent het hele spel één stapje verder.
function werkSpelBij(spel, invoer, dt) {
  if (spel.fase === 'klaar') return;
  const { bal, speler, computer, brein, tegenstander } = spel;
  spel.speeltijd += dt;

  beweegSpeler(spel, invoer, dt);
  if (spel.fase === 'rally') {
    denkNa(brein, tegenstander, bal, computer, speler.y, dt);
  }
  beweegBatje(computer, brein.doelY, tegenstander.batSnelheid, dt);

  if (spel.fase === 'opslag') {
    spel.wachttijd = Math.max(0, spel.wachttijd - dt);
    plakBalAanBatje(spel);
    if (spel.serveerder === 'computer') slaOp(spel);
    return;
  }

  spel.spoor.push({ x: bal.x, y: bal.y });
  if (spel.spoor.length > SPOOR_LENGTE) spel.spoor.shift();

  if (beweegBal(bal, dt)) speelTik(300, 0.03);
  if (raaktBatje(bal, speler)) verwerkSlag(spel, 'speler');
  else if (raaktBatje(bal, computer)) verwerkSlag(spel, 'computer');
  else if (bal.x < -BAL_STRAAL) geefPunt(spel, 'computer');
  else if (bal.x > TAFEL.breedte + BAL_STRAAL) geefPunt(spel, 'speler');
}
