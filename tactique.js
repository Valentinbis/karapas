// Karapas : placement, equipes enregistrees et combats a contrainte. Les regles seulement, aucun affichage.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./donnees.js'), require('./equip.js'), require('./progres.js'));

const CAPK = { tizon: 1.4, nerine: 30, eclisse: 12, broussart: .75, morfil: 18, aubelin: .15, escarbille: .08, escMax: .8, melisse: 1.5, melBou: .25, raifort: 1.5, oriflamme: 1.5, ressac: 2, dionee: .12, bobine: 20, vermeil: .8, calcine: .75 };   // les chiffres des capitaines, voir alliance.js

// ---------------------------------------------------------------- le placement : six places. 0 1 2 devant, 3 4 5 derriere ; la place 3 est derriere la place 0
const SOIN = { coup: .5, ult: .12, mel: .015, aub: .18 };   // soin d'une attaque (x attaque) et d'une Fureur (part des PV)
const ULT_R = { lame: 1.5, souffle: .5, rempart: .7 };   // force de la Fureur selon le role
const perteK = (L) => Math.max(0, (REGLE.poison || 0) - .06 * L.filter((h) => typeDe(h.cle || h.id) === 'soin').length), carapK = (L) => REGLE.carap ? Math.max(1, REGLE.carap - L.filter((h) => typeDe(h.cle || h.id) === 'soutien').length) : 1;   // poison et carapaces, selon qui est encore debout
const courseK = (L) => 1 + Math.max(0, (REGLE.course || 0) - .25 * L.filter((h) => typeDe(h.cle || h.id) === 'degats').length);
const AV_K = 1.10, AR_K = .80, COUV_K = .70, ZONE_L = .66;   // force de l'avant ; degats pris a l'arriere ; encore moins derriere un tank ; coup d'un mage sur une ligne
const devant = (h) => h.plc < 3, voie = (h) => h.plc % 3, placee = (h) => h.plc !== undefined;
const expose = (h, L) => !placee(h) || devant(h) || !L.some(devant);   // si plus personne n'est devant, l'arriere devient l'avant
const couvreur = (h, L) => expose(h, L) ? null : L.find((x) => devant(x) && voie(x) === voie(h) && estTank(x)) || L.find((x) => x.capt && x !== h && (x.cle || x.id) === 'broussart') || null;
const prisK = (h, L) => (h.rug ? .5 : 1) * ((h.cle || h.id) === 'vermeil' && h.u && h.pv < h.max / 2 ? 1 - .2 * sigU(h.u) : 1) * (L.some((x) => x.capt && (x.cle || x.id) === 'vermeil' && x.pv > x.max / 2) ? CAPK.vermeil : 1) * (placee(h) && devant(h) && L.some((x) => x.capt && (x.cle || x.id) === 'calcine') ? CAPK.calcine : 1) * (h.capt && (h.cle || h.id) === 'broussart' ? CAPK.broussart : 1) * (expose(h, L) ? 1 : couvreur(h, L) ? AR_K * COUV_K : REGLE.embusc ? 1.6 : AR_K), infligeK = (h) => (placee(h) && devant(h) ? AV_K : 1) * (1 + (h.but || 0));   // rug : Vermeil a rugi, tous le visent ; but : le butin de Ressac
function ligneMage(L) { { const P = L.find((h) => h.rug); if (P) return [P]; } if (!L.length || !L.every(placee)) return L; const a = L.filter((h) => expose(h, L)), b = L.filter((h) => !expose(h, L)); if (REGLE.embusc && b.length) return b; return b.length > a.length ? b : a; }   // un mage frappe la ligne la plus remplie
function placeAuto(E) {   // [unite, null...] : les tanks et les bagarreurs devant, le soigneur derriere un tank
  const P = Array(6).fill(null), ty = (u) => typeDe(u.id), rang = { tank: 0, degats: 1, brute: 2, assassin: 3, soutien: 4, mage: 5, soin: 6 }, T = [...E].sort((a, b) => rang[ty(a)] - rang[ty(b)]), nA = Math.min(3, Math.max(1, E.length - 3, Math.min(3, T.filter((u) => rang[ty(u)] < 4).length))), A = T.slice(0, nA), B = T.slice(nA);
  A.forEach((u, i) => { P[[1, 0, 2][i]] = u; }); const V = [1, 0, 2].sort((a, b) => (P[b] && ty(P[b]) === 'tank') - (P[a] && ty(P[a]) === 'tank')); B.sort((a, b) => rang[ty(b)] - rang[ty(a)]).forEach((u, i) => { P[3 + V[i]] = u; }); return P;
}

// ---------------------------------------------------------------- cinq equipes enregistrees. s.equipe reste l'equipe active ; s.decks[i].p garde les places
const NB_DECK = 5;
function decksDe(s) { const ok = (id) => s.unites.some((u) => u.id === id); if (!Array.isArray(s.decks)) { s.decks = []; s.deck = 0; } while (s.decks.length < NB_DECK) s.decks.push({ n: `Équipe ${s.decks.length + 1}`, p: Array(6).fill(null) }); if (!s.decks[s.deck]) s.deck = 0; for (const d of s.decks) d.p = Array.from({ length: 6 }, (_, i) => ok(d.p?.[i]) ? d.p[i] : null); s.deckDe ||= {}; return s.decks; }
function accorde(s) {   // apres tout changement de s.equipe : les absents sortent, les nouveaux prennent la meilleure place libre
  const d = decksDe(s)[s.deck], E = [...new Set(s.equipe)].filter((id) => s.unites.some((u) => u.id === id)).slice(0, 6); d.p = d.p.map((id) => E.includes(id) ? id : null); const neufs = E.filter((id) => !d.p.includes(id));
  if (neufs.length === E.length && E.length) d.p = placeAuto(E.map((id) => ({ id }))).map((u) => u && u.id); else for (const id of neufs) { const av = ['tank', 'degats', 'brute'].includes(typeDe(id)), O = av ? [1, 0, 2, 4, 3, 5] : [4, 3, 5, 1, 0, 2]; d.p[O.find((i) => !d.p[i])] = id; }
  s.equipe = d.p.filter(Boolean); return d;
}
function prendDeck(s, i) { const D = decksDe(s); accorde(s); s.deck = i; const d = D[i]; if (!d.p.some(Boolean)) { const E = modele(s, ['equilibre', 'soins', 'attaque', 'mur', 'fureur'][i] || 'equilibre'); d.p = E.p; if (/^Équipe \d$/.test(d.n) && i) d.n = E.n; } s.equipe = d.p.filter(Boolean); return d; }
function placesPour(E, s) { const d = s?.decks?.[s.deck], P = {}; if (d) E.forEach((u) => { const i = d.p.indexOf(u.id); if (i >= 0) P[u.id] = i; }); if (Object.keys(P).length < Math.min(E.length, 2)) { placeAuto(E).forEach((u, i) => { if (u) P[u.id] = i; }); return P; } for (const u of E) if (P[u.id] === undefined) P[u.id] = [1, 0, 2, 4, 3, 5].find((i) => !Object.values(P).includes(i)); return P; }

// des equipes toutes faites, avec les heros qu'on a
const MODELES = {   // q : ce qu'on prend d'abord ; r : avec quoi on complete ; max : pas plus
  equilibre: { n: 'Équilibrée', t: 'Un tank, un soin, deux dégâts, deux soutiens', q: { tank: 1, soin: 1, degats: 2, soutien: 2 }, r: ['brute', 'assassin', 'degats', 'mage'] },
  soins: { n: 'Deux soins', t: 'Pour les combats qui usent', q: { soin: 2, tank: 1, degats: 2, soutien: 1 }, r: ['brute', 'assassin', 'degats'] },
  attaque: { n: 'Attaque', t: 'Pour finir vite, sans soigneur', q: { degats: 4, tank: 1, soutien: 2 }, r: ['assassin', 'brute', 'mage'] },
  mur: { n: 'Deux tanks', t: 'Pour protéger l’arrière', q: { tank: 2, soin: 1, degats: 2, soutien: 1 }, r: ['brute', 'assassin', 'degats'] },
  fureur: { n: 'Fureurs', t: 'Trois soutiens, pour lancer plus de Fureurs', q: { soutien: 3, tank: 1, soin: 1, degats: 1 }, r: ['brute', 'assassin', 'degats'] },
};
function modele(s, k) {
  const M = MODELES[k], pu = (u) => puissance(u), T = [...s.unites].sort((a, b) => pu(b) - pu(a)), ref = pu(T[Math.min(5, T.length - 1)]) * .5, E = []; for (const t in M.q) for (const u of T.filter((u) => typeDe(u.id) === t && pu(u) >= ref).slice(0, M.q[t])) if (E.length < 6) E.push(u);
  for (const u of [...M.r.flatMap((t) => T.filter((u) => typeDe(u.id) === t && pu(u) >= ref)), ...T]) if (E.length < 6 && !E.includes(u)) E.push(u); return { n: M.n, p: placeAuto(E).map((u) => u && u.id) };
}

// ---------------------------------------------------------------- les contraintes : chacune appelle une autre equipe
const DEFIS = {
  poison: { n: 'Air empoisonné', i: 26, t: 'Ton équipe perd 14 % de ses PV à chaque tour. Chaque soigneur debout en retire 6 %.', c: 'deux soigneurs', m: 'soins', f: { poison: .14 } },
  course: { n: 'Contre la montre', i: 27, t: 'Dès le 4e tour, les ennemis frappent 75 % plus fort à chaque tour. Chaque héros de dégâts debout en retire 25 %.', c: 'trois héros de dégâts', m: 'attaque', f: { course: .75 } },
  carapace: { n: 'Carapaces', i: 28, t: 'La défense des ennemis est multipliée par 4. Chaque soutien debout la fait baisser d’un cran.', c: 'trois soutiens', m: 'fureur', f: { carap: 4 } },
  embuscade: { n: 'Embuscade', i: 29, t: 'Tous les ennemis s’en prennent à ta ligne arrière, et frappent bien plus fort ceux qu’aucun tank ne couvre.', c: 'des tanks devant : ils couvrent celui de derrière', m: 'mur', f: { embusc: 1 } },
  sterile: { n: 'Terre stérile', i: 30, t: 'Les soins ne rendent presque rien.', c: 'pas de soigneur, des dégâts à la place', m: 'attaque', f: { soin: .05 } },
}, DEFI_K = Object.keys(DEFIS);
const DEFI_S = { feu: 'sterile', eau: 'poison', nature: 'carapace', foudre: 'course', lumiere: 'carapace', ombre: 'embuscade' }, DEFI_D = { taniere: 'embuscade', mine: 'carapace', forge: 'course', crypte: 'poison', coffre: 'sterile', puits: 'course' };
const defiDonj = (k, p) => p >= 2 ? DEFI_D[k] || null : null, defiSanct = (e, p) => p >= 2 ? DEFI_S[e] : null;
if (typeof module !== 'undefined') { module.exports = { CAPK, courseK, perteK, carapK, SOIN, ULT_R, AV_K, AR_K, COUV_K, ZONE_L, devant, expose, couvreur, prisK, infligeK, ligneMage, placeAuto, decksDe, accorde, prendDeck, placesPour, MODELES, modele, DEFIS, DEFI_K, defiDonj, defiSanct }; Object.assign(globalThis, module.exports); }
