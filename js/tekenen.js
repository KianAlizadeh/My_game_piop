// AI-gebruik: dit bestand is geschreven met hulp van Claude (zie ai-bronnen/).
// Tekent de tafel, de batjes en de bal op het canvas.

const KLEUR = {
  tafel: '#22567a', lijn: '#f2efe6', bal: '#f6a623',
  speler: '#b8322a', computer: '#23211f', hout: '#c89a62'
};

// Maakt het canvas scherp op schermen met veel pixels.
function maakCanvasKlaar(canvas) {
  const schaal = window.devicePixelRatio || 1;
  canvas.width = Math.round(TAFEL.breedte * schaal);
  canvas.height = Math.round(TAFEL.hoogte * schaal);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(schaal, 0, 0, schaal, 0, 0);
  return ctx;
}

function tekenTafel(ctx) {
  const { breedte, hoogte } = TAFEL;
  ctx.fillStyle = KLEUR.tafel;
  ctx.fillRect(0, 0, breedte, hoogte);

  ctx.strokeStyle = KLEUR.lijn;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, breedte - 6, hoogte - 6);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, hoogte / 2);
  ctx.lineTo(breedte, hoogte / 2);
  ctx.stroke();

  // Het net: een donkere strook met een touwtje om de 10 pixels.
  ctx.fillStyle = '#173a52';
  ctx.fillRect(breedte / 2 - 4, 0, 8, hoogte);
  ctx.fillStyle = KLEUR.lijn;
  for (let y = 5; y < hoogte; y += 10) {
    ctx.fillRect(breedte / 2 - 4, y, 8, 1);
  }
}

// Van boven gezien is een batje een smal plankje: hout met rubber aan de voorkant.
function tekenBatje(ctx, batje, kleur) {
  const links = batje.x - batje.breedte / 2;
  const boven = batje.y - batje.hoogte / 2;
  const helft = batje.breedte / 2;
  ctx.fillStyle = KLEUR.hout;
  ctx.fillRect(links, boven, batje.breedte, batje.hoogte);
  ctx.fillStyle = kleur;
  ctx.fillRect(batje.richting > 0 ? batje.x : links, boven, helft, batje.hoogte);
}

// Tekent de bal met een spoor van zijn vorige plekken.
// Bij een effectbal zie je het spoor krom lopen.
function tekenBal(ctx, bal, spoor) {
  ctx.fillStyle = KLEUR.bal;
  for (let i = 0; i < spoor.length; i++) {
    const deel = (i + 1) / spoor.length;
    ctx.globalAlpha = deel * 0.3;
    tekenCirkel(ctx, spoor[i].x, spoor[i].y, BAL_STRAAL * deel);
  }
  ctx.globalAlpha = 1;
  tekenCirkel(ctx, bal.x, bal.y, BAL_STRAAL);
}

function tekenCirkel(ctx, x, y, straal) {
  ctx.beginPath();
  ctx.arc(x, y, straal, 0, Math.PI * 2);
  ctx.fill();
}

function tekenSpel(ctx, spel) {
  tekenTafel(ctx);
  tekenBatje(ctx, spel.speler, KLEUR.speler);
  tekenBatje(ctx, spel.computer, KLEUR.computer);
  tekenBal(ctx, spel.bal, spel.spoor);
}
