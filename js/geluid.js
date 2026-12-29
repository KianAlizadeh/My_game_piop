// AI-gebruik: dit bestand is geschreven met hulp van Claude (zie ai-bronnen/).
// Korte tikjes voor de bal, gemaakt met de Web Audio API (geen geluidsbestanden).

let audio = null;
let geluidAan = true;

function zetGeluid(aan) {
  geluidAan = aan;
}

// Browsers staan geluid pas toe na een klik of toets, dus roep dit dan pas aan.
function startAudio() {
  if (!window.AudioContext) return;
  if (!audio) audio = new AudioContext();
  if (audio.state === 'suspended') audio.resume();
}

function speelTik(toonhoogte, duur = 0.06) {
  if (!geluidAan || !audio) return;
  const toon = audio.createOscillator();
  const volume = audio.createGain();
  toon.type = 'triangle';
  toon.frequency.value = toonhoogte;
  volume.gain.setValueAtTime(0.2, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duur);
  toon.connect(volume).connect(audio.destination);
  toon.start();
  toon.stop(audio.currentTime + duur);
}
