// Karapas : ennemis d'elite et leurs traits, ordres de l'equipe, intentions des ennemis. Les regles, partagees avec la simulation.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./donnees.js'), require('./equip.js'), require('./progres.js'), require('./tactique.js'), require('./sorts.js'), require('./contenu.js'));

// ---------------------------------------------------------------- les traits : chacun a sa parade. code : 'goutille~epines', '*goutille~epines'
const TRAITS = {
  epines: { n: 'Épineux', i: 33, t: 'renvoie un quart des coups simples', c: 'Garde-lui tes Fureurs.' },
  vampire: { n: 'Vampire', i: 34, t: 'se soigne de ce qu’il inflige', c: 'Mets sa cible en Garde.' },
  blinde: { n: 'Blindé', i: 35, t: 'prend moitié moins de dégâts tant qu’il ne porte aucun état', c: 'Brûle-le, gèle-le, maudis-le.' },
  vif: { n: 'Vif', i: 36, t: 'frappe deux fois par tour', c: 'Gèle-le ou tue-le vite.' },
  colere: { n: 'Colérique', i: 37, t: 'frappe 25 % plus fort à chaque tour', c: 'Commence par lui.' },
  protege: { n: 'Protecteur', i: 38, t: 'protège les autres : 40 % de dégâts en moins', c: 'Tue-le en premier.' },
  instable: { n: 'Instable', i: 39, t: 'explose en mourant : 14 % de PV à toute l’équipe', c: 'Achève-le quand tes héros sont en Garde ou en forme.' },
  spectre: { n: 'Spectre', i: 40, t: 'les coups isolés glissent : moitié moins de dégâts', c: 'Étincelles ou Fureurs.' },
}, TRAIT_K = Object.keys(TRAITS), EPINE_E = .25, VAMP_E = 1, VIF_K = .68, COLERE_K = 1.25, EXPLO = .14;
const nu = (code) => code.replace('*', '').split('~')[0], traitDe = (code) => code.split('~')[1];
// ce que le trait change aux degats recus. s : le coup est une etincelle ; fort : Fureur, ordre ou combinaison
const traitK = (m, L, s, fort) => (m.trait === 'blinde' && !Object.keys(m.ets || {}).length ? .5 : 1) * (m.trait === 'spectre' && !s && !fort ? .5 : 1) * (m.trait !== 'protege' && L.some((x) => x.trait === 'protege' && x.pv > 0 && x !== m) ? .6 : 1);
// pose n traits sur des ennemis, toujours les memes pour une meme cle
function avecTraits(V, n, cle, r = alea(graine('elite' + cle))) {
  const W = V.map((v) => [...v]), P = []; W.forEach((v, i) => v.forEach((c, j) => { if (c !== '@' && !BOSS[nu(c)] && !c.includes('~')) P.push([i, j, c[0] === '*' ? 1 : 0]); })); const vus = new Set(), prisV = new Set();
  for (let k = 0; k < n && P.length; k++) { let L = P.filter((p) => !prisV.has(p[0])); if (!L.length) L = P; const q = L[r() * L.length | 0]; P.splice(P.indexOf(q), 1); prisV.add(q[0]); const T = TRAIT_K.filter((t) => !vus.has(t) && (t !== 'protege' || W[q[0]].length > 1)), t = T[r() * T.length | 0]; vus.add(t); W[q[0]][q[1]] += '~' + t; } return W;
}
const traitsHist = (q) => { const { c, di } = niveau(q); return di ? avecTraits(c.v, di, 'h' + q) : c.v; }, traitsTour = (e, V) => e < 21 || e % 10 === 0 ? V : avecTraits(V, e > 80 ? 3 : e > 50 ? 2 : 1, 't' + e), elitesDe = (V) => V.flat().filter((c) => c.includes('~'));
// un combat d'histoire : les reflets, les traits
const vaguesHist = (q, E) => { const { niv } = niveau(q); return traitsHist(q).map((v) => v.map((m) => m === '@' ? refletDe(plusFort(E), niv) : ennemi(m, niv))); };
function gainElites(s, V, niv) { return elitesDe(V).map((c) => { const e = EN[nu(c)][0], k = niv < 58 ? 1 : 2; matsDe(s)[e][k] += 1; return [e, k, 1]; }); }   // chaque elite vaincu laisse un beau materiau

// ---------------------------------------------------------------- les ordres : une jauge que le beau jeu remplit
const ORDRES = { assaut: { n: 'Assaut', i: 41, t: 'Tous frappent la même cible, en étincelle. Ton tour continue.' }, rempart: { n: 'Rempart', i: 42, t: 'Dégâts divisés par deux ce tour, un bouclier, et plus d’états.' }, elan: { n: 'Élan', i: 43, t: '45 de Fureur pour toute l’équipe.' } };
const ORD = { etin: 3, combo: 12, brise: 25, mort: 7, garde: 7, fureur: 4, debut: 20 }, ASSAUT_K = 1, REMPART_B = .10, ELAN_V = 45;
// ce que le mode auto choisit, ou rien : o = { prevu (part des PV de l'equipe qui va partir), mortel, charge (le gardien charge), forces (Assaut briserait la charge), boss, fu (Fureur moyenne), dernier }
const choixOrdre = (o) => o.charge && o.briserait ? 'assaut' : o.mortel || o.prevu > .30 ? 'rempart' : o.charge ? null : o.fu > 30 && o.fu < 66 ? 'elan' : o.boss || o.dernier ? 'assaut' : null;
if (typeof module !== 'undefined') { module.exports = { TRAITS, TRAIT_K, EPINE_E, VAMP_E, VIF_K, COLERE_K, EXPLO, nu, traitDe, traitK, avecTraits, traitsHist, traitsTour, elitesDe, vaguesHist, gainElites, ORDRES, ORD, ASSAUT_K, REMPART_B, ELAN_V, choixOrdre }; Object.assign(globalThis, module.exports); }
