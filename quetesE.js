// Karapas : les ecrans de la quete personnelle et du Serment
const CONS_B = { vite: 'Il faut frapper fort : amène des héros de dégâts.', fureurs: 'Il faut durer : un tank ou un soigneur.', tient: 'Un tank et un soigneur font merveille.', tous: 'Garde-les en vie : un tank, un soigneur.', combos: 'Il faut durer, avec des éléments différents.' };
const POIDS_B = (k, t) => (k === 'vite' ? { degats: 1, assassin: .85, mage: .8, soutien: .8, brute: .7, soin: .45, tank: .35 } : { tank: 1, soin: .95, soutien: .65, degats: .5, mage: .5, assassin: .45, brute: .5 })[t] || .5;
function compagnons(u, k) {   // les deux derniers choisis, sinon les deux qui vont le mieux avec le but
  const c = (etat.quE || {})[u.id]; if (c?.length === 2 && c.every((id) => unite(id) && id !== u.id)) return c; const b = QUETES_H[u.id][k].but[0], e = formeDe(u).e; return etat.unites.filter((x) => x !== u).map((x) => [puissance(x) * POIDS_B(b, typeDe(x.id)) * (b === 'combos' && formeDe(x).e !== e ? 1.25 : 1), x.id]).sort((x, y) => y[0] - x[0]).slice(0, 2).map((x) => x[1]);
}
const alerteQ = (u) => quPrete(etat, u) && u.niv >= Q_NIV[quDe(etat, u.id)] - 2;
const versSorts = (u) => va('equipe').then(() => { ongletH = 'sorts'; return ouvreFiche(u.id); });
function blocQuete(Z, u) {   // en tete de l'onglet Sorts
  const Q = QUETES_H[u.id]; if (!Q) return; const f = quDe(etat, u.id), D = E_('div', 'quB'); D.append(E_('b', 'quT', 'Sa quête')); const L = E_('div', 'quL'); D.append(L);
  Q.forEach((q, k) => { const fini = k < f, la = k === f && u.s >= Q_ET[k], b = E_('button', 'quE' + (fini ? ' fini' : la ? ' la' : ' clos')); b.innerHTML = `${icoH(fini ? 'etoile' : la ? 'quete' : 'cadenas', 'moy')}<span class="txt"><b>${fini || la ? q.n : k === f ? `À ${Q_ET[k]} étoiles` : 'La suite'}</b><small>${fini ? 'Finie. Toucher pour la relire' : la ? `${BUTS[q.but[0]].n(q.but[1])} · niveau ${Q_NIV[k]}` : k ? 'Au bout : son Serment' : 'Sa première histoire'}</small></span>`; b.disabled = !fini && !la; b.onclick = () => fini ? relitQuete(u, k) : apercuQuete(u, k); L.append(b); });
  if (f >= 2) { D.append(E_('b', 'quT', 'Son Serment')); const S = E_('div', 'serL'); for (const k of ['f', 'a']) { const [n, t] = TRANSFO[u.id][k], b = E_('button', 'serE'); b.setAttribute('aria-pressed', u.ser === k); b.innerHTML = `<small class="serK">${k === 'f' ? 'Sa Fureur' : 'Son attaque'}</small><b>${n}</b><small>${fin_(t)}</small>`; b.onclick = () => { if (u.ser === k) return; u.ser = k; sauve(); Son.fx('valide', { fixe: 1 }); majFiche(); }; S.append(b); } D.append(S, E_('small', 'centre', 'Il le garde partout, dans tous les combats. Tu peux changer quand tu veux.')); }
  Z.append(D);
}
async function relitQuete(u, k) { const q = QUETES_H[u.id][k]; await raconte([...q.L, ...q.R], q.bg); versSorts(u); }
async function apercuQuete(u, k, choix = compagnons(u, k), place = 0) {
  const q = QUETES_H[u.id][k], [b, n] = q.but, P = pop(q.n), moi = apercuQuete.j = Symbol(), vrai = () => apercuQuete.j === moi && !$('pop').hidden; P.append(E_('small', '', `La quête de ${UNITES[u.id].n} · niveau ${Q_NIV[k]}`)); const C = E_('div', 'corpsA'); P.append(C);
  const r = E_('div', 'rang'), a = E_('button', 'cadre ombre', 'Retour'), go = E_('button', 'cadre dore ombre', 'Combattre'); a.onclick = fermePop; r.append(a, go); P.append(r); go.disabled = choix.length < 2;
  const d = E_('div', 'defiA'); d.innerHTML = `${icoH('quete', 'moy')}<span class="txt"><b>${BUTS[b].n(n)}</b><small>${fin_(BUTS[b].t)}</small><small class="cons">${fin_(CONS_B[b])}</small></span>`; C.append(d);
  const E = [u, ...choix.map(unite)], pu = E.reduce((s, x) => s + puissance(x), 0), f = Math.round(conseil(Q_NIV[k]) / 2), [cl, t] = jaugeP(pu, f), j = E_('div', 'duel'); j.innerHTML = `<span>À vous trois<b>${ne(pu)}</b></span><em class="dif ${cl}">${t}</em><span>Conseillée<b>${ne(f)}</b></span>`; C.append(j);
  const T = E_('div', 'quTrio'); for (const [i, x] of E.entries()) { const c = E_('button', 'quM' + (i && i - 1 === place ? ' sel' : '')); c.append(await portrait(x, 58)); c.insertAdjacentHTML('beforeend', `${icoRole(typeDe(x.id), 'mR')}<small>${UNITES[x.id].n}</small>`); if (!i) { c.disabled = true; c.insertAdjacentHTML('beforeend', icoK(ICO_CAP, 'capt')); } else c.onclick = () => apercuQuete(u, k, choix, i - 1); T.append(c); } if (!vrai()) return; C.append(T, E_('small', 'centre', 'Touche un compagnon, puis celui qui prend sa place.'));
  const G = E_('div', 'quG'), L = etat.unites.filter((x) => x !== u).sort((x, y) => puissance(y) - puissance(x)); C.append(G); const { D: V } = await rangeeEnnemis(q.V); if (!vrai()) return; C.append(V);
  C.insertAdjacentHTML('beforeend', `<p class="prime">Récompense : ${Q_CR[k]} <i class="gem"></i>${k ? ', et son Serment' : (u.lien || 0) < LIEN_MAX ? ', +1 Lien' : `, 20 ${icoK(ROLE_I.souv, 'mini')}`}</p>`);
  go.onclick = () => { fermePop(); (etat.quE ||= {})[u.id] = choix; sauve(); lanceQuete(u, k, choix); };
  for (const x of L) { const c = E_('button', 'quC' + (choix.includes(x.id) ? ' pris' : '')), p = await portrait(x, 44); if (!vrai()) return; c.append(p); c.insertAdjacentHTML('beforeend', `${icoRole(typeDe(x.id), 'mR')}<small>${x.niv}</small>`); c.setAttribute('aria-label', `${UNITES[x.id].n}, niveau ${x.niv}`); c.onclick = () => { const N = [...choix], o = N.indexOf(x.id); if (o >= 0) { if (o === place) return; [N[0], N[1]] = [N[1], N[0]]; } else N[place] = x.id; const y = G.scrollLeft; Son.fx('valide', { fixe: 1, v: .6 }); apercuQuete(u, k, N, place ? 0 : 1).then(() => { const g_ = $('pop').querySelector('.quG'); if (g_) g_.scrollLeft = y; }); }; G.append(c); }
}
async function lanceQuete(u, k, choix, relance) {
  const q = QUETES_H[u.id][k], E = [u, ...choix.map(unite)]; if (!relance) await raconte(q.L, q.bg);
  lanceCombat({ equipe: E, cap: u.id, vagues: vaguesQuete(u.id, k), bg: q.bg, titre: q.n, but: q.but, async fin(ok) {
    let g_q = null; if (ok) { compte('quete'); g_q = gagneQuete(etat, u); } const g_ = gains(ok, Q_NIV[k], { cr: 0, E }); g_.cr = g_q?.cr || 0; sauve(); if (ok) await raconte(q.R, q.bg);
    finEcran(ok, ok ? k ? `${UNITES[u.id].n} a fini sa quête. Choisis son Serment : un de ses sorts change pour toujours.` : `${UNITES[u.id].n} te fait confiance${g_q.lien ? ' : +1 Lien' : ''}.` : `But manqué. ${CONS_B[q.but[0]]}`, g_, { titre: ok ? 'Quête finie !' : 'Pas cette fois', souv: g_q?.souv || 0, rejoue: ok ? null : () => lanceQuete(u, k, choix, 1), vers_: () => versSorts(u) });
  } });
}
