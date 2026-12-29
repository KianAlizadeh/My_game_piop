// Gemaakt met AI (Claude), zie de map ai-bronnen.
// Bewaart instellingen en uitslagen in localStorage.
// Als dat niet mag (bijv. privévenster) werkt het spel gewoon door zonder opslaan.

const MAX_UITSLAGEN = 10;

function leesOpslag(sleutel, standaard) {
  try {
    return JSON.parse(localStorage.getItem(sleutel)) ?? standaard;
  } catch {
    return standaard;
  }
}

function schrijfOpslag(sleutel, waarde) {
  try {
    localStorage.setItem(sleutel, JSON.stringify(waarde));
  } catch {
    // Niets aan te doen, de uitslag wordt dan niet bewaard.
  }
}

function leesUitslagen() {
  const lijst = leesOpslag('uitslagen', []);
  return Array.isArray(lijst) ? lijst : [];
}

// Zet een nieuwe uitslag bovenaan en gooit de oudste weg als de lijst vol is.
function bewaarUitslag(uitslag) {
  const lijst = leesUitslagen();
  lijst.unshift(uitslag);
  while (lijst.length > MAX_UITSLAGEN) {
    lijst.pop();
  }
  schrijfOpslag('uitslagen', lijst);
}
