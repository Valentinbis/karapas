// Karapas : sorts transformes de l'Expedition, pactes, defi de la semaine. Les regles seulement, partagees avec la simulation.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./donnees.js'), require('./equip.js'), require('./progres.js'), require('./tactique.js'), require('./sorts.js'), require('./contenu.js'), require('./alliance.js'));

// ---------------------------------------------------------------- les sorts transformes : pour chaque heros, f change sa Fureur, a change son attaque. [nom, texte, effet(o, k, c)]
// o : les operations de sorts.js, plus tape(m, k) (une part de son attaque) et releve(k) ; c : la cible de l'attaque
const TRANSFO = {
  tizon: { f: ['Feu de forêt', 'Chaque brûlure explose après sa Fureur : 30 % de dégâts en plus par brûlure cumulée.', (o) => o.E.forEach((m) => { if (m.ets?.feu) o.frappe(m, .30 * m.ets.feu.n); })], a: ['Lame de braise', 'Ses attaques enflamment leur cible.', (o, k, c) => o.etat(c, 'feu')] },
  nerine: { f: ['Double marée', 'La vague repasse : 60 % de dégâts en plus sur tout le monde.', (o) => o.E.forEach((m) => o.frappe(m, .6))], a: ['Eau glacée', 'Ses attaques givrent leur cible et donnent 4 de Fureur à toute l’équipe.', (o, k, c) => { o.etat(c, 'eau'); o.A.forEach((a) => o.charge(a, 4)); }] },
  eclisse: { f: ['Tempête', 'Sa Fureur donne aussi 30 % d’attaque à toute l’équipe pour un tour.', (o) => o.A.forEach((a) => o.boost(a, 2))], a: ['Foudre en chaîne', 'Ses attaques touchent aussi tous les autres ennemis, à 35 % de leur force.', (o, k, c) => o.E.forEach((m) => { if (m !== c) o.tape(m, .35); })] },
  broussart: { f: ['Forêt nourricière', 'Sa Fureur rend aussi 12 % de PV à toute l’équipe.', (o) => o.A.forEach((a) => o.soigne(a, a.max * .12))], a: ['Racines', 'Ses attaques ont une chance sur trois de faire perdre un tour à une créature.', (o, k, c) => { if (!c.boss && Math.random() < .34) o.gel(c, 1); }] },
  morfil: { f: ['Grande moisson', 'Sa Fureur emporte toutes les créatures sous 45 % de PV.', (o) => o.E.forEach((m) => { if (!m.boss && !m.u && m.pv < m.max * .45) o.acheve(m); })], a: ['Faim de nuit', 'Chaque attaque lui donne 18 de Fureur en plus.', (o) => o.charge(o.h, 18)] },
  aubelin: { f: ['Nouvelle aube', 'Sa Fureur relève aussi tous les héros tombés, avec 30 % de PV.', (o) => o.releve(.3, 6)], a: ['Grande lueur', 'Ses attaques soignent toute l’équipe de 3 % de PV.', (o) => o.A.forEach((a) => o.soigne(a, a.max * .03))] },
  escarbille: { f: ['Métal en fusion', 'Le bonus d’attaque de sa Fureur dure deux tours de plus.', (o) => o.A.forEach((a) => o.boost(a, 4))], a: ['Trempe', 'Chaque attaque donne 30 % d’attaque à l’allié le plus fort pour un tour.', (o) => { const a = [...o.A].sort((x, y) => y.at - x.at)[0]; if (a) o.boost(a, 2); }] },
  gresil: { f: ['Hiver sans fin', 'Sa Fureur gèle toutes les créatures pendant un tour.', (o) => o.E.forEach((m) => { if (!m.boss) o.gel(m, 1); })], a: ['Armure de glace', 'Chaque attaque lui donne un bouclier de 9 % de ses PV.', (o) => o.bouclier(o.h, o.h.max * .09)] },
  melisse: { f: ['Essaim furieux', 'Ses abeilles piquent aussi : 80 % de dégâts en plus sur tous les ennemis.', (o) => o.E.forEach((m) => o.frappe(m, .8))], a: ['Gelée royale', 'L’allié le plus blessé gagne aussi 30 % d’attaque et 8 de Fureur.', (o) => { const a = [...o.A].sort((x, y) => x.pv / x.max - y.pv / y.max)[0]; if (a) { o.boost(a, 2); o.charge(a, 8); } }] },
  vespere: { f: ['Les six malheurs', 'Sa Fureur laisse aussi la Brûlure, la Surcharge et le Givre.', (o) => o.E.forEach((m) => { for (const e of ['feu', 'foudre', 'eau']) o.etat(m, e); })], a: ['Regard noir', 'Ses attaques maudissent toujours leur cible : défense −35 %.', (o, k, c) => o.etat(c, 'ombre')] },
  raifort: { f: ['Deux orages', 'L’orage tombe aussi sur le deuxième ennemi le plus solide, et refrappe le premier.', (o) => [...o.E].sort((a, b) => b.pv - a.pv).slice(0, 2).forEach((m) => o.frappe(m, .5))], a: ['Sans fourreau', 'Chaque attaque frappe une fois de plus, à la moitié de sa force.', (o, k, c) => o.tape(c, .5)] },
  oriflamme: { f: ['Dernier carré', 'Sa Fureur donne aussi 20 de Fureur à la ligne avant.', (o) => o.A.forEach((a) => { if (a !== o.h && devant(a)) o.fureur(a, 20); })], a: ['Cri de guerre', 'Chaque attaque donne 5 de Fureur à toute l’équipe.', (o) => o.A.forEach((a) => o.charge(a, 5))] },
  calcine: { f: ['Porte refermée', 'Après sa Fureur, toute l’équipe prend moitié moins de dégâts ce tour-ci.', (o) => o.garde()], a: ['Gueule du four', 'Ses attaques enflamment tous les ennemis.', (o) => o.E.forEach((m) => o.etat(m, 'feu'))] },
  ressac: { f: ['Bordée', 'L’ancre retombe sur tous les ennemis : 45 % de dégâts en plus.', (o) => o.E.forEach((m) => o.frappe(m, .45))], a: ['Pillage', 'Chaque attaque lui donne 4 % de dégâts pour tout le combat, sans dépasser le double.', (o) => { o.h.but = Math.min(1, (o.h.but || 0) + .04); }] },
  dionee: { f: ['Jardin vorace', 'Toute l’équipe grandit avec elle : 6 % d’attaque et de PV, cinq fois au plus.', (o) => o.A.forEach((a) => { if (a !== o.h) o.grandit(a, .06, 5); })], a: ['Semis', 'Ses attaques laissent du Lierre sur leur cible : l’équipe se soigne à chaque tour.', (o, k, c) => o.etat(c, 'nature')] },
  bobine: { f: ['Réanimation', 'Sa Fureur relève aussi un héros tombé, avec 40 % de PV.', (o) => o.releve(.4, 1)], a: ['Court-jus', 'Ses attaques surchargent leur cible : 20 % de dégâts en plus.', (o, k, c) => o.etat(c, 'foudre')] },
  vermeil: { f: ['Terreur', 'Après son rugissement, les ennemis frappent moitié moins fort jusqu’à ton prochain tour.', (o) => o.E.forEach((m) => { m.froid = .5; })], a: ['Éclat du soleil', 'Chaque attaque donne à toute l’équipe un bouclier de 3 % de ses PV.', (o) => o.A.forEach((a) => o.bouclier(a, Math.max(a.bou || 0, o.h.max * .03)))] },
  corbin: { f: ['Épidémie', 'Sa Fureur laisse aussi la Brûlure et le Lierre sur tous les ennemis.', (o) => o.E.forEach((m) => { o.etat(m, 'feu'); o.etat(m, 'nature'); })], a: ['Bec avide', 'Ses attaques rendent 2,5 % de PV à toute l’équipe.', (o) => o.A.forEach((a) => o.soigne(a, a.max * .025))] },
};
for (const id in TRANSFO) for (const k of ['f', 'a']) BENEDICTIONS[`t_${id}_${k}`] = { n: TRANSFO[id][k][0], h: id, k, t: TRANSFO[id][k][1], e: {} };
const transfo = (h, k) => !h.cote && (h.u?.ser === k || REGLE.ben?.includes(`t_${h.cle || h.id}_${k}`)) ? TRANSFO[h.cle || h.id][k][2] : null;

// ---------------------------------------------------------------- les pactes : on choisit ses ennuis avant de partir, et le butin suit
// p : points d'audace. f : regle du combat. x : ce que l'expedition en fait elle-meme
const PACTES = {
  griffes: { n: 'Griffes longues', t: 'Les ennemis frappent 25 % plus fort.', p: 1 }, cuir: { n: 'Cuir épais', t: 'Les ennemis ont 30 % de PV en plus.', p: 1 }, famine: { n: 'Famine', t: 'Tous tes soins sont réduits de 40 %.', p: 1, f: { soin: .6 } }, disette: { n: 'Dieux avares', t: 'Deux bénédictions au choix au lieu de trois.', p: 1 },
  froid: { n: 'Nuits froides', t: 'Les feux de camp ne soignent plus, et tes héros ne récupèrent rien entre deux étapes.', p: 2 }, miasme: { n: 'Mauvais air', t: 'Chaque tour, tes héros perdent 5 % de PV. Chaque soigneur debout l’efface.', p: 2, f: { poison: .05 } }, meute: { n: 'Meute', t: 'Une créature de plus à chaque vague.', p: 2 }, rage: { n: 'Gardien enragé', t: 'Le dernier combat est une fois et demie plus dur.', p: 2 },
};
const audace = (L) => (L || []).reduce((a, k) => a + (PACTES[k]?.p || 0), 0), AUD_MAX = audace(Object.keys(PACTES)), audaceK = (L) => 1 + .12 * audace(L);   // or, experience et essences
const regleP = (L) => Object.assign({}, ...(L || []).map((k) => PACTES[k]?.f || {}));
const forceP = (L, fin) => ({ k: 1, at: L?.includes('griffes') ? 1.25 : 1, pv: L?.includes('cuir') ? 1.3 : 1, fin: fin && L?.includes('rage') ? 1.25 : 1 });
function durcit(m, L, fin) { const f = forceP(L, fin); m.pv = Math.round(m.pv * f.pv * f.fin); m.at = Math.round(m.at * f.at * f.fin); return m; }
// le butin du gardien : un objet de plus a 4 et 8 points, et un rang minimum qui monte
const butinP = (L) => { const a = audace(L); return { n: 2 + (a >= 4) + (a >= 8), min: a >= 6 ? 4 : 3, cr: 60 + 15 * a, ec: 4 * a }; };
const PRIMES_A = [[2, { cr: 100 }], [4, { cr: 150, ec: 40 }], [6, { cr: 200, es: 800 }], [8, { cr: 300, ec: 80 }], [10, { cr: 400, min: 4 }], [AUD_MAX, { cr: 600, min: 5 }]];   // une fois chacune : finir une expedition avec cette audace

// ---------------------------------------------------------------- le defi de la semaine : huit heros pretes, tu en choisis six. Dix marches, le meme niveau pour tous
const SEM_NIV = 50, SEM_S = 6, SEM_N = 10, SEM_F = [3.6, .56], SEM_D = { course: .84, carapace: 1.06, embuscade: .88 };
const semaineDe = (t = Date.now()) => { const d = new Date(t); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7); }, finSemaine = (w, t = Date.now()) => { const d = new Date(t); return 7 - (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3 - w * 7); };
const prete = (id) => ({ id, s: SEM_S, f: UNITES[id].formes.filter((f) => f.s === SEM_S)[0].id, niv: SEM_NIV, xp: 0, lien: 6, bot: 1, tal: {}, eq: {} });
function semaineDu(w) {
  const r = alea(w * 7919 + 13), un = (L) => L[r() * L.length | 0], tas = (ty, n) => { const L = HEROS.filter((id) => typeDe(id) === ty), o = []; while (o.length < n) o.push(L.splice(r() * L.length | 0, 1)[0]); return o; };
  const H = [...tas('tank', 2), ...tas('degats', 2), ...tas('soutien', 2), ...tas('soin', 2)], defi = DEFI_K[w % DEFI_K.length], roi = ROIS[(w * 3 + (w / 4 | 0)) % ROIS.length], bg = un(['bois', 'lacs', 'volcan', 'astre', 'dos', 'temple']), M = [];
  for (let n = 1; n <= SEM_N; n++) { const k = n < 3 ? 2 : 3, v = () => Array.from({ length: k }, () => un(PETITS)); M.push({ n, v: n === SEM_N ? [v(), [roi]] : n % 3 === 0 ? [v(), ['*' + un(GROS), un(PETITS)]] : n > 6 ? [v(), v(), v()] : [v(), v()], bg: n === SEM_N ? { vesna: 'lacs', ignaroc: 'caldeira', asterion: 'temple', karapas: 'coeur', sansvisage: 'abime' }[roi] : bg }); }
  return { w, H, defi, roi, M };
}
const forceSem = (n, W) => (SEM_F[0] + SEM_F[1] * (n - 1)) * (SEM_D[W.defi] || 1) * (n < SEM_N ? 1 : W.roi === 'vesna' ? 1.12 : .92), primeSem = (n) => ({ cr: 15 + 5 * n, ...(n === 3 ? { ec: 30 } : n === 5 ? { min: 3 } : n === 7 ? { es: 500 } : n === 10 ? { min: 4 } : {}) });
// le classement : marches franchies, puis le moins de tours. Les autres joueurs avancent au fil de la semaine
function classementS(w, debut, moi, t = Date.now()) {
  const av = Math.min(1, (8 - finSemaine(w, t)) / 6); return bots(debut, t).map((b) => { const r = alea(graine('sem' + w + b.n)), but = Math.min(SEM_N, Math.round(2 + b.niv / 100 * 4 + r() * 5)), m = Math.max(0, Math.round(but * Math.min(1, av * (.6 + r() * .8)))); return { n: b.n, m, t: m ? Math.round(m * (5 + r() * 5)) : 0 }; }).concat(moi ? [{ n: 'Toi', ...moi, moi: 1 }] : []).sort((a, b) => b.m - a.m || a.t - b.t);
}
if (typeof module !== 'undefined') { module.exports = { TRANSFO, transfo, PACTES, audace, AUD_MAX, audaceK, regleP, durcit, butinP, PRIMES_A, SEM_NIV, SEM_N, SEM_F, semaineDe, finSemaine, prete, semaineDu, forceSem, primeSem, classementS }; Object.assign(globalThis, module.exports); }
