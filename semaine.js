// Karapas : l'ecran des pactes et celui du defi de la semaine
// ---------------------------------------------------------------- les pactes, avant de partir en Expedition
const pacE = () => (etat.pacte ||= []).filter((k) => PACTES[k]), audDe = (L) => `${audace(L)}/${AUD_MAX}`;
function pactesH(Z) {
  const L = pacE(), a = audace(L), D = E_('div', 'pacB'), t = E_('button', 'ligneA pacT'); t.innerHTML = `${icoH('crane', 'moy')}<span class="txt"><b>${a ? `Pactes : ${a} d’audace` : 'Signer un pacte ?'}</b><small>${a ? `Or, expérience et essences +${Math.round((audaceK(L) - 1) * 100)} %, ${butinP(L).n} objets chez le gardien` : 'Choisis tes ennuis, et repars avec plus de butin.'}</small></span><em>${a ? 'Changer' : 'Voir'}</em>`; t.onclick = popPactes; D.append(t);
  if (L.length) { const c = E_('div', 'bens pacs'); for (const k of L) c.append(E_('span', '', PACTES[k].n)); D.append(c); } Z.append(D);
}
function popPactes() {
  const P = pop('Les pactes'), C = E_('div', 'corpsA'); P.append(C); const dit = () => {
    const L = pacE(), a = audace(L), b = butinP(L), pris = etat.audP || []; C.textContent = ''; const s = E_('div', 'duel'); s.innerHTML = `<span>Audace<b>${audDe(L)}</b></span><em class="dif juste audK">+${Math.round((audaceK(L) - 1) * 100)} %</em><span>Chez le gardien<b>${b.n} objets</b></span>`; C.append(s);
    for (const k in PACTES) { const p = PACTES[k], on = L.includes(k), q = E_('button', 'ligneA pacL' + (on ? ' on' : '')); q.innerHTML = `<span class="pts">${p.p}</span><span class="txt"><b>${p.n}</b><small>${p.t}</small></span>`; q.setAttribute('aria-pressed', on); q.onclick = () => { etat.pacte = on ? L.filter((x) => x !== k) : [...L, k]; sauve(); Son.fx('valide', { fixe: 1, v: .7 }); const y = C.scrollTop; dit(); C.scrollTop = y; }; C.append(q); }
    C.append(E_('p', 'grosT', 'Primes d’audace')); C.append(E_('small', 'centre', 'Une fois chacune : finis une expédition avec au moins cette audace.')); const g_ = E_('div', 'primA'); for (const [n, p] of PRIMES_A) { const ok = pris.includes(n); g_.insertAdjacentHTML('beforeend', `<span class="${ok ? 'ok' : a >= n ? 'vise' : ''}"><b>${n}</b>${ok ? '✓' : primeH(p)}${!ok && p.min ? `<i class="ob q${p.min} petit" style="--c:0;--r:4"></i>` : ''}</span>`); } C.append(g_);
  }; dit(); boutonP(P, 'C’est signé', () => { fermePop(); majExp(); }, 'dore');
}
// a la fin d'une expedition reussie : les primes d'audace jamais prises
function primesAud(a, niv) { const L = PRIMES_A.filter(([n]) => a >= n && !(etat.audP ||= []).includes(n)), o = [], cr0 = {}; for (const [n, p] of L) { etat.audP.push(n); paie(p); for (const k of ['cr', 'es', 'ec']) if (p[k]) cr0[k] = (cr0[k] || 0) + p[k]; if (p.min) o.push(...butin(etat, { niv, min: p.min })); } return { L, o, cr0 }; }

// ---------------------------------------------------------------- le defi de la semaine
function semE() {
  const w = semaineDe(); if (etat.sem?.w !== w) { const a = etat.sem; etat.sem = { w, p: Array(6).fill(null), cap: null, m: 0, t: 0, T: {}, vu: 0, av: a?.m ? { m: a.m, r: classementS(a.w, etat.debut, { m: a.m, t: a.t }).findIndex((x) => x.moi) + 1 } : null }; }
  return etat.sem;
}
const pretsDe = (W) => { const L = W.H.map(prete); return { L, un: (id) => L.find((u) => u.id === id) }; }, rangS = (n) => n + (n === 1 ? 'er' : 'e');
async function majSem() {
  const Z = $('aS'), x = semE(), W = semaineDu(x.w), { L, un } = pretsDe(W), D = DEFIS[W.defi], j = finSemaine(x.w), moi = majSem.j = Symbol(); x.vu = 1; const A = E_('div'), E = x.p.filter(Boolean), n = Math.min(SEM_N, x.m + 1), fini = x.m >= SEM_N;
  const d = E_('div', 'defiA'); d.innerHTML = `${icoDefi(W.defi, 'moy')}<span class="txt"><b>${D.n}</b><small>${fin_(D.t)}</small><small class="cons">Toute la semaine. ${j > 1 ? `Encore ${j} jours` : 'Dernier jour'}.</small></span>`; A.append(d);
  const m = E_('div', 'marches'); for (const q of W.M) { const p = primeSem(q.n), b = E_('button', 'mar' + (q.n <= x.m ? ' ok' : q.n === n ? ' ici' : '')); b.style.setProperty('--h', q.n); b.innerHTML = `<b>${q.n === SEM_N ? icoH('crane', 'mini') : q.n}</b>`; b.setAttribute('aria-label', `Marche ${q.n}${q.n <= x.m ? ', franchie' : ''}`); b.onclick = () => { const P = pop(`Marche ${q.n}`), g_ = E_('div', 'gainsC'); P.append(E_('p', '', q.n <= x.m ? `Franchie en ${x.T[q.n]} tours. Moins de tours, meilleur classement.` : q.n === n ? 'C’est la prochaine.' : 'Franchis d’abord les précédentes.')); g_.innerHTML = primeH(p) + (p.min ? `<i class="ob q${p.min} petit" style="--c:0;--r:4"></i>` : ''); if (q.n > x.m) P.append(g_); if (q.n <= x.m && E.length) boutonP(P, 'Refaire', () => { fermePop(); avantS(q.n); }, 'dore'); boutonP(P, 'Fermer', fermePop); }; m.append(b); } A.append(m);
  A.append(E_('p', 'grosT', `Choisis six héros (${E.length}/6)`)); const g_ = E_('div', 'voeuG pretG'); A.append(g_); for (const u of L) { const on = x.p.includes(u.id), b = E_('button', 'cadre' + (on ? ' on' : '')); b.append(await portrait(u, 52)); b.insertAdjacentHTML('beforeend', `<b>${UNITES[u.id].n}</b>${icoRole(typeDe(u.id), 'mR')}${on ? '<i class="coche">✓</i>' : ''}`); b.setAttribute('aria-pressed', on); b.onclick = () => ficheP(u); g_.append(b); } if (majSem.j !== moi || ecran !== 'arene') return;
  A.append(E_('small', 'centre', `Tous au niveau ${SEM_NIV}, ${SEM_S} étoiles, pour toi comme pour les autres. Touche un héros pour lire ses sorts.`));
  const go = E_('button', 'cadre dore ombre large', fini ? 'Tout est franchi' : E.length < 6 ? `Encore ${6 - E.length} à choisir` : `Marche ${n}`); go.disabled = fini || E.length < 6; go.onclick = () => avantS(n); A.append(go);
  const C = classementS(x.w, etat.debut, { m: x.m, t: x.t }), k = C.findIndex((q) => q.moi); A.append(E_('p', 'sousT', `Tu es ${rangS(k + 1)} sur ${C.length}${x.av ? `. La semaine passée : ${x.av.m} marches, ${rangS(x.av.r)}` : ''}.`)); const li = E_('div', 'rangsT'); C.forEach((q, i) => { if (i > 2 && Math.abs(i - k) > 2) return; const l = E_('div', 'rg' + (q.moi ? ' moi' : '')); l.style.gridTemplateColumns = '34px 1fr auto'; l.append(E_('span', '', i + 1), E_('b', '', q.n), E_('em', '', q.m ? `${q.m} marche${q.m > 1 ? 's' : ''}, ${q.t} tours` : '–')); li.append(l); }); A.append(li);
  const y = $('e_arene').scrollTop; Z.textContent = ''; Z.append(...A.childNodes); $('e_arene').scrollTop = y; taille();
}
function ficheP(u) {   // un heros prete : ses sorts, et le prendre ou non
  const x = semE(), on = x.p.includes(u.id), plein = x.p.filter(Boolean).length >= 6, P = pop(UNITES[u.id].n), Z = E_('div', 'sortsP'); Z.innerHTML = `<p class="roleF">${icoRole(typeDe(u.id), 'mini')}<b>${TYPES[typeDe(u.id)].n}</b> · ${resumeDe(u.id)}</p>${sortsH(u)}`; P.append(Z);
  const b = boutonP(P, on ? 'Le retirer' : plein ? 'Tu en as déjà six' : 'Le prendre', () => { if (on) x.p[x.p.indexOf(u.id)] = null; else { const av = ['tank', 'degats', 'brute'].includes(typeDe(u.id)), i = (av ? [1, 0, 2, 4, 3, 5] : [4, 3, 5, 1, 0, 2]).find((q) => !x.p[q]); x.p[i] = u.id; } sauve(); Son.fx('valide', { fixe: 1 }); fermePop(); majSem(); }, on ? '' : 'dore'); b.disabled = plein && !on; boutonP(P, 'Fermer', fermePop);
}
function avantS(n) {
  const x = semE(), W = semaineDu(x.w), pr = pretsDe(W), q = W.M[n - 1]; ongletA = 'sem'; avant({ cle: 'sem', sem: { deck: x, ...pr }, titre: `Marche ${n}`, sous: `Défi de la semaine, niveau ${SEM_NIV}`, V: q.v, force: Math.round(puisEquipe(x.p.filter(Boolean).map(pr.un)) * forceSem(n, W) / 7), defi: W.defi, retour: () => va('arene'), go: () => lanceSem(n) });
}
function lanceSem(n) {
  const x = semE(), W = semaineDu(x.w), pr = pretsDe(W), q = W.M[n - 1], places = {}; x.p.forEach((id, i) => { if (id) places[id] = i; });
  lanceCombat({ equipe: x.p.filter(Boolean).map(pr.un), places, cap: capDeck({ unites: pr.L }, x), defi: W.defi, vagues: q.v.map((v) => v.map((m) => ennemi(m, SEM_NIV, { force: forceSem(n, W) }))), bg: q.bg, titre: `Semaine, marche ${n}`, fin(ok, b) {
    const neuf = ok && n === x.m + 1, p = primeSem(n); let L = [], mot_ = ''; if (ok) { const av = x.T[n]; x.T[n] = Math.min(av || 99, b.nT); x.t = Object.values(x.T).reduce((a, v) => a + v, 0); if (av && b.nT < av) mot_ = ` ${av - b.nT} tour${av - b.nT > 1 ? 's' : ''} de gagné${av - b.nT > 1 ? 's' : ''}.`; } const niv = Math.max(...etat.unites.map((u) => u.niv)); if (neuf) { x.m = n; if (p.es) paie({ es: p.es }); if (p.min) L = butin(etat, { niv, min: p.min }); }
    const C = classementS(x.w, etat.debut, { m: x.m, t: x.t }), k = C.findIndex((y) => y.moi) + 1; ongletA = 'sem'; finEcran(ok, ok ? `Marche ${n} franchie en ${b.nT} tours.${mot_} Tu es ${rangS(k)} sur ${C.length}.` : 'Essaie d’autres héros, d’autres places ou un autre capitaine. Les essais sont illimités.', gains(ok, niv, { cr: neuf ? p.cr : 0, ec: neuf ? p.ec || 0 : 0 }), { objets: L, rejoue: ok ? null : () => lanceSem(n), retour: 'arene', suivant: neuf && n < SEM_N ? () => { va('arene').then(() => avantS(n + 1)); } : null, nSuivant: `Marche ${n + 1}`, seul: 0 });
  } });
}
