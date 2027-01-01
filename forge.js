// Karapas : icones, fenetres, objets, sac et forge
const ICO = ['camp', 'carte', 'equipe', 'forge', 'portail', 'or', 'ec', 'xp', 'tour', 'donjon', 'epees', 'boussole', 'quete', 'cadenas', 'coffre', 'feu', 'autel', 'crane', 'talent', 'engrenage', 'arme', 'casque', 'armure', 'bijou', 'relique', 'etoile', 'etoile0', 'sac'];
// materiaux, souvenirs et roles : mats.webp, 6 colonnes
const ROLE_I = { souv: 18, tank: 19, soin: 20, degats: 21, soutien: 22, assassin: 23, mage: 24, brute: 25 }, icoK = (k, c = '') => `<i class="icm ${c}" style="--c:${k % 6};--r:${k / 6 | 0}"></i>`, icoMat = (e, k, c) => icoK(Object.keys(ELEM).indexOf(e) * 3 + k, c), icoRole = (t, c = 'role') => icoK(ROLE_I[t], c); const ICO_CAP = 31, ICO_COMBO = 32, icoDefi = (k, c = '') => icoK(DEFIS[k].i, c); let icoM = null; image('mats.webp').then((i) => { icoM = i; });
const icoH = (n, c = '') => { const k = ICO.indexOf(n); return `<i class="ico ${c}" style="--c:${k % 7};--r:${k / 7 | 0}"></i>`; }, monnaie = { cr: '<i class="gem"></i>', es: '<i class="ess"></i>', or: icoH('or', 'mini'), ec: icoH('ec', 'mini') };
const primeH = (p) => ['cr', 'or', 'es', 'ec'].filter((k) => p[k]).map((k) => `<span class="mon">${monnaie[k]}${ne(p[k])}</span>`).join('') + (p.obj ? `<span class="mon">${icoH('sac', 'mini')}${p.obj}</span>` : '');
const paie = (p) => { etat.cristaux += p.cr || 0; etat.or += p.or || 0; etat.essence += p.es || 0; etat.ec += p.ec || 0; };
// une fenetre a la fois, fermee en touchant a cote
function pop(titre, c = '') { const P = $('pop'); P.className = 'cadre boite ' + c; P.textContent = ''; if (titre) P.append(E_('h2', 'ombre', titre)); $('voile').hidden = P.hidden = false; P.scrollTop = 0; return P; }
function fermePop() { $('voile').hidden = $('pop').hidden = true; }
$('voile').onclick = fermePop;
const boutonP = (P, t, f, c = '') => { const b = E_('button', 'cadre ombre large ' + c); b.innerHTML = fin_(t); b.onclick = f; P.append(b); return b; };

// ---------------------------------------------------------------- un objet a l'ecran
function iconeObj(o, c = '') { const i = E_('i', `ob q${o.r} ${c}`), k = PLACES.indexOf(o.k); i.style.setProperty('--c', k); i.style.setProperty('--r', Object.keys(PANOPLIES).indexOf(o.p)); if (o.a) i.append(E_('b', 'ombre', '+' + o.a)); if (o.v) i.insertAdjacentHTML('beforeend', icoH('cadenas', 'v')); return i; }
const placeVide = (k) => { const i = E_('i', 'ob vide'); i.innerHTML = icoH(k, 'moy'); return i; };
const valStat = ([q, v, pc]) => `${STATS[q][0]} +${ne(v)}${pc ? ' %' : ''}`, ligneSous = (x) => `${STATS[x[0]][0]} +${x[1]}${x[0] === 'fu0' ? '' : ' %'}`;
const fleche = (d) => `<em class="${d > 0 ? 'plus' : d < 0 ? 'moins' : 'egal'}">${d > 0 ? '▲ +' : d < 0 ? '▼ −' : '= '}${d ? ne(Math.abs(d)) : 0}</em>`;
function ligneObj(o, fin = '', sousT = '') {   // icone, nom, stat principale, lignes
  const b = E_('button', 'ligneO'), t = E_('span', 'txt'); b.append(iconeObj(o)); t.innerHTML = `<b style="color:${RARETES[o.r].c}">${nomObj(o)}</b><span class="princ">${valStat(principale(o))}</span><small>${o.x.map(ligneSous).join(' · ') || 'Aucune ligne bonus'}</small>${sousT}`; b.append(t); if (fin) b.insertAdjacentHTML('beforeend', fin); return b;
}
const textePano = (p, n = 0) => [2, 4].map((k) => `<small class="${n >= k ? 'actif' : ''}">${k} pièces : ${phrase(PANOPLIES[p][k])}</small>`).join('');

// ranger du butin : recycle tout seul ce qui ne sert a rien si le joueur l'a demande, ou si le sac deborde
function range(L) {
  const E = equipe(), R_ = L.map((o) => { etat.sac.push(o); etat.but = (etat.but || 0) + 1; const m = E.some((u) => gainObj(u, o) > 0); if (!m && o.r <= (etat.ar || 0)) { const g_ = recycle(o); etat.sac.pop(); etat.ec += g_.ec; etat.or += g_.or; return { o, rec: g_ }; } return { o, m }; });
  while (etat.sac.length > SAC_MAX) { const o = etat.sac.filter((x) => !x.v && !porteurDe(x, etat)).sort((a, b) => a.r - b.r || a.n - b.n)[0]; if (!o) break; jette(o); } sauve(); return R_;
}
function jette(o) { const g_ = recycle(o); etat.sac.splice(etat.sac.indexOf(o), 1); for (const u of etat.unites) if (u.eq?.[o.k] === o.i) delete u.eq[o.k]; etat.ec += g_.ec; etat.or += g_.or; return g_; }
function metObjet(u, o) { for (const x of etat.unites) if (x !== u && x.eq?.[o.k] === o.i) { const a = u.eq?.[o.k]; if (a) x.eq[o.k] = a; else delete x.eq[o.k]; } (u.eq ||= {})[o.k] = o.i; Son.fx('valide', { fixe: 1 }); sauve(); }
function toutEquiper() { const E = equipe(), a = E.reduce((s, u) => s + puissance(u, synergiesDe(E)), 0), n = meilleurs(E, etat), b = E.reduce((s, u) => s + puissance(u, synergiesDe(E)), 0); sauve(); if (n) Son.fx('valide', { fixe: 1 }); return { n, d: b - a }; }
const aMieux = () => { const E = equipe(); if (!etat.sac.length) return false; const sauf = E.map((u) => JSON.stringify(u.eq || {})), syn = synergiesDe(E), a = E.reduce((s, u) => s + puissance(u, syn), 0); meilleurs(E, etat); const b = E.reduce((s, u) => s + puissance(u, syn), 0); E.forEach((u, i) => { u.eq = JSON.parse(sauf[i]); }); return b > a * 1.004 ? b - a : 0; };

// la fiche d'un objet
function voirObjet(o, apres = () => {}) {
  const P = pop(''), por = porteurDe(o, etat), n = por ? panosDe(objetsDe(por, etat))[o.p] : 0, h = E_('div', 'teteO'); h.append(iconeObj(o, 'grand')); const t = E_('div'); t.innerHTML = `<b style="color:${RARETES[o.r].c}">${nomObj(o)}</b><small>${RARETES[o.r].n} · ${PLACE_N[o.k]} · niv. ${o.n}</small><span class="princ">${valStat(principale(o))}</span>`; h.append(t); P.append(h);
  const l = E_('div', 'sousO'); l.innerHTML = o.x.map((x) => `<span>${ligneSous(x)}</span>`).join('') || '<small>Améliore-le à +3 pour lui donner une ligne.</small>'; P.append(l); const pa = E_('div', 'panoO'); pa.innerHTML = `<b style="color:${PANOPLIES[o.p].c}">Panoplie ${PANOPLIES[o.p].n}</b>${textePano(o.p, n)}`; P.append(pa); if (por) P.append(E_('small', 'porteO', 'Porté par ' + nomDe(por)));
  const r = E_('div', 'rang'), a = E_('button', 'cadre dore ombre', o.a >= OBJ_MAX ? 'Au maximum' : 'Améliorer'); a.disabled = o.a >= OBJ_MAX || !estOuvert(etat, 'forge'); a.onclick = () => { fermePop(); choisi = o; ongletF = 'ameliorer'; fiche = null; va('forge'); }; const v = E_('button', 'cadre ombre', o.v ? 'Déverrouiller' : 'Verrouiller'); v.onclick = () => { o.v = o.v ? 0 : 1; sauve(); voirObjet(o, apres); }; r.append(v, a); P.append(r); boutonP(P, 'Fermer', () => { fermePop(); apres(); });
}
// choisir un objet pour une place d'un heros
async function choixObjet(u, k) {
  const P = pop(PLACE_N[k]), a = u.eq?.[k] && etat.sac.find((o) => o.i === u.eq[k]), syn = etat.equipe.includes(u.id) ? synergiesDe(equipe()) : [], fini = () => { fermePop(); if (fiche) majFiche(); }, L = E_('div', 'sacL');
  if (a) { const l = ligneObj(a, '<em class="egal">porté</em>'); l.onclick = () => voirObjet(a, () => fiche && majFiche()); L.append(l); const q = E_('button', 'onglet', 'Retirer'); q.onclick = () => { delete u.eq[k]; sauve(); fini(); }; L.append(q, E_('p', 'sousT', 'Remplacer par :')); }
  const S = etat.sac.filter((o) => o.k === k && o !== a).map((o) => [gainObj(u, o, syn), o]).sort((x, y) => y[0] - x[0]).slice(0, 40); if (!S.length) L.append(E_('p', 'sousT', a ? 'Rien d’autre pour cette place.' : 'Rien pour cette place. Chaque combat gagné donne de l’équipement.'));
  for (const [d, o] of S) { const p = porteurDe(o, etat), l = ligneObj(o, fleche(d), p ? `<small class="porte">Porté par ${nomDe(p)}</small>` : ''); l.onclick = () => { metObjet(u, o); fini(); }; L.append(l); } P.append(L); boutonP(P, 'Fermer', fini);
}

// ---------------------------------------------------------------- le sac
let filtreS = '';
function majSac(Z) {
  const h = E_('div', 'onglets fin4'); for (const k of ['', ...PLACES]) { const b = E_('button', 'onglet', k ? PLACE_N[k] : 'Tout'); b.setAttribute('aria-pressed', filtreS === k); b.onclick = () => { filtreS = k; Z.textContent = ''; majSac(Z); }; h.append(b); } Z.append(h, E_('p', 'sousT', `${etat.sac.length} objet${etat.sac.length > 1 ? 's' : ''} sur ${SAC_MAX}. Touche un objet pour le voir.`));
  const G = E_('div', 'grilleO'); for (const o of [...etat.sac].filter((x) => !filtreS || x.k === filtreS).sort((a, b) => b.r - a.r || b.a - a.a || b.n - a.n)) { const b = E_('button', 'caseO'); b.append(iconeObj(o)); if (porteurDe(o, etat)) b.append(E_('em', '', 'E')); b.setAttribute('aria-label', nomObj(o)); b.onclick = () => voirObjet(o, () => va('equipe')); G.append(b); } Z.append(G);
}

// ---------------------------------------------------------------- la forge
let ongletF = 'ameliorer', choisi = null, jeter = new Set(), fabP = 'rosee', fabK = 'arme';
$('ongF').onclick = (ev) => { const b = ev.target.closest('button'); if (b) { ongletF = b.dataset.o; jeter.clear(); majForge(); } };
const PAROLES = { ameliorer: ['Tape dessus. Encore. Voilà.', 'Le métal se souvient de chaque coup.', 'Tous les trois niveaux, une surprise.'], recycler: ['Rien ne se perd ici. Sauf les marteaux.', 'Donne. Ça fera de très bons éclats.'], fabriquer: ['Dis-moi quoi, je te dirai non. Puis je le ferai.', 'Dix essais au plus pour un légendaire. Parole de forgeronne.'] };
const parle = (t) => { $('parole').textContent = t; $('parole').hidden = false; };
function majForge(garde) {
  for (const b of $('ongF').children) b.setAttribute('aria-pressed', b.dataset.o === ongletF); const Z = $('fL'), y = $('e_forge').scrollTop; Z.textContent = ''; if (!garde) parle(PAROLES[ongletF][R() * PAROLES[ongletF].length | 0]); ({ ameliorer: forgeA, recycler: forgeR, fabriquer: forgeF })[ongletF](Z); if (garde) $('e_forge').scrollTop = y; majRes();
}
function forgeA(Z, coup = '') {
  const S = [...etat.sac].sort((a, b) => !!porteurDe(b, etat) - !!porteurDe(a, etat) || b.r - a.r || b.a - a.a || b.n - a.n); if (!S.includes(choisi)) choisi = S.find((o) => o.a < OBJ_MAX) || S[0]; if (!S.length) { Z.append(E_('p', 'sousT', 'Ton sac est vide. Gagne un combat pour trouver ton premier objet.')); return; }
  const o = choisi, C = E_('div', 'cadre etabli'), h = E_('div', 'teteO'), pl = principale(o), max = o.a >= OBJ_MAX; h.append(iconeObj(o, 'grand')); const t = E_('div'); const suiv = max ? null : principale({ ...o, a: o.a + 1 }), por = porteurDe(o, etat);
  t.innerHTML = `<b style="color:${RARETES[o.r].c}">${nomObj(o)} ${o.a ? '+' + o.a : ''}</b><small>${RARETES[o.r].n}, niv. ${o.n}${por ? ` · ${nomDe(por)}` : ''}</small><span class="princ">${valStat(pl)}${suiv ? ` <em class="plus">▲ ${ne(suiv[1])}${suiv[2] ? ' %' : ''}</em>` : ''}</span>`; h.append(t); C.append(h);
  const l = E_('div', 'sousO'); l.innerHTML = o.x.map((x) => `<span class="${coup === x[0] ? 'neuf' : ''}">${ligneSous(x)}</span>`).join(''); C.append(l); const pr = Math.min(OBJ_MAX, (o.a / 3 | 0) * 3 + 3), ja = E_('div', 'crans'); for (let i = 0; i < OBJ_MAX; i++) ja.append(E_('i', (i < o.a ? 'on' : '') + (i % 3 === 2 ? ' fort' : ''))); C.append(ja);
  if (!max) {
    C.append(E_('small', 'centre', pr === o.a + 1 ? `À +${pr} : ${o.x.length < 4 ? 'une nouvelle ligne' : 'une ligne grandit'} !` : `Prochain bonus à +${pr}`)); const c1 = coutObj(o); let c3 = 0; for (let a = o.a; a < pr; a++) c3 += coutObj({ ...o, a }); const r = E_('div', 'rang');
    const bt = (n, c) => { const b = E_('button', 'cadre ombre' + (n > 1 || pr === o.a + 1 ? ' dore' : '')); b.innerHTML = `+${o.a + n}<small>${monnaie.or}${ne(c)}</small>`; b.disabled = etat.or < c; b.onclick = () => frappe(n, c); return b; }; r.append(bt(1, c1)); if (pr > o.a + 1) r.append(bt(pr - o.a, c3)); C.append(r); if (etat.or < c1) C.append(E_('small', 'centre', 'Pas assez d’or. La mine en donne beaucoup, le recyclage aussi.'));
  } else C.append(E_('small', 'centre', 'Il ne peut plus grandir.')); Z.append(C, E_('p', 'sousT', 'Choisis un objet. Le E marque ceux que tes héros portent.')); const G = E_('div', 'grilleO'); for (const x of S) { const b = E_('button', 'caseO' + (x === o ? ' sel' : '')); b.append(iconeObj(x)); if (porteurDe(x, etat)) b.append(E_('em', '', 'E')); b.onclick = () => { choisi = x; majForge(1); $('e_forge').scrollTop = 0; }; G.append(b); } Z.append(G);
}
function frappe(n, c) {
  if (etat.or < c) return; const o = choisi; let g_ = null; for (let i = 0; i < n && o.a < OBJ_MAX; i++) { etat.or -= coutObj(o); g_ = ameliore(o) || g_; compte('forge'); } sauve(); Son.fx(g_ ? 'evolution' : 'brise', { fixe: 1, v: g_ ? .8 : .5, r: 1 + o.a * .03 }); secousse = g_ ? 10 : 5; const a = menuA[0]; if (a) { a.joue('attaque', .7); eclat(a.x + 60, a.y - 40, 'feu', g_ ? 60 : 24, 1.6); }
  const Z = $('fL'), y = $('e_forge').scrollTop; Z.textContent = ''; forgeA(Z, g_?.q); $('e_forge').scrollTop = y; majRes(); if (g_) parle(g_.neuf ? `Nouvelle ligne : ${STATS[g_.q][0]} +${g_.v} !` : `${STATS[g_.q][0]} grandit de ${g_.v} !`); Z.querySelector('.ob.grand')?.classList.add('coup');
}
function forgeR(Z) {
  const S = etat.sac.filter((o) => !o.v && !porteurDe(o, etat)).sort((a, b) => a.r - b.r || a.n - b.n), tot = { ec: 0, or: 0 }; for (const o of S) if (jeter.has(o.i)) { const g_ = recycle(o); tot.ec += g_.ec; tot.or += g_.or; }
  Z.append(E_('p', 'sousT', 'Recycler un objet donne des éclats, pour fabriquer, et rend 80 % de l’or dépensé dessus.')); const h = E_('div', 'onglets'); for (const r of [1, 2, 3]) { const L = S.filter((o) => o.r === r), tous = L.length && L.every((o) => jeter.has(o.i)), b = E_('button', 'onglet', `${RARETES[r].n}s (${L.length})`); b.style.color = RARETES[r].c; b.setAttribute('aria-pressed', !!tous); b.disabled = !L.length; b.onclick = () => { for (const o of L) tous ? jeter.delete(o.i) : jeter.add(o.i); majForge(1); }; h.append(b); } Z.append(h);
  const b = E_('button', 'cadre dore ombre large'); b.innerHTML = jeter.size ? `Recycler ${jeter.size} objet${jeter.size > 1 ? 's' : ''} : ${monnaie.ec}${tot.ec} ${monnaie.or}${ne(tot.or)}` : 'Touche les objets à recycler'; b.disabled = !jeter.size; b.onclick = () => { for (const o of S) if (jeter.has(o.i)) { jette(o); compte('recycle'); } jeter.clear(); sauve(); Son.fx('brise', { fixe: 1, v: .7 }); majForge(1); parle('Bien. Ça fera de très bons éclats.'); }; Z.append(b);
  const G = E_('div', 'grilleO'); for (const o of S) { const q = E_('button', 'caseO' + (jeter.has(o.i) ? ' sel' : '')); q.append(iconeObj(o)); q.onclick = () => { jeter.has(o.i) ? jeter.delete(o.i) : jeter.add(o.i); majForge(1); }; G.append(q); } Z.append(G); if (!S.length) Z.append(E_('p', 'sousT', 'Rien à recycler : tout est porté ou verrouillé.'));
  const a = E_('button', 'onglet auto', ['Recyclage automatique : non', 'Recyclage automatique : communs inutiles', 'Recyclage automatique : communs et rares inutiles'][etat.ar || 0]); a.setAttribute('aria-pressed', !!etat.ar); a.onclick = () => { etat.ar = ((etat.ar || 0) + 1) % 3; sauve(); majForge(1); }; Z.append(a);
}
function forgeF(Z) {
  const niv = Math.max(...etat.unites.map((u) => u.niv)), co = COUT_FAB.or(niv), L = E_('div', 'panos5'); for (const [p, q] of Object.entries(PANOPLIES)) { const b = E_('button'); b.setAttribute('aria-pressed', p === fabP); b.append(iconeObj({ k: fabK, p, r: 1, a: 0 })); const n = E_('span', '', q.n); n.style.color = q.c; b.append(n); b.onclick = () => { fabP = p; majForge(1); }; L.append(b); }
  const pa = E_('div', 'panoO'); pa.innerHTML = `<b style="color:${PANOPLIES[fabP].c}">${nomObj({ k: fabK, p: fabP })}, panoplie ${PANOPLIES[fabP].n}</b>${textePano(fabP, 4)}`; const h = E_('div', 'onglets'); for (const k of PLACES) { const b = E_('button', 'onglet', PLACE_N[k]); b.setAttribute('aria-pressed', k === fabK); b.onclick = () => { fabK = k; majForge(1); }; h.append(b); } const r = FAB_PITIE - (etat.fab || 0);
  const b = E_('button', 'cadre dore ombre large'); b.innerHTML = `Fabriquer <span class="mon">${monnaie.ec}${COUT_FAB.ec}</span><span class="mon">${monnaie.or}${ne(co)}</span>`; b.disabled = etat.ec < COUT_FAB.ec || etat.or < co; b.onclick = () => { etat.ec -= COUT_FAB.ec; etat.or -= co; const o = fabrique(etat, fabP, fabK); etat.sac.push(o); compte('fab'); sauve(); Son.fx(o.r >= 4 ? 'revele_heros' : 'evolution', { fixe: 1 }); secousse = 9; if (menuA[0]) menuA[0].joue('attaque', .7); majForge(1); voirObjet(o, () => majForge(1)); };
  Z.append(h, L, pa, b, E_('p', 'sousT', `Légendaire garanti dans ${r} essai${r > 1 ? 's' : ''} au plus. Niveau ${niv}, celui de ton meilleur héros. Rare 55 %, épique 35 %, légendaire 9 %, mythique 1 %.`)); if (etat.ec < COUT_FAB.ec) Z.append(E_('small', 'centre', `Il manque ${COUT_FAB.ec - etat.ec} éclats : recycle des objets.`));
}
