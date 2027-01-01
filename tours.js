// Karapas : l'ecran des capitaines, des combinaisons et des six tours par element
const signeC = (k) => COMBOS[k].p.map(pastille).join('');
const ligneCap = (id) => { const [n, t] = regleCap(id); return `${icoK(ICO_CAP, 'moy')}<span class="txt"><b>Capitaine : ${UNITES[id].n}</b><small><u>${n}</u> ${t}</small></span><em>Changer</em>`; };
async function choixCap(d, suite, U_ = unite) {   // qui mene l'equipe : une regle par heros, valable pour tous
  const P = pop('Le capitaine'), C = E_('div', 'corpsA'); P.append(E_('small', '', 'Sa règle vaut pour toute l’équipe tant qu’il est debout.'), C); boutonP(P, 'Retour', suite);
  for (const id of d.p.filter(Boolean)) { const u = U_(id), [n, t] = regleCap(id), b = E_('button', 'ligneA capL' + (d.cap === id ? ' on' : '')); b.append(await portrait(u, 44)); b.insertAdjacentHTML('beforeend', `<span class="txt"><b>${UNITES[id].n} : ${n}</b><small>${t}</small></span>${d.cap === id ? icoK(ICO_CAP, '') : ''}`); b.onclick = () => { d.cap = id; sauve(); Son.fx('valide', { fixe: 1 }); suite(); }; C.append(b); }
}
function majCap() { const d = deckA(), id = capDeck(etat, d), b = $('capA'); b.hidden = !id || !!compo || ongletE !== 'syn'; if (id) b.innerHTML = ligneCap(id); b.onclick = () => choixCap(d, () => { fermePop(); majEquipe(); }); }
function combosH(E) { const A = combosDe(E), L = [...A, ...Object.keys(COMBOS).filter((k) => !A.includes(k))]; return `<p class="aideCb">${icoK(ICO_COMBO, 'moy')}<span>Chaque Fureur laisse un état. Si <b>deux héros différents</b> posent deux états qui vont ensemble sur le même ennemi, ils explosent.</span></p>${L.map((k) => `<div class="syn cb ${A.includes(k) ? 'on' : ''}"><span class="cbP">${signeC(k)}</span><span><b>${COMBOS[k].n}</b><small>${COMBOS[k].t[0].toUpperCase() + COMBOS[k].t.slice(1)}.</small></span></div>`).join('')}`; }

// ---------------------------------------------------------------- les tours : la grande, et une par element
let elT = null; const etE = (e) => etat.tourE?.[e] || 0;
function choixTour() {
  const L = E_('div', 'elsS elsT'), g_ = E_('button', 'elS' + (elT ? '' : ' on')); g_.innerHTML = `${icoH('tour', '')}<small>${etat.tour}</small>`; g_.setAttribute('aria-label', 'La grande Tour'); g_.onclick = () => { elT = null; majTour(); }; L.append(g_);
  for (const x in ELEM) { const b = E_('button', 'elS' + (x === elT ? ' on' : '')); b.innerHTML = `<img alt="" src="${toileElem(x).toDataURL()}"><small>${etE(x)}</small>`; b.setAttribute('aria-label', `Tour ${DE_EL[x]}, étage ${etE(x)}`); b.setAttribute('aria-pressed', x === elT); b.onclick = () => { elT = x; majTour(); }; L.append(b); } return L;
}
const DE_EL = { feu: 'de Feu', eau: 'd’Eau', nature: 'de Nature', foudre: 'de Foudre', lumiere: 'de Lumière', ombre: 'd’Ombre' };
const equipeE = (e) => deckE(etat, e).p.map(unite).filter(Boolean);
async function majTourE(T) {
  const e = elT, E = equipeE(e), fini = etE(e) >= ETAGES_E, n = Math.min(ETAGES_E, etE(e) + 1), d = etageE(e, n), p = primeE(n), f = conseilE(d, E), pu = puisEquipe(E), [c, t] = jaugeP(pu, f), haut = E_('div', 'cadre etageNow'); haut.append(E_('b', 'ombre grosN', fini ? 'Sommet' : `Étage ${n}`)); const inf = E_('div'); inf.append(E_('b', '', fini ? 'Tour vaincue' : `Niveau ${d.niv}${n % 10 === 0 ? ', gardien' : n % 5 === 0 ? ', géant' : ''}`), E_('small', '', `Seuls tes alliés ${DE_EL[e]} peuvent entrer.`)); haut.append(inf); T.append(haut);
  const L = E_('div', 'rangE'); T.append(L); for (const u of E) { const s = E_('span', 'mC'); s.append(await portrait(u, 44)); s.insertAdjacentHTML('beforeend', icoRole(typeDe(u.id), 'mR')); if (elT !== e || !T.contains(L)) return; L.append(s); } for (let i = E.length; i < 6; i++) L.append(E_('span', 'mC vide_'));
  if (!E.length) { T.append(E_('p', 'sousT', `Tu n’as encore personne ${DE_EL[e]}. Invoque !`)); return; }
  if (!fini) { const g_ = E_('p', 'prime'); g_.innerHTML = `Récompense : ${p.cr} <i class="gem"></i>, matériaux ${DE_EL[e]}${p.lien ? ', <b class="lienT">+1 Lien</b>' : ''}`; const dT = E_('div', 'duel'); dT.innerHTML = `<span>Ta puissance<b>${ne(pu)}</b></span><em class="dif ${c}">${t}</em><span>Conseillée<b>${ne(f)}</b></span>`; const b = E_('button', 'cadre dore ombre large', 'Monter'); b.onclick = () => avantE(e, n); T.append(g_, dT, b); }
  T.append(E_('p', 'sousT', `Tous les 10 étages, un de tes alliés ${DE_EL[e]} gagne un niveau de Lien.${fini ? '' : ` Prochain : étage ${Math.ceil(n / 10) * 10}.`}`));
}
const conseilE = (d, E) => conseil(d.niv, d.f.force * .8 * Math.max(3, Math.min(6, E.length)) / 6);
function avantE(e, n) { const d = etageE(e, n); avant({ cle: 'te_' + e, el: e, titre: `Étage ${n}`, sous: `Tour ${DE_EL[e]}, niveau ${d.niv}`, V: d.v, force: conseilE(d, equipeE(e)), retour: versMode('tour'), go: () => lanceEtageE(e, n) }); }
function lanceEtageE(e, n = etE(e) + 1) {
  const d = etageE(e, n), dk = deckE(etat, e), E = equipeE(e), places = {}; dk.p.forEach((id, i) => { if (id) places[id] = i; }); elT = e; mode = 'tour';
  lanceCombat({ equipe: E, places, cap: dk.cap, vagues: d.v.map((v) => v.map((m) => ennemi(m, d.niv, d.f))), bg: d.bg, titre: `Tour ${DE_EL[e]}, étage ${n}`, fin(ok) {
    const neuf = ok && n === etE(e) + 1, p = primeE(n); let mats = [], lien = null; if (ok) compte('etage'); if (neuf) { (etat.tourE ||= {})[e] = n; mats = gainSanct(etat, e, p.p).map((x, k) => [e, k, x]).filter((x) => x[2]); if (p.lien) lien = gagneLien(etat, e); }
    mode = 'tour'; finEcran(ok, ok ? `Étage ${n} franchi.${lien ? ` ${UNITES[lien.id].n} passe au Lien ${lien.lien} !` : ''}` : 'Change les places ou le capitaine, ou fais monter tes alliés ' + DE_EL[e] + '.', gains(ok, d.niv, { cr: neuf ? p.cr : 0, E }), { mats, rejoue: ok ? null : () => lanceEtageE(e, n), retour: 'carte', suivant: ok && n < ETAGES_E ? () => lanceEtageE(e) : null, nSuivant: `Étage ${Math.min(ETAGES_E, n + 1)}`, boucleSuivant: true });
  } });
}
