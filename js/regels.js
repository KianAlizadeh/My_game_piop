// AI-gebruik: dit bestand is geschreven met hulp van Claude (zie ai-bronnen/).
// Spelregels van tafeltennis. Hier staat alleen rekenwerk, niets over het scherm.

// Geeft 'speler' of 'computer' terug als iemand gewonnen heeft, anders null.
// Je wint pas met minstens twee punten verschil.
function bepaalWinnaar(score, doel) {
  const verschil = score.speler - score.computer;
  if (score.speler >= doel && verschil >= 2) return 'speler';
  if (score.computer >= doel && verschil <= -2) return 'computer';
  return null;
}

// Bepaalt wie er moet serveren. Normaal wissel je om de twee punten,
// maar vanaf 'deuce' (bijv. 10-10) om het punt.
function bepaalServeerder(score, doel, eersteServeerder) {
  const gespeeld = score.speler + score.computer;
  const deuce = score.speler >= doel - 1 && score.computer >= doel - 1;
  const beurt = deuce ? gespeeld : Math.floor(gespeeld / 2);
  // Bij het begin van deuce zijn er (doel - 1) wissels geweest, een even getal
  // bij 5, 11 en 21. Daarom loopt de volgorde gewoon goed door.
  return beurt % 2 === 0 ? eersteServeerder : tegenpartij(eersteServeerder);
}

function tegenpartij(kant) {
  return kant === 'speler' ? 'computer' : 'speler';
}
