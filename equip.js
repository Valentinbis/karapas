// Karapas : equipement, panoplies, forge, talents et benedictions. Aucun affichage ici.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./donnees.js'));

// ---------------------------------------------------------------- les objets
// un objet : { i: numero, k: emplacement, p: panoplie, r: rarete 1-5, n: niveau, a: amelioration 0-15, m: stat principale (bijou), x: [[stat, valeur], ...], d: or depense, v: verrou }
const PLACES = ['arme', 'casque', 'armure', 'bijou'], PLACE_N = { arme: 'Arme', casque: 'Casque', armure: 'Armure', bijou: 'Bijou' };
const RARETES = [null, { n: 'Commun', c: '#b4b0cc', k: 1, x: 0 }, { n: 'Rare', c: '#4ab4ff', k: 1.25, x: 1 }, { n: 'Épique', c: '#c070ff', k: 1.55, x: 2 }, { n: 'Légendaire', c: '#ffb02e', k: 1.9, x: 3 }, { n: 'Mythique', c: '#ff4a5c', k: 2.3, x: 4 }];
const PANOPLIES = {
  rosee: { n: 'Rosée', de: 'de rosée', ou: 'Les lacs', c: '#4cc4ff', noms: ['Trident', 'Heaume', 'Cuirasse', 'Perle'], 2: { pv: 12 }, 4: { regen: 4 } },
  braise: { n: 'Braise', de: 'de braise', ou: 'Le volcan', c: '#ff7a2c', noms: ['Épée', 'Casque', 'Plastron', 'Anneau'], 2: { at: 12 }, 4: { ult: 25 } },
  comete: { n: 'Comète', de: 'de comète', ou: 'Le ciel brisé', c: '#c8a0ff', noms: ['Lance', 'Diadème', 'Robe', 'Amulette'], 2: { gfu: 15 }, 4: { fu0: 40 } },
  carapace: { n: 'Carapace', de: 'de carapace', ou: 'Karapas', c: '#8cdc48', noms: ['Marteau', 'Casque', 'Armure', 'Talisman'], 2: { df: 20 }, 4: { epine: 25, pv: 10 } },
  crocs: { n: 'Crocs', de: 'de crocs', ou: 'La tanière', c: '#ff5a7a', noms: ['Griffes', 'Masque', 'Fourrure', 'Collier'], 2: { crit: 10 }, 4: { cdmg: 40 } },
  encre: { n: 'Encre', de: 'd’encre', ou: 'L’Envers', c: '#b088ff', noms: ['Plume', 'Masque', 'Manteau', 'Encrier'], 2: { boss: 12 }, 4: { vol: 7, at: 8 } },
};
const PANO_CH = ['rosee', 'braise', 'comete', 'carapace', 'encre'], OBJ_MAX = 15, SAC_MAX = 160;
// libelles de toutes les stats du jeu : [nom court, phrase]
const STATS = {
  pv: ['PV', (v) => `+${v} % de PV`], at: ['Attaque', (v) => `+${v} % d’attaque`], df: ['Défense', (v) => `+${v} % de défense`], crit: ['Critique', (v) => `+${v} % de chance de critique`], cdmg: ['Dégâts critiques', (v) => `+${v} % de dégâts critiques`],
  gfu: ['Fureur', (v) => `Fureur +${v} % plus vite`], fu0: ['Fureur au départ', (v) => `commence avec ${v} de Fureur`], ult: ['Dégâts de Fureur', (v) => `Fureurs +${v} % plus fortes`], etin: ['Étincelles', (v) => `étincelles +${v} %`], boss: ['Contre les gardiens', (v) => `+${v} % de dégâts aux gardiens`],
  vol: ['Vol de vie', (v) => `récupère ${v} % des dégâts infligés`], regen: ['Régénération', (v) => `+${v} % de PV à chaque tour`], epine: ['Épines', (v) => `renvoie ${v} % des dégâts reçus`], soin: ['Soins', (v) => `soins donnés +${v} %`],
};
const phrase = (o) => Object.entries(o).map(([q, v]) => STATS[q][1](v)).join(', ');
const SOUS = { at: [3, 6], pv: [3, 6], df: [4, 8], crit: [2, 4], cdmg: [5, 9], gfu: [3, 6], etin: [4, 8], boss: [4, 7], vol: [1, 2] }, PRINC_B = { at: 6, pv: 7, crit: 5, cdmg: 11, gfu: 8 };
const baseNiv = (n) => { const [pv, at, df] = RANG[rangDuNiveau(n)], k = 1 + .06 * (n - 1); return { pv: pv * k, at: at * k, df: df * k }; };
const multObj = (o) => RARETES[o.r].k * (1 + .08 * o.a);
const PART = { arme: ['at', .15], casque: ['pv', .13], armure: ['df', .24] };
function principale(o) { if (o.k === 'bijou') return [o.m, Math.round(PRINC_B[o.m] * multObj(o) * 10) / 10, true]; const [q, p] = PART[o.k]; return [q, Math.max(1, Math.round(baseNiv(o.n)[q] * p * multObj(o))), false]; }
const nomObj = (o) => `${PANOPLIES[o.p].noms[PLACES.indexOf(o.k)]} ${PANOPLIES[o.p].de}`;
const chance = (L, r) => { let t = r() * L.reduce((a, x) => a + x, 0); for (let i = 0; i < L.length; i++) if ((t -= L[i]) < 0) return i; return L.length - 1; };
// chances par rarete : le niveau et la source poussent vers le haut
const tauxObj = (niv, bon = 0) => { const q = Math.min(1, niv / 90) + bon; return [Math.max(4, 62 - 44 * q), 28 + 8 * q, 8 + 18 * q, 1.4 + 9 * q, .06 + 1.6 * Math.max(0, q - .25)]; };
function objet(s, { niv, p, k, r, bon = 0, min = 1 }, R_ = Math.random) {
  const o = { i: s.numO = (s.numO || 0) + 1, k: k || PLACES[R_() * 4 | 0], p: p || Object.keys(PANOPLIES)[R_() * 5 | 0], r: Math.max(min, r || 1 + chance(tauxObj(niv, bon), R_)), n: Math.max(1, Math.min(110, niv)), a: 0, x: [] };
  if (o.k === 'bijou') o.m = Object.keys(PRINC_B)[R_() * 5 | 0]; while (o.x.length < RARETES[o.r].x) ajouteSous(o, R_); return o;
}
function ajouteSous(o, R_ = Math.random) {   // une nouvelle ligne, ou une ligne qui grandit quand il y en a deja quatre
  const libres = Object.keys(SOUS).filter((q) => !o.x.some((x) => x[0] === q) && q !== o.m), v = (q) => { const [a, b] = SOUS[q]; return Math.round(a + R_() * (b - a)); };
  if (o.x.length < 4) { const q = libres[R_() * libres.length | 0], l = [q, v(q)]; o.x.push(l); return { q, v: l[1], neuf: true }; } const l = o.x[R_() * o.x.length | 0], g_ = v(l[0]); l[1] += g_; return { q: l[0], v: g_ };
}
const coutObj = (o) => Math.round((14 + o.n * 1.6) * RARETES[o.r].k * (1 + o.a * .45));
function ameliore(o, R_ = Math.random) { o.d = (o.d || 0) + coutObj(o); o.a++; return o.a % 3 === 0 ? ajouteSous(o, R_) : null; }   // tous les 3 niveaux, une ligne en plus
const recycle = (o) => ({ ec: [0, 1, 3, 9, 28, 80][o.r], or: Math.round((o.d || 0) * .8 + 6 + o.n * .5) });
const COUT_FAB = { ec: 40, or: (niv) => 120 + niv * 14 }, FAB_PITIE = 10;
function fabrique(s, p, k, R_ = Math.random) { const niv = Math.max(...s.unites.map((u) => u.niv)); s.fab = (s.fab || 0) + 1; const g_ = s.fab >= FAB_PITIE, o = objet(s, { niv, p, k, r: g_ ? 4 : [2, 3, 4, 5][chance([55, 35, 9, 1], R_)] }, R_); if (o.r >= 4) s.fab = 0; return o; }

const Sac = { s: null, idx: null };   // retrouve vite un objet par son numero
function objetsDe(u, s = Sac.s) { if (!u.eq || !s) return []; return PLACES.map((k) => u.eq[k] && s.sac.find((o) => o.i === u.eq[k])).filter(Boolean); }
const porteurDe = (o, s = Sac.s) => s.unites.find((u) => u.eq && u.eq[o.k] === o.i);
function panosDe(L) { const n = {}; for (const o of L) n[o.p] = (n[o.p] || 0) + 1; return n; }

// ---------------------------------------------------------------- talents : un choix sur deux, a quatre niveaux ; on peut changer d'avis
const TAL_NIV = [5, 20, 40, 70];
const T_ = (n, e) => ({ n, e });
const TALENTS = {
  lame: [[T_('Fil tranchant', { at: 8 }), T_('Œil vif', { crit: 8 })], [T_('Coup de grâce', { cdmg: 25 }), T_('Sang chaud', { gfu: 15 })], [T_('Tueur de géants', { boss: 18 }), T_('Lame vorace', { vol: 8 })], [T_('Déluge', { ult: 30 }), T_('Exécution', { crit: 12, cdmg: 20 })]],
  rempart: [[T_('Peau dure', { df: 12 }), T_('Grand cœur', { pv: 10 })], [T_('Mousse vive', { regen: 3 }), T_('Ronces', { epine: 20 })], [T_('Montagne', { pv: 15, df: 10 }), T_('Riposte', { at: 20, epine: 10 })], [T_('Bastion éternel', { gfu: 30 }), T_('Racines profondes', { regen: 5, df: 15 })]],
  souffle: [[T_('Mains douces', { soin: 20 }), T_('Peau de lumière', { pv: 12 })], [T_('Souffle long', { gfu: 18 }), T_('Colère blanche', { at: 18 })], [T_('Source', { soin: 30 }), T_('Aube rapide', { fu0: 40 })], [T_('Miracle', { gfu: 30, soin: 15 }), T_('Jugement', { ult: 45, at: 15 })]],
  elan: [[T_('Pied léger', { gfu: 14 }), T_('Pointe', { at: 8 })], [T_('Étincelle double', { etin: 25 }), T_('Œil d’orage', { crit: 10 })], [T_('Court-circuit', { fu0: 40 }), T_('Foudre noire', { cdmg: 35 })], [T_('Tempête', { gfu: 30, etin: 15 }), T_('Éclair final', { ult: 35 })]],
  entrave: [[T_('Marée calme', { pv: 10 }), T_('Marée haute', { at: 8 })], [T_('Courant', { gfu: 18 }), T_('Écume', { regen: 3 })], [T_('Noyade', { ult: 25 }), T_('Corail', { df: 25 })], [T_('Banquise', { gfu: 32 }), T_('Lame de fond', { crit: 12, ult: 20 })]],
  forge: [[T_('Coup franc', { at: 8 }), T_('Tablier de cuir', { df: 14 })], [T_('Soufflet', { gfu: 18 }), T_('Marteau lourd', { cdmg: 28 })], [T_('Métal chaud', { fu0: 40 }), T_('Brise-gardien', { boss: 20 })], [T_('Grand feu', { gfu: 30 }), T_('Coup du monde', { ult: 40 })]],
  meute: [[T_('Griffes', { at: 10 }), T_('Pelage', { pv: 12 })], [T_('Morsure', { crit: 10 }), T_('Écailles', { df: 20 })], [T_('Instinct', { gfu: 20 }), T_('Appétit', { vol: 8 })], [T_('Alpha', { at: 20, pv: 15 }), T_('Sauvage', { crit: 15, cdmg: 25 })]],
};
const talentsDe = (u) => TALENTS[UNITES[u.id].role], talLibres = (u) => TAL_NIV.filter((n, i) => u.niv >= n && u.tal?.[i] === undefined).length;

// ---------------------------------------------------------------- etats : la Fureur laisse celui de son element, deux tours
const ETATS = {
  feu: { n: 'Brûlure', t: 'perd des PV à chaque tour, jusqu’à trois fois plus si elle se cumule' }, eau: { n: 'Givre', t: 'attaque −25 %' }, nature: { n: 'Lierre', t: 'l’autre camp récupère des PV à chaque tour' },
  foudre: { n: 'Surcharge', t: 'subit 20 % de dégâts en plus' }, lumiere: { n: 'Éblouissement', t: 'rate un coup sur trois' }, ombre: { n: 'Malédiction', t: 'défense −35 %' },
}, ETAT_D = 2, BRULE = .22, LIERRE = .02;
const chanceEtat = (niv) => Math.max(0, Math.min(.26, (niv - 10) / 160));   // chance qu'une creature ennemie laisse son etat en frappant
const coefEtat = (a, d) => (a.ets?.eau ? .75 : 1) * (d.ets?.foudre ? 1.2 : 1) * (d.ets?.ombre ? (a.at + d.df) / (a.at + d.df * .65) : 1);
// la signature : ce que seul ce heros sait faire. Elle grandit a 4 et 7 etoiles
const sigK = (s) => s >= 7 ? 2 : s >= 4 ? 1.5 : 1, pc = (v) => Math.round(v);
const SIGNATURES = {
  tizon: { n: 'Brasier vivant', t: (k) => `+${pc(20 * k)} % de dégâts contre un ennemi qui porte un état` }, nerine: { n: 'À l’abordage', t: (k) => `chaque nouvelle vague donne ${pc(12 * k)} de Fureur à l’équipe` },
  eclisse: { n: 'Ricochet', t: (k) => `ses attaques rebondissent sur un second ennemi, ${pc(35 * k)} % des dégâts` }, broussart: { n: 'Écorce partagée', t: (k) => `toute l’équipe commence avec un bouclier de ${pc(9 * k)} % de ses PV` },
  morfil: { n: 'Sang-froid', t: (k) => `+${pc(45 * k)} % de dégâts contre un ennemi sous 35 % de PV` }, aubelin: { n: 'Dernière lueur', t: (k) => `relève le premier héros qui tombe, avec ${pc(25 * k)} % de PV` },
  escarbille: { n: 'Pluie d’étincelles', t: (k) => `les étincelles de l’équipe frappent ${pc(15 * k)} % plus fort` }, gresil: { n: 'Cœur de glace', t: (k) => `${pc(18 * k)} % de chance de geler celui qui le frappe` },
  melisse: { n: 'Le rucher', t: (k) => `l’équipe récupère ${pc(2 * k * 10) / 10} % de PV à chaque tour`.replace('.', ',') }, vespere: { n: 'Mauvais œil', t: (k) => `ses attaques ont ${pc(35 * k)} % de chance de laisser un état au hasard` },
  raifort: { n: 'Deuxième éclair', t: (k) => `ses attaques ont ${pc(30 * k)} % de chance de frapper une seconde fois` }, oriflamme: { n: 'Drapeau levé', t: (k) => `+${pc(6 * k)} % de dégâts pour toute l’équipe tant qu’elle est debout` },
  calcine: { n: 'Porte brûlante', t: (k) => `ceux qui la frappent ont ${pc(30 * k)} % de chance de prendre feu` }, ressac: { n: 'Part de butin', t: (k) => `chaque ennemi vaincu lui donne ${pc(7 * k)} % de dégâts pour tout le combat, huit fois au plus` },
  dionee: { n: 'Digestion', t: (k) => `ses attaques lui rendent ${pc(25 * k)} % de leurs dégâts en PV` }, bobine: { n: 'Courant continu', t: (k) => `l’allié que soigne son attaque gagne ${pc(6 * k)} de Fureur` },
  vermeil: { n: 'Cœur de lion', t: (k) => `sous la moitié de ses PV, il prend ${pc(20 * k)} % de dégâts en moins` }, corbin: { n: 'Autopsie', t: (k) => `chaque ennemi vaincu rend ${pc(25 * k) / 10} % de PV à toute l’équipe`.replace('.', ',') },
};
const signatureDe = (u) => SIGNATURES[u.id] ? { n: SIGNATURES[u.id].n, t: SIGNATURES[u.id].t(sigU(u)) } : { n: 'Instinct', t: `ses attaques ont ${pc(20 * sigK(u.s))} % de chance de laisser ${ETATS[formeDe(u).e].n}` };

// ---------------------------------------------------------------- benedictions de l'Expedition
const BENEDICTIONS = {
  tranchant: { n: 'Fil tranchant', e: { at: 15 } }, ecorce: { n: 'Peau d’écorce', e: { pv: 20 } }, ecaille: { n: 'Écaille de Karapas', e: { df: 30 } }, faucon: { n: 'Œil du hibou', e: { crit: 12 } }, bourreau: { n: 'Coup de corne', e: { cdmg: 45 } },
  soufflet: { n: 'Grand soufflet', e: { gfu: 25 } }, braise: { n: 'Braise intérieure', e: { fu0: 45 } }, seve: { n: 'Sève', e: { regen: 5 } }, soif: { n: 'Soif de lune', e: { vol: 8 } }, ronces: { n: 'Ronces', e: { epine: 30 } }, orage: { n: 'Orage double', e: { etin: 45 } }, geant: { n: 'Chasse aux géants', e: { boss: 30 } }, colere: { n: 'Colère noire', e: { ult: 35 } }, mains: { n: 'Mains douces', e: { soin: 40, pv: 8 } },
  ...Object.fromEntries(Object.entries({ feu: 'de feu', eau: 'd’eau', nature: 'de mousse', foudre: 'de foudre', lumiere: 'de lumière', ombre: 'd’ombre' }).map(([e, n]) => ['c_' + e, { n: 'Cœur ' + n, el: e, e: { at: 28, pv: 14 } }])),
};
const texteBen = (k) => BENEDICTIONS[k].t || phrase(BENEDICTIONS[k].e) + (BENEDICTIONS[k].el ? ` (héros ${ELEM[BENEDICTIONS[k].el]})` : '');
function tireBen(eq, pris, R_ = Math.random, n = 3) {   // la premiere transforme le sort d'un heros de l'equipe ; les autres renforcent
  const els = new Set(eq.map((u) => formeDe(u).e)), K = Object.keys(BENEDICTIONS), un = (L) => L.splice(R_() * L.length | 0, 1)[0], T = K.filter((k) => BENEDICTIONS[k].h && !pris.includes(k) && eq.some((u) => u.id === BENEDICTIONS[k].h && u.ser !== BENEDICTIONS[k].k)), L = K.filter((k) => !BENEDICTIONS[k].h && (!BENEDICTIONS[k].el || els.has(BENEDICTIONS[k].el)) && pris.filter((x) => x === k).length < 3), o = [];
  if (T.length) o.push(un(T)); while (o.length < n) { const T2 = T.filter((k) => BENEDICTIONS[k].h !== BENEDICTIONS[o[0]].h); o.push(T2.length && o.length === 2 && R_() < .4 ? un(T2) : un(L)); } return o;
}

// ---------------------------------------------------------------- tout ce qui change un heros : relique, objets, panoplies, talents, benedictions
function effetsDe(u, e) {
  const o = { ...(effetsRel(u, e) || {}) }, plus = (x) => { for (const q in x) o[q] = (o[q] || 0) + x[q]; }; o.plat = { pv: 0, at: 0, df: 0 };
  if (!u.bot) { const L = objetsDe(u); for (const b of L) { const [q, v, pc] = principale(b); if (pc) o[q] = (o[q] || 0) + v; else o.plat[q] += v; for (const [s, w] of b.x) o[s] = (o[s] || 0) + w; } const n = panosDe(L); for (const p in n) { if (n[p] >= 2) plus(PANOPLIES[p][2]); if (n[p] >= 4) plus(PANOPLIES[p][4]); } if (REGLE.ben) for (const k of REGLE.ben) { const b = BENEDICTIONS[k]; if (!b.el || b.el === e) plus(b.e); } }
  if (u.tal) talentsDe(u).forEach((c, i) => { const t = c[u.tal[i]]; if (t && u.niv >= TAL_NIV[i]) plus(t.e); }); return o;
}
// ce que vaut un objet pour un heros : la puissance gagnee quand il le porte
function gainObj(u, o, syn = []) { const a = u.eq?.[o.k], p0 = puissance(u, syn); u.eq ||= {}; u.eq[o.k] = o.i; const p1 = puissance(u, syn); if (a) u.eq[o.k] = a; else delete u.eq[o.k]; return p1 - p0; }
function meilleurs(L, s = Sac.s, libres = null) {   // equipe au mieux une liste de heros, du plus fort au plus faible, avec ce que personne d'autre ne porte
  const syn = synergiesDe(L), pris = new Set(); for (const u of s.unites) if (!L.includes(u)) for (const k in u.eq || {}) pris.add(u.eq[k]); let n = 0; const avant = L.map((u) => JSON.stringify(u.eq || {})); for (const u of L) u.eq = {};
  const S = [...s.sac].filter((o) => !pris.has(o.i)); for (const k of PLACES) for (const u of [...L].sort((a, b) => puissance(b, syn) - puissance(a, syn))) { let m = null, g_ = 0; for (const o of S) if (o.k === k && !pris.has(o.i)) { const v = gainObj(u, o, syn); if (v > g_) { g_ = v; m = o; } } if (m) { u.eq[k] = m.i; pris.add(m.i); } }
  L.forEach((u, i) => { if (JSON.stringify(u.eq) !== avant[i]) n++; }); return n;
}
const mieux = (u, s = Sac.s) => s.sac.filter((o) => !porteurDe(o, s) && gainObj(u, o) > 0).length;

// ---------------------------------------------------------------- le butin
const orCombat = (niv) => Math.round(30 + niv * 16);
function butin(s, { niv, p, n = 1, bon = 0, min = 1, boss = false }, R_ = Math.random) { const L = []; for (let i = 0; i < n; i++) L.push(objet(s, { niv, p, bon: bon + (boss ? .35 : 0), min: boss && i === 0 ? Math.max(min, 2) : min }, R_)); return L; }
if (typeof module !== 'undefined') { module.exports = { ETATS, ETAT_D, BRULE, LIERRE, chanceEtat, coefEtat, sigK, SIGNATURES, signatureDe, PLACES, PLACE_N, RARETES, PANOPLIES, PANO_CH, STATS, phrase, objet, ameliore, coutObj, recycle, fabrique, COUT_FAB, Sac, objetsDe, porteurDe, panosDe, TALENTS, TAL_NIV, talentsDe, talLibres, BENEDICTIONS, texteBen, tireBen, effetsDe, gainObj, meilleurs, mieux, orCombat, butin, principale, nomObj, baseNiv, OBJ_MAX, SAC_MAX, FAB_PITIE }; Object.assign(globalThis, module.exports); }
