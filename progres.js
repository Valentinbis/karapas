// Karapas : roles, facons de viser, materiaux d'evolution, epreuves et eveil. Les regles seulement, aucun affichage.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./donnees.js'), require('./equip.js'));

// ---------------------------------------------------------------- les roles, en clair
const TYPES = { tank: { n: 'Tank', t: 'Attire les coups' }, soin: { n: 'Soin', t: 'Soigne l’équipe' }, degats: { n: 'Dégâts', t: 'Frappe fort' }, soutien: { n: 'Soutien', t: 'Renforce les autres' }, assassin: { n: 'Assassin', t: 'Vise l’arrière, souvent le soigneur, sauf derrière un tank' }, mage: { n: 'Mage', t: 'Touche toute une ligne' }, brute: { n: 'Bagarreur', t: 'Frappe le tank' } };
const TYPE_R = { rempart: 'tank', souffle: 'soin', lame: 'degats', elan: 'soutien', entrave: 'soutien', forge: 'soutien' };
// les creatures : ce qu'elles visent quand elles sont en face, et leur role quand elles sont avec nous
const GENRE = { oursylve: 'tank', coquelune: 'tank', tatouroc: 'tank', grondelave: 'tank', fumerolle: 'tank', hibouscur: 'assassin', voltigerbe: 'assassin', oubliette: 'assassin', astrenard: 'assassin', luisarde: 'mage', meduline: 'mage', remontoir: 'assassin', encrelune: 'mage', miroitelle: 'soin' };
const typeDe = (id) => GENRE[id] || TYPE_R[UNITES[id]?.role] || 'brute';
const GENRE_K = { tank: { pv: 1.25, at: .85, df: 1.3 }, assassin: { pv: .9, at: 1.12, df: .9 }, mage: { pv: .95, at: 1.02, df: .95 }, brute: { pv: 1, at: 1.05, df: 1 } };   // allies seulement
const MENACE = .82, ZONE_M = .42;   // part des coups que le tank attire ; force d'un mage sur chaque heros
const genreE = (m) => m.genre || GENRE[m.id] || 'brute', estTank = (h) => typeDe(h.cle || h.id) === 'tank';
function viseQui(m, L, r = Math.random) {   // qui un ennemi va frapper, parmi les heros debout
  if (!L.length) return null; { const P = L.find((h) => h.rug); if (P) return P; } const F = L.filter((h) => expose(h, L)), T = F.filter(estTank), un = (X) => X[r() * X.length | 0], g_ = REGLE.embusc ? 'assassin' : genreE(m);
  if (g_ === 'assassin' && !REGLE.embusc) { const B = L.find((h) => h.capt && (h.cle || h.id) === 'broussart'); if (B) return B; }
  if (g_ === 'assassin') { const A = L.filter((h) => !estTank(h)), N = A.filter((h) => !couvreur(h, L)), D_ = N.filter((h) => !expose(h, L)), S = D_.length ? D_ : N, so = S.filter((h) => typeDe(h.cle || h.id) === 'soin'); if (so.length && r() < .6) return un(so); return (S.length ? S : T.length ? T : L).slice().sort((a, b) => a.pv - b.pv)[0]; }
  return T.length && r() < MENACE ? un(T) : r() < .85 ? un(F) : un(L);
}

// ---------------------------------------------------------------- les materiaux d'evolution : trois tailles par element
const MAT_N = ['Poussière', 'Cristal', 'Cœur'], MAT_E = { feu: 'de feu', eau: 'd’eau', nature: 'de nature', foudre: 'de foudre', lumiere: 'de lumière', ombre: 'd’ombre' }, nomMat = (e, k) => `${MAT_N[k]} ${MAT_E[e]}`;
const FUSION = 5;   // cinq petits donnent un plus grand
const MAT_EVO = [null, [0, 0, 0], [8, 0, 0], [18, 4, 0], [0, 14, 0], [0, 20, 1], [0, 0, 9], [0, 0, 18]];   // de s a s + 1 etoiles
const EPREUVES = [4, 6, 7];   // les passages gardes par un combat contre son reflet
function matsDe(s) { s.mat ||= {}; for (const e in ELEM) s.mat[e] ||= [0, 0, 0]; s.souv ||= 0; s.epr ||= {}; return s.mat; }
const coutMat = (u, f) => MAT_EVO[u.s].map((n) => UNITES[u.id].bete ? Math.ceil(n / 2) : n);   // l'element demande est celui de la forme visee
const aEpreuve = (u) => !UNITES[u.id].bete && EPREUVES.includes(u.s), epreuveOk = (s, u) => !aEpreuve(u) || s.epr?.[u.id] === u.s;
function manqueEvo(s, u, f) { const M = matsDe(s)[f.e], c = coutMat(u, f), L = []; if (u.niv < niveauMax(u)) L.push('niv'); if (s.essence < COUT_EVO[u.s]) L.push('es'); if (c.some((n, k) => M[k] < n)) L.push('mat'); if (!epreuveOk(s, u)) L.push('epr'); return L; }
const peutEvo = (s, u) => suites(u).some((f) => !manqueEvo(s, u, f).length), peutEpreuve = (s, u) => !!suites(u).length && u.niv >= niveauMax(u) && !epreuveOk(s, u);
function payeEvo(s, u, f) { if (manqueEvo(s, u, f).length) return false; const M = s.mat[f.e]; coutMat(u, f).forEach((n, k) => { M[k] -= n; }); s.essence -= COUT_EVO[u.s]; delete s.epr[u.id]; u.s++; u.f = f.id; u.xp = 0; return true; }
function fusionne(s, e, k) { const M = matsDe(s)[e]; if (k > 1 || M[k] < FUSION) return 0; M[k] -= FUSION; M[k + 1]++; return 1; }

// ---------------------------------------------------------------- les six sanctuaires : un par element, celui du jour donne le double
const JOUR_E = ['lumiere', 'ombre', 'feu', 'eau', 'nature', 'foudre', 'tout'];   // dimanche a samedi
const elJour = (t = Date.now()) => JOUR_E[new Date(t).getDay()], double = (e, t) => { const j = elJour(t); return j === 'tout' || j === e; };
const SANCT_V = { feu: [['fumerolle', 'tatouroc'], ['*tatouroc', 'fumerolle']], eau: [['goutille', 'coquelune'], ['*coquelune', 'goutille']], nature: [['ronceline', 'oursylve'], ['*oursylve', 'ronceline']], foudre: [['voltigerbe', 'meduline'], ['*meduline', 'voltigerbe']], lumiere: [['luisarde', 'astrenard'], ['*astrenard', 'luisarde']], ombre: [['obsidard', 'hibouscur'], ['*hibouscur', 'obsidard']] };
const SANCT_BG = { feu: 'volcan', eau: 'lacs', nature: 'bois', foudre: 'astre', lumiere: 'temple', ombre: 'coeur' };
const GAIN_S = [[3, 0, 0], [4, 0, 0], [5, .7, 0], [5, 1.6, 0], [4, 3, 0], [3, 4.5, .35], [2, 5, .9], [0, 6, 1.5], [0, 6, 2.3], [0, 7, 3.2]], SANCT_XP = .3;
const ent_ = (x, r) => Math.floor(x) + (r() < x % 1 ? 1 : 0);
function gainSanct(s, e, p, t = Date.now(), r = Math.random) { const M = matsDe(s)[e], g_ = GAIN_S[p].map((x) => ent_(x, r) * (double(e, t) ? 2 : 1)); g_.forEach((n, k) => { M[k] += n; }); return g_; }
// un combat d'histoire laisse parfois un materiau de l'element de ses creatures ; un gardien toujours
function gainHist(s, e, niv, boss, r = Math.random) { if (!boss && r() > .35) return null; const k = niv < 24 ? 0 : niv < 58 ? (r() < .5 ? 0 : 1) : r() < .7 ? 1 : 2, n = boss ? [4, 2, 1][k] : [2, 1, 1][k]; matsDe(s)[e][k] += n; return [e, k, n]; }

// ---------------------------------------------------------------- l'eveil : cinq rangs, un par etoile a partir de la quatrieme
const EVEIL = [
  { s: 4, so: 20, m: [0, 6, 0], n: 'Fureur éveillée', t: 'Sa jauge monte jusqu’à 200 %. Pleine, sa Fureur frappe plus de deux fois plus fort.' },
  { s: 5, so: 45, m: [0, 12, 0], n: 'Corps éveillé', t: '+10 % de PV, d’attaque et de défense.' },
  { s: 6, so: 90, m: [0, 0, 4], n: 'Don éveillé', t: 'Sa capacité propre grandit d’un cran.' },
  { s: 7, so: 160, m: [0, 0, 8], n: 'Cœur éveillé', t: '+10 % de PV, d’attaque et de défense, et 40 de Fureur au départ.' },
  { s: 8, so: 260, m: [0, 0, 14], n: 'Souvenir entier', t: 'Après une Fureur éveillée, il garde 60 de Fureur.' },
], ULT_E = 2.25;
const evDe = (u) => u?.ev || 0, sigU = (u) => sigK(u.s) + (evDe(u) >= 3 ? .5 : 0) + ((u?.lien || 0) >= 6 ? .25 : 0), fuMax = (u) => evDe(u) >= 1 ? 200 : 100;
function manqueEveil(s, u) { const r = EVEIL[evDe(u)]; if (!r || UNITES[u.id].bete) return ['fin']; const M = matsDe(s)[formeDe(u).e], L = []; if (u.s < r.s) L.push('s'); if (s.souv < r.so) L.push('so'); if (r.m.some((n, k) => M[k] < n)) L.push('mat'); return L; }
function eveille(s, u) { if (manqueEveil(s, u).length) return false; const r = EVEIL[evDe(u)], M = s.mat[formeDe(u).e]; s.souv -= r.so; r.m.forEach((n, k) => { M[k] -= n; }); u.ev = evDe(u) + 1; return true; }
const SOUV_DOUBLE = 15, souvPuits = (p) => 2 + p, PUITS_V = [['oubliette', 'hibouscur'], ['*oubliette', 'oubliette']];

// ---------------------------------------------------------------- l'epreuve : une vague, puis son reflet, qui a deja la forme suivante
const FORCE_R = { 4: 1.9, 6: 2.1, 7: 2.3 };
function reflet(u, f = suites(u)[0]) {
  const st = statsDe({ id: u.id, s: u.s, f: u.f, niv: niveauMax(u), lien: 0, bot: 1 }), k = FORCE_R[u.s], ty = typeDe(u.id);
  return { id: f.id, sty: u.id, reflet: 1, cle0: u.id, e: f.e, niv: niveauMax(u), n: 'Reflet de ' + UNITES[u.id].n, ult: UNITES[u.id].ult, pv: Math.round(st.pv / (ROLES[UNITES[u.id].role].pv) * 6.2 * k), at: Math.round(st.at / ROLES[UNITES[u.id].role].at * .92 * k ** .5), df: Math.round(st.df / ROLES[UNITES[u.id].role].df * k ** .5), h: 150, d: 1.7, hits: f.hits.map((h) => h / 1.12), genre: ty === 'degats' ? 'assassin' : ty === 'tank' ? 'brute' : 'mage' };
}
// '@' dans un combat d'histoire : le reflet du heros le plus fort, sous la forme qu'il a maintenant
function refletDe(u, niv) { const st = statsDe({ id: u.id, s: u.s, f: u.f, niv, lien: 0, bot: 1 }), f = formeDe(u), q = ROLES[UNITES[u.id].role], k = 2.0, ty = typeDe(u.id); return { id: f.id, sty: u.id, reflet: 1, cle0: u.id, e: f.e, niv, n: 'Reflet de ' + UNITES[u.id].n, ult: UNITES[u.id].ult, pv: Math.round(st.pv / q.pv * 5.2 * k), at: Math.round(st.at / q.at * .92 * k ** .5), df: Math.round(st.df / q.df * k ** .5), h: 150, d: 1.7, hits: f.hits.map((h) => UNITES[u.id].bete ? h : h / 1.12), genre: ty === 'degats' ? 'assassin' : ty === 'mage' ? 'mage' : 'brute' }; }
const plusFort = (E) => [...E].filter((u) => !UNITES[u.id].bete).sort((a, b) => puissance(b) - puissance(a))[0] || E[0];
const vaguesHist = (c, niv, E) => c.v.map((v) => v.map((m) => m === '@' ? refletDe(plusFort(E), niv) : ennemi(m, niv)));
const blesseE = (L) => L.filter((m) => m.pv < m.max * .92).sort((a, b) => a.pv / a.max - b.pv / b.max)[0];
// le Sans-Visage ne vole jamais tout le monde ; il prefere ceux qui frappent
const volesDe = (L, mue, r = Math.random) => [...L].sort((a, b) => r() + (b.fu || 0) / 400 - r() - (a.fu || 0) / 400).slice(0, Math.min(mue ? 2 : 1, Math.max(0, L.length - 1)));
const SOIN_E = (m) => m.boss ? .03 : m.geant || m.reflet ? .10 : .22;   // ce qu'une Miroitelle ennemie rend a chaque tour a la plus blessee
function vaguesEpreuve(u, f) { const e = (f || suites(u)[0]).e, n = Math.max(1, niveauMax(u) - 3); return [SANCT_V[e][0].map((m) => ennemi(m, n)), [reflet(u, f)]]; }

if (typeof module !== 'undefined') { module.exports = { TYPES, GENRE, GENRE_K, typeDe, genreE, estTank, viseQui, ZONE_M, MENACE, MAT_N, nomMat, FUSION, MAT_EVO, EPREUVES, matsDe, coutMat, aEpreuve, epreuveOk, manqueEvo, peutEvo, peutEpreuve, payeEvo, fusionne, elJour, double, SANCT_V, SANCT_BG, GAIN_S, SANCT_XP, gainSanct, gainHist, EVEIL, ULT_E, evDe, sigU, fuMax, manqueEveil, eveille, SOUV_DOUBLE, souvPuits, PUITS_V, reflet, refletDe, plusFort, vaguesHist, blesseE, volesDe, SOIN_E, vaguesEpreuve }; Object.assign(globalThis, module.exports); }
