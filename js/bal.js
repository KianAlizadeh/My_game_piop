// AI-gebruik: dit bestand is geschreven met hulp van Claude (zie ai-bronnen/).
// Alles over hoe de bal beweegt en stuitert. Afstanden in pixels, tijd in seconden.

const TAFEL = { breedte: 800, hoogte: 450 };
const BAL_STRAAL = 8;
const MAX_HOEK = 0.85;    // radialen, ongeveer 49 graden
const MAX_EFFECT = 260;

function begrens(waarde, min, max) {
  return Math.max(min, Math.min(max, waarde));
}

function willekeurig(min, max) {
  return min + Math.random() * (max - min);
}

// Zet de bal één stapje verder. Effect buigt de baan af.
// Geeft true terug als de bal de boven- of onderkant raakt.
function beweegBal(bal, dt) {
  bal.vy += bal.effect * dt;
  bal.x += bal.vx * dt;
  bal.y += bal.vy * dt;

  const boven = BAL_STRAAL;
  const onder = TAFEL.hoogte - BAL_STRAAL;
  if (bal.y >= boven && bal.y <= onder) return false;

  bal.vy = bal.y < boven ? Math.abs(bal.vy) : -Math.abs(bal.vy);
  bal.y = begrens(bal.y, boven, onder);
  bal.effect *= 0.4;   // bij een stuit raakt de bal het meeste effect kwijt
  return true;
}

// Kijkt of de bal tegen een batje aan komt (en ernaartoe beweegt).
function raaktBatje(bal, batje) {
  if (bal.vx * batje.richting > 0) return false;
  const dichtbijX = Math.abs(bal.x - batje.x) <= batje.breedte / 2 + BAL_STRAAL;
  const dichtbijY = Math.abs(bal.y - batje.y) <= batje.hoogte / 2 + BAL_STRAAL;
  return dichtbijX && dichtbijY;
}

// Slaat de bal terug. De plek op het batje bepaalt de hoek,
// de beweging van het batje bepaalt het effect.
function slaBal(bal, batje, maxSnelheid) {
  const plek = begrens((bal.y - batje.y) / (batje.hoogte / 2), -1, 1);
  const hoek = plek * MAX_HOEK;
  bal.snelheid = Math.min(bal.snelheid * 1.05, maxSnelheid);
  bal.vx = Math.cos(hoek) * bal.snelheid * batje.richting;
  bal.vy = Math.sin(hoek) * bal.snelheid;
  bal.effect = begrens(batje.vy * 0.5, -MAX_EFFECT, MAX_EFFECT);
  bal.x = batje.x + batje.richting * (batje.breedte / 2 + BAL_STRAAL);
}
