// Karapas : combinaisons d'etats, capitaines et tours par element. Les regles seulement ; les effets passent par o (combat.js et simule.js), comme pour les sorts.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./donnees.js'), require('./equip.js'), require('./progres.js'), require('./tactique.js'), require('./sorts.js'), require('./contenu.js'));

// ---------------------------------------------------------------- deux etats poses par deux allies differents sur le meme ennemi : ils se combinent et disparaissent. Une fois par tour et par ennemi
// o : { m, h, A, E, x (1, ou 2 avec Vespere capitaine), coup(m, k), part(m, k), gel(m, n), fureur(a, v), soigne(a, v), brule(m) }
const COMBOS = {
  choc: { p: ['feu', 'eau'], n: 'Choc thermique', t: 'une explosion frappe l’ennemi', fx: (o) => o.coup(o.m, 1.7 * o.x) },
  paralysie: { p: ['eau', 'foudre'], n: 'Paralysie', t: 'l’ennemi perd son prochain tour ; un gardien prend des dégâts à la place', fx: (o) => o.m.boss ? o.coup(o.m, 1.4 * o.x) : o.gel(o.m, o.x) },
  seve: { p: ['foudre', 'nature'], n: 'Sève électrique', t: 'toute ton équipe gagne 7 de Fureur', fx: (o) => o.A.forEach((a) => o.fureur(a, 7 * o.x)) },
  incendie: { p: ['feu', 'nature'], n: 'Incendie', t: 'le feu prend sur tous les ennemis', fx: (o) => o.E.forEach((m) => { for (let i = 0; i < o.x; i++) o.brule(m); }) },
  crepuscule: { p: ['lumiere', 'ombre'], n: 'Crépuscule', t: 'l’ennemi perd 12 % de ses PV, 3 % pour un gardien', fx: (o) => o.part(o.m, (o.m.boss ? .03 : .12) * o.x) },
  floraison: { p: ['lumiere', 'nature'], n: 'Floraison', t: 'toute ton équipe récupère 4 % de PV', fx: (o) => o.A.forEach((a) => o.soigne(a, a.max * .04 * o.x)) },
  nuit: { p: ['eau', 'ombre'], n: 'Nuit glacée', t: 'l’ennemi frappe moitié moins fort à son prochain tour', fx: (o) => { o.m.froid = o.x > 1 ? .25 : .5; } },
  eclair: { p: ['foudre', 'lumiere'], n: 'Éclair blanc', t: 'l’ennemi prend 50 % de dégâts en plus jusqu’à la fin du tour', fx: (o) => { o.m.expo = 1 + .5 * o.x; } },
};
const COMBO_DE = {}; for (const k in COMBOS) { const [a, b] = COMBOS[k].p; COMBO_DE[a + b] = COMBO_DE[b + a] = k; }
function comboPour(m, e, h, tour) { if (!h?.u || h.cote === m.cote || m.reac === tour && !h.sansLimite) return null; for (const x in m.ets || {}) if (COMBO_DE[x + e] && m.ets[x].par && m.ets[x].par !== h) return [COMBO_DE[x + e], x]; return null; }
const combosDe = (E) => Object.keys(COMBOS).filter((k) => { const [a, b] = COMBOS[k].p, e = E.map((u) => formeDe(u).e); return e.includes(a) && e.includes(b); });

// ---------------------------------------------------------------- le capitaine : une regle pour toute l'equipe, tant qu'il est debout
const CAPITAINES = {
  tizon: ['Le Premier Feu', 'Toute l’équipe frappe 40 % plus fort un ennemi qui porte un état.'],
  nerine: ['Branle-bas', 'Chaque vague commence avec 30 de Fureur de plus pour toute l’équipe.'],
  eclisse: ['En cadence', 'Quand un allié lance sa Fureur, les autres en gagnent 12.'],
  broussart: ['Le grand chêne', 'Toute la ligne arrière est couverte, même sans tank. Les assassins ne visent que Broussart, qui prend 25 % de dégâts en moins.'],
  morfil: ['La moisson', 'Chaque ennemi vaincu rend 18 de Fureur à toute l’équipe.'],
  aubelin: ['Personne ne tombe', 'Le premier coup mortel reçu par chaque allié lui laisse 15 % de ses PV.'],
  escarbille: ['Battre le fer', 'Chaque Fureur lancée donne 8 % d’attaque à l’équipe pour tout le combat, jusqu’à 80 %.'],
  gresil: ['Grand froid', 'Les ennemis arrivent givrés : attaque −25 % pendant deux tours.'],
  melisse: ['La ruche', 'Tous les soins sont une fois et demie plus forts, et ce qui dépasse devient un bouclier, jusqu’à 25 % des PV.'],
  vespere: ['Double malice', 'Les combinaisons d’états font deux fois plus d’effet, sans limite par tour.'],
  raifort: ['Un seul coup', 'Les Fureurs de 4 et 5 tours frappent 50 % plus fort.'],
  oriflamme: ['En avant !', 'La ligne avant frappe 50 % plus fort, au lieu de 10 %.'],
  calcine: ['Mur de braises', 'La ligne avant prend 25 % de dégâts en moins, et les ennemis qui la frappent prennent feu.'],
  ressac: ['À l’abordage', 'Au premier tour de chaque vague, toute l’équipe frappe deux fois plus fort.'],
  dionee: ['La chaîne alimentaire', 'Toute l’équipe récupère en PV 12 % des dégâts qu’elle inflige.'],
  bobine: ['Batterie pleine', 'Après sa Fureur, chaque allié garde 20 de Fureur.'],
  vermeil: ['L’ombre du lion', 'Tant que Vermeil a plus de la moitié de ses PV, toute l’équipe prend 20 % de dégâts en moins.'],
  corbin: ['Contagion', 'Chaque état posé par l’équipe dure un tour de plus et passe aussi à un second ennemi.'],
};
const CAP_BETE = ['L’instinct', 'Les créatures de l’équipe ont 20 % d’attaque et de PV en plus.'];
const regleCap = (id) => CAPITAINES[id] || CAP_BETE;
const capDe = (L, id) => L.find((h) => h.capt && h.pv > 0 && (h.cle || h.id) === id);   // L : tous les membres du camp
const capDefaut = (E) => { const H = E.filter((u) => u && !UNITES[u.id].bete), L = H.length ? H : E.filter(Boolean); return L.length ? [...L].sort((a, b) => puissance(b) - puissance(a))[0].id : null; };
function capDeck(s, d) { if (!d.p.includes(d.cap)) d.cap = capDefaut(d.p.map((id) => id && s.unites.find((u) => u.id === id))); return d.cap; }
function instinct(st, u, cap) { if (cap && UNITES[cap].bete && UNITES[u.id].bete) { st.at = Math.round(st.at * 1.2); st.pv = Math.round(st.pv * 1.2); } return st; }

// ---------------------------------------------------------------- six tours, une par element : seuls les allies de cet element y entrent
const ETAGES_E = 60, niveauE = (n) => Math.round(4 + Math.min(n, ETAGES_E) * 1.5), FORCE_E = [.8, .8];   // force de depart, et ce qu'elle gagne jusqu'au dernier etage
const ROI_E = { feu: 'ignaroc', eau: 'vesna', nature: 'karapas', foudre: 'asterion', lumiere: 'asterion', ombre: 'vesna' }, FOND_E = { feu: 'volcan', eau: 'lacs', nature: 'bois', foudre: 'dos', lumiere: 'temple', ombre: 'astre' };
const allieE = (s, e) => s.unites.filter((u) => formeDe(u).e === e);
function deckE(s, e) {   // l'equipe de la tour : on y met tout le monde, le joueur choisit les places et le capitaine
  s.decksE ||= {}; const d = s.decksE[e] ||= { p: Array(6).fill(null) }, L = allieE(s, e), ok = (id) => L.some((u) => u.id === id); d.p = Array.from({ length: 6 }, (_, i) => ok(d.p[i]) ? d.p[i] : null);
  const neufs = L.filter((u) => !d.p.includes(u.id)).sort((a, b) => puissance(b) - puissance(a)); if (!d.p.some(Boolean)) d.p = placeAuto(neufs.slice(0, 6)).map((u) => u && u.id); else for (const u of neufs) { const av = ['tank', 'degats', 'brute'].includes(typeDe(u.id)), i = (av ? [1, 0, 2, 4, 3, 5] : [4, 3, 5, 1, 0, 2]).find((x) => !d.p[x]); if (i !== undefined) d.p[i] = u.id; }
  capDeck(s, d); return d;
}
function etageE(e, n) {
  const r = alea(n * 613 + e.charCodeAt(0) * 97 + e.charCodeAt(1)), un = (L) => L[r() * L.length | 0], proie = BAT[e], A = PETITS.filter((m) => UNITES[m].formes[0].e === proie), B = PETITS.filter((m) => BAT[UNITES[m].formes[0].e] !== e), b = () => r() < .45 && A.length ? un(A) : un(B), k = n < 8 ? 2 : 3, v = [Array.from({ length: k }, b)];
  if (n % 10 === 0) v.push([ROI_E[e]]); else if (n % 5 === 0) v.push(['*' + un(GROS)]); else v.push(Array.from({ length: n < 4 ? 1 : 2 }, b));
  return { e, n, niv: niveauE(n), v, bg: n % 10 === 0 ? { vesna: 'lacs', ignaroc: 'caldeira', asterion: 'temple', karapas: 'coeur', sansvisage: 'abime' }[ROI_E[e]] : FOND_E[e], f: { force: (FORCE_E[0] + FORCE_E[1] * n / ETAGES_E) * (n % 10 === 0 ? 1.05 : n % 5 === 0 ? .9 : 1) } };
}
const primeE = (n) => ({ cr: n % 10 === 0 ? 120 : n % 5 === 0 ? 60 : 25, lien: n % 10 === 0, p: PALIERS.filter((x) => x <= niveauE(n)).length - 1 });   // p : palier de sanctuaire dont on recoit les materiaux
function gagneLien(s, e) { const L = allieE(s, e).filter((u) => (u.lien || 0) < LIEN_MAX).sort((a, b) => !!UNITES[a.id].bete - !!UNITES[b.id].bete || (a.lien || 0) - (b.lien || 0) || puissance(b) - puissance(a)); if (!L[0]) return null; L[0].lien = (L[0].lien || 0) + 1; return L[0]; }
if (typeof module !== 'undefined') { module.exports = { COMBOS, COMBO_DE, comboPour, combosDe, CAPITAINES, CAP_BETE, regleCap, capDe, capDefaut, capDeck, instinct, ETAGES_E, niveauE, FORCE_E, allieE, deckE, etageE, primeE, gagneLien }; Object.assign(globalThis, module.exports); }
