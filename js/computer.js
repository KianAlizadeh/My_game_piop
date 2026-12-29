// AI-gebruik: dit bestand is geschreven met hulp van Claude (zie ai-bronnen/).
// De computertegenstanders: wie ze zijn en hoe ze nadenken.

// reactie    = seconden voordat hij op jouw slag reageert
// fout       = hoeveel pixels hij er maximaal naast kan zitten
// zietEffect = houdt rekening met kromme ballen
// mikt       = speelt expres naar de kant waar jij niet staat
// kleuren    = het uiterlijk van de pagina en de tafel; met een 'ruit'-kleur
//              krijgt de tafel een schaakbordpatroon
const TEGENSTANDERS = [
  {
    id: 'goldfish', naam: 'The Goldfish', niveau: 'Makkelijk',
    omschrijving: 'Zwemt rustig rond en vergeet dat ballen krom kunnen gaan.',
    batSnelheid: 230, reactie: 0.35, fout: 78,
    zietEffect: false, mikt: false, startSnelheid: 380, maxSnelheid: 620,
    kleuren: {
      vloer: '#ffcf33', accent: '#b93a08', tafel: '#0b7a75', ruit: null,
      net: '#064a47', bal: '#ffffff', speler: '#ff7a2f', computer: '#ffcf33'
    }
  },
  {
    id: 'shark', naam: 'The Shark', niveau: 'Gemiddeld',
    omschrijving: 'Snel en fel, maar hapt er ook vaak naast.',
    batSnelheid: 340, reactie: 0.22, fout: 64,
    zietEffect: true, mikt: false, startSnelheid: 440, maxSnelheid: 780,
    kleuren: {
      vloer: '#8db4c7', accent: '#a80f2b', tafel: '#14303f', ruit: null,
      net: '#081a24', bal: '#ffe45c', speler: '#ff5964', computer: '#b9c9d1'
    }
  },
  {
    id: 'stockfish', naam: 'The Stockfish', niveau: 'Moeilijk',
    omschrijving: 'Denkt vooruit en mikt op de hoek waar jij niet staat.',
    batSnelheid: 430, reactie: 0.12, fout: 34,
    zietEffect: true, mikt: true, startSnelheid: 500, maxSnelheid: 920,
    kleuren: {
      vloer: '#b7cf8a', accent: '#5b2a86', tafel: '#4c7038', ruit: '#5a8044',
      net: '#2a4220', bal: '#ffffff', speler: '#c79bf2', computer: '#1c1c1c'
    }
  }
];

// Zoekt een tegenstander op id. Bij een onbekend id krijg je de eerste.
function zoekTegenstander(id) {
  for (let i = 0; i < TEGENSTANDERS.length; i++) {
    if (TEGENSTANDERS[i].id === id) return TEGENSTANDERS[i];
  }
  return TEGENSTANDERS[0];
}

// Voorspelt op welke hoogte de bal bij doelX aankomt, inclusief stuiteren.
// We spelen de baan alvast af met een kopie van de bal.
function voorspelHoogte(bal, doelX, metEffect) {
  if (bal.vx <= 0) return bal.y;   // anders zou de while-loop nooit stoppen
  const kopie = { ...bal };
  if (!metEffect) kopie.effect = 0;
  while (kopie.x < doelX) {
    beweegBal(kopie, 1 / 120);
  }
  return kopie.y;
}

// Kiest waar de computer zijn batje neerzet voor de volgende slag.
function kiesPositie(tegenstander, bal, batje, spelerY) {
  const contactX = batje.x - batje.breedte / 2 - BAL_STRAAL;
  let doel = voorspelHoogte(bal, contactX, tegenstander.zietEffect);
  if (tegenstander.mikt) {
    // Bal met de onderkant van het batje raken = bal gaat naar beneden.
    const naarBeneden = spelerY < TAFEL.hoogte / 2;
    doel += (naarBeneden ? -1 : 1) * batje.hoogte * 0.25;
  }
  return doel + willekeurig(-tegenstander.fout, tegenstander.fout);
}

// Eén stapje denken. brein = { wachttijd, doelY, gekozen } en wordt bij elke slag
// van de speler opnieuw klaargezet door nieuweSlag().
function denkNa(brein, tegenstander, bal, batje, spelerY, dt) {
  if (bal.vx <= 0) {
    brein.doelY = TAFEL.hoogte / 2;   // bal gaat weg: terug naar het midden
    return;
  }
  if (brein.gekozen) return;
  brein.wachttijd -= dt;
  if (brein.wachttijd <= 0) {
    brein.doelY = kiesPositie(tegenstander, bal, batje, spelerY);
    brein.gekozen = true;
  }
}

function nieuweSlag(brein, tegenstander) {
  brein.wachttijd = tegenstander.reactie;
  brein.gekozen = false;
}
