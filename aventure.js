// Karapas : ecrans de la Tour, des donjons, des quetes, des reliques, du camp et de l'histoire
let mode = 'histoire', ongletQ = 'jour';
const E_ = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = typeof x === 'string' ? fin_(x) : x; return e; }, fin_ = (t) => t.replace(/ ([?!:;%])/g, '\u00a0$1');
$('retM').onclick = () => { mode = 'histoire'; $('e_carte').scrollTop = 0; majCarte(); }; for (const b of document.querySelectorAll('[data-r]')) b.onclick = () => { mode = 'histoire'; va(ecran === 'arene' ? 'carte' : 'accueil'); };

// ---------------------------------------------------------------- compteurs
function auJour() { const j = jourDe(); if (etat.jour?.d !== j) etat.jour = { d: j, n: {}, pris: [], coffre: 0 }; return etat.jour; }
function compte(k, n = 1) { etat.stat[k] = (etat.stat[k] || 0) + n; const j = auJour(); j.n[k] = (j.n[k] || 0) + n; }
const queteFaite = (k) => (auJour().n[k] || 0) >= QUETES[k][1];
function nettoie() { for (const k of ['stat', 'rel', 'succes', 'vu', 'donj']) etat[k] ||= {}; etat.camp ||= Date.now(); for (const u of etat.unites) if (u.rel && !etat.rel[u.rel]) delete u.rel; for (const id in etat.rel) for (const u of etat.unites) if (u.rel === id) u.rl = etat.rel[id]; auJour(); Sac.s = etat; for (const u of etat.unites) for (const k in u.eq || {}) if (!etat.sac.some((o) => o.i === u.eq[k])) delete u.eq[k];
  if (!etat.vu.v2) { etat.vu.v2 = 1; for (const q in etat.gagnes) etat.et[q] ||= 1; if (Object.keys(etat.gagnes).length) { const n = Math.max(...etat.unites.map((u) => u.niv)); etat.or += 1200; etat.ec += 40; for (const k of ['arme', 'casque', 'armure', 'bijou', 'arme', 'armure']) etat.sac.push(objet(etat, { niv: n, p: 'rosee', k, r: 2 })); } } }
const paliersSucces = ([k, , , P]) => { const v = valeurSucces(k, etat), p = etat.succes[k] || 0; return { v, p, fini: p >= P.length, pret: p < P.length && v >= P[p], but: P[Math.min(p, P.length - 1)] }; };
const quetesJour = () => { const j = auJour(); return j.q ||= quetesDu(j.d, etat); };
function aPrendre() { const j = auJour(), Q = quetesJour(); return Q.some((k) => queteFaite(k) && !j.pris.includes(k)) || (j.pris.length === 4) || SUCCES.some((s) => paliersSucces(s).pret); }

// ---------------------------------------------------------------- la Tour
function majTour() {
  const e = etat.tour + 1, d = etage(e), p = primeEtage(e), T = $('tour'); T.textContent = ''; const haut = E_('div', 'cadre etageNow'); haut.append(E_('b', 'ombre grosN', `Étage ${e}`)); const inf = E_('div'); inf.append(E_('b', '', `Niveau ${d.niv}${e % 10 === 0 ? ', gardien' : e % 5 === 0 ? ', géant' : ''}`), E_('small', '', `${d.regle.n} : ${d.regle.t}`)); haut.append(inf); T.append(haut);
  const g_ = E_('p', 'prime'); g_.innerHTML = `Récompense : ${p.cr} <i class="gem"></i>${p.rel ? ', une relique' : ''}, un objet`; const fT = conseil(d.niv, d.f.force * .9), moiT = puisEquipe(), [cT, tT] = jaugeP(moiT, fT), dT = E_('div', 'duel'); dT.innerHTML = `<span>Ta puissance<b>${ne(moiT)}</b></span><em class="dif ${cT}">${tT}</em><span>Conseillée<b>${ne(fT)}</b></span>`; const b = E_('button', 'cadre dore ombre large', 'Monter'); b.onclick = () => lanceEtage(); T.append(g_, dT, b);
  const rangs = bots(etat.debut).map((x) => ({ n: x.n, e: etageBot(x) })).concat([{ n: 'Toi', e: etat.tour, moi: 1 }]).sort((a, c) => c.e - a.e || (c.moi || 0) - (a.moi || 0)); const i = rangs.findIndex((x) => x.moi); T.append(E_('p', 'sousT', `Classement de la Tour : ${i + 1}${i ? 'e' : 'er'} sur ${rangs.length}`));
  const li = E_('div', 'rangsT'); for (const [k, x] of rangs.entries()) if (Math.abs(k - i) <= 2 || k === 0) { const l = E_('div', 'rg' + (x.moi ? ' moi' : '')); l.style.gridTemplateColumns = '34px 1fr auto'; l.append(E_('span', '', k + 1), E_('b', '', x.n), E_('em', '', `étage ${x.e}`)); li.append(l); } T.append(li);
  if (etat.tour >= 5) { const r = E_('p', 'sousT', 'Déjà montés (essences et expérience, sans cristaux)'), L = E_('div', 'rejoue'); for (const n of [etat.tour, etat.tour - 1, Math.ceil(etat.tour / 10) * 10 - 10].filter((x, k, a) => x > 0 && a.indexOf(x) === k)) { const q = E_('button', 'onglet', `Étage ${n}`); q.onclick = () => lanceEtage(n); L.append(q); } T.append(r, L); }
}
const etageBot = (x) => Math.max(1, Math.round((x.niv - 2) * 1.02 + (x.n.length * 7 % 9) - 4));
function lanceEtage(e = etat.tour + 1) {
  const d = etage(e); lanceCombat({ equipe: equipe(), vagues: d.v.map((v) => v.map((m) => ennemi(m, d.niv, d.f))), bg: d.bg, titre: 'Tour, étage ' + e, regle: d.regle, fin(ok) {
    const neuf = ok && e === etat.tour + 1, p = primeEtage(e); let rel = null; if (ok) compte('etage'); if (neuf) { etat.tour = e; if (p.rel) rel = donneRelique(p.rel === 'hasard' ? tireRelique(d.niv, .25) : p.rel); }
    const g_ = gains(ok, d.niv, { cr: neuf ? p.cr : 0 }); mode = 'tour'; finEcran(ok, ok ? `Étage ${e} franchi` : `L’étage ${e} résiste. ${d.regle.f.dur || d.regle.f.colere ? 'Change d’équipe ou monte de niveau.' : 'Monte de niveau ou change d’équipe.'}`, g_, { rel, objets: neuf ? butin(etat, { niv: d.niv, bon: e % 10 === 0 ? .3 : e % 5 === 0 ? .15 : 0, min: e % 10 === 0 ? 3 : 1 }) : [], rejoue: ok ? null : () => lanceEtage(e), retour: 'carte', suivant: ok ? () => lanceEtage() : null, nSuivant: `Étage ${etat.tour + 1}`, boucleSuivant: true });
  } });
}

// ---------------------------------------------------------------- les donjons
const palierMax = (k) => { const best = Math.max(1, ...etat.unites.map((u) => u.niv)); return Math.min(9, Math.max(etat.donj[k] || 0, PALIERS.filter((n) => n <= best).length - 1, 0)); };
const choixP = {};
function majDonjons() {
  const D = $('donjons'), j = auJour(); D.textContent = ''; for (const [k, d] of Object.entries(DONJONS)) {
    const max = palierMax(k), p = Math.min(choixP[k] ?? Math.max(0, (etat.donj[k] || 0) - 1), max), reste = d.jour ? d.jour - j.coffre : 1, c = E_('div', 'cadre donj'); const t = E_('div', 'txt'); c.insertAdjacentHTML('beforeend', d.i === 'gem' ? icoH('coffre', 'moy') : d.i === 'ess' ? icoH('feu', 'moy') : d.i === 'relique' ? icoH('autel', 'moy') : d.i === 'casque' ? icoH('sac', 'moy') : icoH(d.i, 'moy')); const tete_ = E_('div', 'teteD'); tete_.append(c.firstChild, t); t.append(E_('b', 'ombre', d.n), E_('small', '', d.jour ? `${d.t}. ${reste > 0 ? `Reste ${reste}` : 'Reviens demain'}` : d.t)); c.append(tete_); const [cD] = jaugeP(puisEquipe(), conseil(PALIERS[p], .8));
    const s = E_('div', 'pal'), m = E_('button', 'onglet', '−'), a = E_('button', 'onglet', '+'), n = E_('span', '', `Niv. ${PALIERS[p]}`); n.className = 'dif ' + cD; m.setAttribute('aria-label', 'Palier plus facile'); a.setAttribute('aria-label', 'Palier plus dur'); m.disabled = p <= 0; a.disabled = p >= max; m.onclick = () => { choixP[k] = p - 1; majDonjons(); }; a.onclick = () => { choixP[k] = p + 1; majDonjons(); }; s.append(m, n, a); const go = E_('button', 'cadre dore ombre', d.jour ? `${cristauxCoffre(p)}` : 'Entrer'); if (d.jour) go.insertAdjacentHTML('beforeend', ' <i class="gem"></i>'); go.disabled = reste <= 0; go.onclick = () => lanceDonjon(k, p); s.append(go); c.append(s); D.append(c); }
}
function lanceDonjon(k, p) {
  const d = DONJONS[k], niv = PALIERS[p]; lanceCombat({ equipe: equipe(), vagues: d.v.map((v) => v.map((m) => ennemi(m, niv))), bg: d.bg, titre: d.n, fin(ok) {
    const j = auJour(); let rel = null, cr = 0; if (ok) { compte('donjon'); etat.donj[k] = Math.max(etat.donj[k] || 0, p + 1); if (d.jour) { j.coffre++; cr = cristauxCoffre(p); } if (d.rel && R() < d.rel) rel = donneRelique(tireRelique(niv)); }
    mode = 'donjons'; const g_ = gains(ok, niv, { cr, xpK: d.xp, esK: d.es, orK: d.or }), encore = !d.jour || j.coffre < d.jour; finEcran(ok, ok ? d.n + ' : gagné' : 'Descends d’un palier, ou renforce ton équipe.', g_, { rel, objets: ok && d.obj ? butin(etat, { niv, n: d.obj, p: R() < .6 ? 'crocs' : undefined, bon: .05 }) : [], rejoue: encore ? () => lanceDonjon(k, p) : null });
  } });
}

// ---------------------------------------------------------------- les reliques
function iconeRel(id) { const i = E_('i', 'rel r' + (RELIQUES[id]?.r || 0)); const n = Object.keys(RELIQUES).indexOf(id); if (n >= 0) i.style.backgroundPosition = `${-(n % 7) * 48}px ${-(n / 7 | 0) * 48}px`; else i.classList.add('rien'); return i; }
function donneRelique(id) {   // premiere fois : dans le sac. Double : un niveau de plus. Au maximum : des essences
  const r = RELIQUES[id]; if (!etat.rel[id]) { etat.rel[id] = 1; sauve(); return { id, t: `Nouvelle relique : ${r.n}` }; } if (etat.rel[id] < REL_MAX) { etat.rel[id]++; for (const u of etat.unites) if (u.rel === id) u.rl = etat.rel[id]; sauve(); return { id, t: `${r.n} passe au niveau ${etat.rel[id]}` }; } const e = [0, 40, 120, 300][r.r]; etat.essence += e; sauve(); return { id, t: `${r.n} en double : +${e} essences` };
}
function reliqueGardien(code, di, neuf) {   // une chance par victoire, plus forte en difficulte haute ; garantie a la premiere victoire en Difficile et au 8e essai
  const id = Object.keys(RELIQUES).find((k) => RELIQUES[k].d === code); if (!id) return null; const c = 'g_' + code; etat.stat[c] = (etat.stat[c] || 0) + 1; if ((neuf && di >= 1) || etat.stat[c] >= 8 || R() < .08 + di * .05) { etat.stat[c] = 0; return donneRelique(id); } return neuf ? donneRelique(tireRelique(20 + di * 25, .2)) : null;
}
function choixRelique(u) {
  const P = pop('Relique'); const L = E_('div', 'sacL'), e = formeDe(u).e, met = (id) => { for (const x of etat.unites) if (x.rel === id) { delete x.rel; delete x.rl; } if (id) { u.rel = id; u.rl = etat.rel[id]; } else { delete u.rel; delete u.rl; } sauve(); fermePop(); majFiche(); };
  const ids = Object.keys(RELIQUES).filter((k) => etat.rel[k]).sort((a, b) => RELIQUES[b].r - RELIQUES[a].r || etat.rel[b] - etat.rel[a]); if (!ids.length) L.append(E_('p', '', 'Ton sac est vide. Les reliques se gagnent dans la Crypte, dans la Tour et contre les gardiens.')); if (u.rel) { const q = E_('button', 'ligneR'); q.append(iconeRel(null), E_('span', '', 'Retirer la relique')); q.onclick = () => met(null); L.append(q); }
  for (const id of ids) { const r = RELIQUES[id], q = E_('button', 'ligneR'), t = E_('span'), port = etat.unites.find((x) => x.rel === id), mal = r.el && r.el !== e; q.append(iconeRel(id)); t.append(E_('b', 'c' + r.r, `${r.n}, niv. ${etat.rel[id]}`), E_('small', '', texteRel(id, etat.rel[id])), E_('small', 'porte', port ? port === u ? 'Équipée' : 'Portée par ' + nomDe(port) : mal ? 'Pas le bon élément' : '')); q.append(t); q.disabled = mal || port === u; q.onclick = () => met(id); L.append(q); }
  const f = E_('button', 'cadre ombre large', 'Fermer'); f.onclick = fermePop; P.append(L, f);
}

// ---------------------------------------------------------------- quetes et succes
$('ongQ').onclick = (ev) => { const b = ev.target.closest('button'); if (b) { ongletQ = b.dataset.o; majQuetes(); } };
const jauge = (v, m) => { const b = E_('span', 'barre xp'), i = E_('i'); i.style.transform = `scaleX(${Math.min(1, v / m)})`; b.append(i); return b; };
function majQuetes() {
  for (const b of $('ongQ').children) b.setAttribute('aria-pressed', b.dataset.o === ongletQ); const Z = $('qL'), j = auJour(); Z.textContent = ''; const ligne_ = (t, s, v, m, prix, pret, pris, prend) => { const d = E_('div', 'quete' + (pris ? ' pris' : '')), x = E_('div', 'txt'); x.append(E_('b', '', t), E_('small', '', s), jauge(v, m)); d.append(x); const b = E_('button', 'cadre ombre' + (pret ? ' dore' : ''), pris ? 'Pris' : `+${prix} `); if (!pris) b.insertAdjacentHTML('beforeend', '<i class="gem"></i>'); b.disabled = !pret || pris; b.onclick = () => { prend(); etat.cristaux += prix; Son.fx('valide', { fixe: 1 }); sauve(); majQuetes(); majRes(); }; d.append(b); Z.append(d); };
  if (ongletQ === 'jour') { const Q = quetesJour(); for (const k of Q) { const v = Math.min(QUETES[k][1], j.n[k] || 0), m = QUETES[k][1], p = j.pris.includes(k); ligne_(QUETES[k][0], `${v}/${m}`, v, m, PRIME_Q, v >= m, p, () => j.pris.push(k)); } const n = Q.filter((k) => j.pris.includes(k)).length; ligne_('Journée complète', 'Les quatre quêtes du jour', n, 4, PRIME_JOUR, n === 4, j.pris.includes('tout'), () => j.pris.push('tout')); Z.append(E_('p', 'sousT', 'De nouvelles quêtes chaque jour. Rien ne se perd si tu en rates une.')); }
  else for (const s of [...SUCCES].sort((a, b) => paliersSucces(b).pret - paliersSucces(a).pret)) { const p = paliersSucces(s); ligne_(`${s[1]} ${['I', 'II', 'III', 'IV', 'V'][Math.min(p.p, s[3].length - 1)]}`, `${ne(Math.min(p.v, p.but))}/${ne(p.but)} ${s[2]}`, p.fini ? 1 : p.v, p.fini ? 1 : p.but, PRIMES_S[Math.min(p.p, s[3].length - 1)], p.pret, p.fini, () => { etat.succes[s[0]] = p.p + 1; }); }
}

// ---------------------------------------------------------------- le camp
async function campAuRetour(force) {
  const c = campDe(etat); if (c.h < (force ? .02 : 1) || (!force && !$('pop').hidden)) return; const P = $('campP'); P.textContent = ''; P.append(E_('h2', 'ombre', force ? 'Le camp' : 'Pendant ton absence')); const h = Math.floor(c.h), m = Math.round((c.h - h) * 60); P.append(E_('p', '', `Ton équipe a campé ${[h ? h + ' h' : '', m ? m + ' min' : ''].filter(Boolean).join(' ')}${c.h >= CAMP_MAX ? ', le maximum' : ''}.`));
  const g_ = E_('div', 'gainsC'); g_.innerHTML = `<span><i class="gem"></i> +${ne(c.cr)}</span><span><i class="ess"></i> +${ne(c.es)}</span><span>${monnaie.or}+${ne(c.or)}</span><span>+${ne(c.xp)} exp.</span>${c.obj ? `<span>${icoH('sac', 'mini')} ${c.obj} objet${c.obj > 1 ? 's' : ''}</span>` : ''}`; const b = E_('button', 'cadre dore ombre large', 'Récolter'); b.onclick = () => { etat.camp = Date.now(); etat.cristaux += c.cr; etat.essence += c.es; etat.or += c.or; const LO = range(butin(etat, { niv: c.N, n: c.obj, bon: .05 })); for (const u of etat.unites) { const x = gagneXp(u, Math.round(c.xp * (etat.equipe.includes(u.id) ? 1 : .6))); if (x) compte('niv', x); } sauve(); Son.fx('valide', { fixe: 1 }); P.hidden = true; const suite_ = () => { if (ecran !== 'combat') va(ecran === 'fiche' ? 'equipe' : ecran); }; if (!LO.length) return suite_(); const Q = pop('Trouvé en chemin'), G = E_('div', 'grilleO'); for (const x of LO) { const q = E_('span', 'caseO'); q.append(iconeObj(x.o)); if (x.rec) q.classList.add('rec'); G.append(q); } Q.append(G); boutonP(Q, 'Prendre', () => { fermePop(); suite_(); }, 'dore'); }; P.append(g_, E_('small', '', 'Les héros au repos progressent aussi, un peu moins vite.'), b); P.hidden = false;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && ecran && ecran !== 'combat' && ecran !== 'recit' && $('campP').hidden) campAuRetour(); });

// ---------------------------------------------------------------- l'histoire racontee
const NOM_PNJ = { nerine: 'Nérine' };
async function raconte(L, bg) {
  const P = $('dialogue'), b = await fond('combat_' + bg); quitteCombat(); fondM = b; ecran = 'recit'; for (const x of ECRANS) $('e_' + x).hidden = true; $('nav').hidden = $('res').hidden = $('hautCombat').hidden = $('fin').hidden = true; taille(); P.hidden = false; let suite; $('dialT').onclick = P.onclick = () => suite?.(); let saute = false; $('dialS').onclick = (e) => { e.stopPropagation(); saute = true; suite?.(); };
  for (let [qui, t] of L) { if (saute) break; const gard = BOSS[qui], f = gard ? { id: qui, e: gard.e, n: gard.n } : { ...UNITES[qui].formes[0], n: UNITES[qui].n }; const s = await sprite('b/' + f.id); recit = { s, qui, gard: !!gard, mi: !gard && !!UNITES[qui].bete, e: f.e, t: 0 }; $('dialN').textContent = f.n; $('dialN').style.color = EL[f.e][1]; const Z = $('dialT'); Z.textContent = ''; let fini = false; const mots = [...(t = fin_(t))]; suite = () => { fini = true; };
    for (let i = 0; i < mots.length && !fini; i++) { Z.textContent += mots[i]; if (i % 2 === 0) await new Promise((ok) => setTimeout(ok, 26)); } Z.textContent = t; P.classList.add('pret'); await new Promise((ok) => { suite = ok; if (saute) ok(); }); P.classList.remove('pret'); }
  P.hidden = true; recit = null;
}
let recit = null;
function sceneRecit(dt) {
  g.fillStyle = '#140d22'; g.fillRect(0, 0, W, H); if (!fondM) return; const S = H - $('dialogue').offsetHeight * W / toile.clientWidth; decor(fondM, S + 40); effets(dt); if (!recit) return; recit.t += dt; const r = recit, L = r.s.j.repos, d = L[Math.floor(r.t * (L.length / 1.35)) % L.length], k = Math.min(1, r.t * 6), z = r.gard ? 1 : 2, x = W * .5 + (1 - k) * (r.gard ? 60 : -60); g.save(); g.fillStyle = 'rgba(20,8,30,.42)'; for (let i = -7; i <= 7; i++) { const l = Math.round((r.gard ? 120 : 62) * Math.sqrt(1 - (i / 7.5) ** 2)); g.fillRect(Math.round(x - l), Math.round(S - 26 + i), l * 2, 1); } g.imageSmoothingEnabled = false; g.setTransform(z, 0, 0, z, 0, 0); pose(g, r.s, d, (x + (r.gard ? -20 : 0)) / z, (S - 26) / z, { miroir: r.mi, alpha: k }); g.restore();
}
