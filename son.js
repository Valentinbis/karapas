// Karapas : musiques en boucle et bruitages. Rien ne part avant le premier toucher (regle des navigateurs).
const DUREES = {"carte": 57.6, "lacs": 51.2, "volcan": 52.60274, "dormelac": 48.60759, "ignaroc": 45.71429, "arene": 42.35294, "temple": 45.71429, "astre": 54.08451, "asterion": 46.82927, "dos": 57.31343, "karapas": 51.2, "envers": 47.21311, "sansvisage": 48.60759}, MARGE = .25;   // duree exacte des boucles ; chaque fichier deborde de .25 s des deux cotes
const BRUITS = {"clic": [0.0, 0.0499, 0.304], "valide": [0.0799, 0.5, 0.259], "refus": [0.6099, 0.16, 0.25], "elan": [0.7999, 0.2328, 0.182], "coup_feu": [1.0627, 0.2845, 0.546], "coup_eau": [1.3772, 0.245, 0.581], "coup_nature": [1.6522, 0.1924, 0.659], "coup_foudre": [1.8746, 0.3, 0.855], "coup_lumiere": [2.2046, 0.6963, 0.956], "coup_ombre": [2.9309, 0.42, 0.571], "etincelle": [3.3809, 0.7422, 1.357], "fureur": [4.1531, 1.607, 0.954], "deluge": [5.7901, 0.6061, 0.793], "soin": [6.4262, 1.3, 0.308], "garde": [7.7562, 0.5234, 1.136], "vague": [8.3096, 1.2, 0.421], "charge": [9.5396, 1.5, 1.02], "eruption": [11.0696, 2.3174, 1.413], "brise": [13.417, 1.3246, 0.945], "rugit_ignaroc": [14.7716, 2.7, 0.656], "rugit_vesna": [17.5016, 2.5998, 0.535], "rugit_geant": [20.1314, 1.4999, 0.549], "mort": [21.6613, 0.6, 0.475], "mort_gardien": [22.2913, 3.163, 0.821], "portail": [25.4843, 1.25, 0.458], "revele": [26.7643, 0.7, 0.551], "revele_heros": [27.4943, 2.5, 0.806], "evolution": [30.0243, 4.5, 0.946], "niveau": [34.5543, 0.9, 0.326], "bulle": [35.4843, 1.5911, 0.511], "maree": [37.1054, 2.729, 1.342], "marque": [39.8644, 1.3998, 0.537], "meteore": [41.2942, 1.6785, 0.927], "eclipse": [43.0027, 5.7978, 1.413], "rugit_asterion": [48.8305, 2.4934, 0.654], "seisme": [51.3539, 2.6268, 1.037], "sceau": [54.0107, 1.2373, 0.865], "sceaux": [55.278, 2.1999, 0.493], "rugit_karapas": [57.5079, 2.897, 0.913], "rugit_sansvisage": [60.435, 3.6485, 0.795], "vole": [64.1135, 1.37, 0.721]};   // effets.wav : [debut, duree, volume]
const Son = (() => {
  let c = null, bm, be, voulu = null, joue = null, effets = null, fin = 0; const tampons = {}, dernier = {}; let voix = 0;
  const vol = (k) => { let v; try { v = etat[k]; } catch (e) { } return Math.max(0, Math.min(1, v ?? (k === 'vm' ? .6 : .8))); }, courbe = (v) => v * v;
  const lis = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }).then((b) => new Promise((ok, non) => { const p = c.decodeAudioData(b, ok, non); p?.catch?.(non); }));
  const morceau = (n) => tampons[n] ||= lis(`son/${n}.mp3`).catch((e) => { delete tampons[n]; throw e; });
  function ouvre() {
    if (c) { if (c.state !== 'running' && !document.hidden) c.resume().catch(() => {}); return; } const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
    try { c = new K({ latencyHint: 'interactive' }); } catch (e) { return; }
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .16; lim.connect(c.destination); bm = c.createGain(); be = c.createGain(); bm.connect(lim); be.connect(lim); regle(); c.resume().catch(() => {});
    lis('son/effets.wav').then((b) => { effets = b; }).catch(() => {}); if (voulu) lance(voulu);
  }
  function regle() { if (!c) return; bm.gain.setTargetAtTime(courbe(vol('vm')) * .9, c.currentTime, .03); be.gain.setTargetAtTime(courbe(vol('ve')) * 1.25, c.currentTime, .03); }
  function coupeMusique(d = .6) { if (!joue) return; const j = joue, t = c.currentTime; joue = null; j.g.gain.cancelScheduledValues(t); j.g.gain.setValueAtTime(j.g.gain.value, t); j.g.gain.linearRampToValueAtTime(0, t + d); j.s.stop(t + d + .05); }
  async function lance(n) {
    let b; try { b = await morceau(n); } catch (e) { return; } if (voulu !== n || joue?.n === n || c.currentTime < fin) return; coupeMusique();
    const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime; s.buffer = b; s.loop = true; s.loopStart = MARGE; s.loopEnd = MARGE + DUREES[n]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .35); s.connect(g).connect(bm); s.start(t, MARGE); joue = { n, s, g }; for (const k in tampons) if (k !== n && DUREES[k] && k !== 'carte' && Object.keys(tampons).length > 6) delete tampons[k];
  }
  return {
    ouvre, regle, vol, get etat() { return { ctx: c?.state, voulu, joue: joue?.n, effets: !!effets, voix }; },
    musique(n) { if (voulu === n && (joue || !c)) return; voulu = n; fin = 0; if (c) lance(n); },
    dort() { c?.suspend().catch(() => {}); },
    prepare(n) { if (c) morceau(n).catch(() => {}); },
    async jingle(n, ensuite) {   // coupe la musique, joue une fois, puis reprend
      voulu = ensuite; if (!c) return; coupeMusique(.25); let b; try { b = await morceau(n); } catch (e) { return; } if (voulu !== ensuite || joue) return; const s = c.createBufferSource(), g = c.createGain(), j = { n, s, g }, f = fin = c.currentTime + b.duration - .8; s.buffer = b; s.connect(g).connect(bm); s.start(); joue = j;
      setTimeout(() => { if (joue === j && voulu === ensuite && fin === f) { fin = 0; joue = null; lance(ensuite); } }, (b.duration - .7) * 1000);
    },
    fx(n, o = {}) {   // o : v volume, x position a l'ecran, r vitesse, p delai
      const q = BRUITS[n]; if (!effets || !q || c.state !== 'running' || !vol('ve')) return; const t = c.currentTime + (o.p || 0); if (t - (dernier[n] || -9) < .05 || voix > 18) return; dernier[n] = t; const s = c.createBufferSource(), g = c.createGain(), r = (o.r || 1) * (o.fixe ? 1 : 1 + (Math.random() - .5) * .10); s.buffer = effets; s.playbackRate.value = r; g.gain.value = q[2] * (o.v ?? 1); s.connect(g); let k = g; if (o.x !== undefined && c.createStereoPanner) { k = c.createStereoPanner(); k.pan.value = Math.max(-.6, Math.min(.6, (o.x / W - .5) * 1.3)); g.connect(k); } k.connect(be); s.start(t, q[0], q[1]); voix++; s.onended = () => { voix--; };
    },
  };
})();
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => Son.ouvre(), { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) Son.dort(); else if (Son.etat.ctx) Son.ouvre(); });
document.addEventListener('click', (e) => { const b = e.target.closest?.('button'); if (b && !b.disabled && !b.classList.contains('carte') && !b.dataset.muet) Son.fx('clic', { fixe: 1 }); }, true);
