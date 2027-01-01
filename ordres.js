// Karapas : ce que le joueur lit et decide pendant un combat. Intentions des ennemis, degats a venir, ordres, bilan.

// ---------------------------------------------------------------- les intentions : chaque ennemi annonce son coup, et s'y tient
function choixDuel(m, L) { const F = L.filter((h) => expose(h, L)), T = F.filter(estTank); return L.find((h) => h.rug) || (T.length && R() < .6 ? T[0] : (R() < .75 ? F : L).sort((x, y) => avantage(m.e, y.e) - avantage(m.e, x.e) || R() - .5)[0]); }
function visees() { const b = bat, L = vivants(b.H); for (const m of b.M) m.vis = m.pv > 0 && !m.boss && L.length ? b.arene ? choixDuel(m, L) : m.proie || viseQui(m, L) : null; }
const cibleDe = (m, L) => { const r = L.find((h) => h.rug); if (r) return r; return b_ok(m.proie) || b_ok(m.vis) || (bat.arene ? choixDuel(m, L) : viseQui(m, L)); }, b_ok = (h) => h?.pv > 0 ? h : null;
function planDe(m) {   // { t, L : [[heros, force]], n : nombre de coups }
  const L = vivants(bat.H); if (m.pv <= 0 || !L.length) return null; if (m.gele > 0) return { t: 'gel', L: [] };
  if (m.charge0) { if (m.etourdi) return { t: 'etourdi', L: [] }; if (((m.tc || 0) + 1) % 3 === 2) return { t: 'prepare', L: [] }; if (m.charge) { if (m.meca === 'marque') { const C = L.filter((h) => h.marque), sauf = C.length && C.every((h) => h.garde); return { t: 'grand', L: L.map((h) => [h, sauf ? 0 : (h.marque ? m.force : 0) + (C.length - (h.marque ? 1 : 0)) * m.force * CHARGE.souffle / 2.4]) }; } return { t: 'grand', L: L.map((h) => [h, m.force]) }; } }
  if (m.boss) return { t: 'zone', L: L.map((h) => [h, .62]) }; if ((bat.arene || m.reflet) && m.fu >= 100) return { t: 'grand', L: L.map((h) => [h, ultK(m) * .8]) };
  if (!m.u && genreE(m) === 'soin' && blesseE(vivants(bat.M))) return { t: 'soin', L: [] }; if (m.mage) return { t: 'ligne', L: ligneMage(L).map((h) => [h, ZONE_L]) }; const c = cibleDe(m, L); return { t: 'coup', L: c ? [[c, m.demi ? VIF_K * 2 : 1]] : [], c };
}
const coupSur = (m, h, k, L) => degatsE(m, h, k) * capMul(m, h) * prisK(h, L) * infligeK(m) * (bat.garde[0] ? .5 : 1) * (h.garde ? .5 : 1);
function prevoit() {   // range sur chaque ennemi ce qu'il va faire, et sur chaque heros ce qu'il va prendre
  const b = bat, L = vivants(b.H); for (const h of b.H) h.perd = 0; for (const m of b.M) { m.plan = b.tour ? planDe(m) : null; if (!m.plan) continue; let s = 0; for (const [h, k] of m.plan.L) { const v = coupSur(m, h, k, L); h.perd += v; s = Math.max(s, v); } m.plan.v = Math.round(s); } for (const h of L) h.perd = Math.max(0, h.perd - (h.bou || 0));
}
const abr = (n) => n >= 1e4 ? Math.round(n / 1000) + 'k' : n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : String(Math.round(n));
function miniV(h) { if (h.mini) return h.mini; const c = document.createElement('canvas'); c.width = c.height = 22; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(h.u && !h.bete ? visage(h.s, 40, FOND[h.e]) : visageB(h.s, 22, FOND[h.e]), 0, 0, 22, 22); return h.mini = c; }
function dessineIntentions(b) {
  if (!b.tour || b.noirV > .3 || !icoM) return; for (const m of b.M) { const p = m.plan; if (!p || m.pv <= 0 || m.alpha < .5) continue; const etats = Object.keys(m.ets || {}).length && !m.boss, bar = Math.round(m.boss ? 100 : m.y - m.h * (m.gros || 1) - 12), ico = (k, x, y, n = 20) => g.drawImage(icoM, k % 6 * 24, (k / 6 | 0) * 24, 24, 24, x, y, n, n);
    if (m.trait && !m.boss) ico(TRAITS[m.trait].i, Math.round(m.x - 25 - 23), bar - 9, 22);
    if (m.boss && p.t !== 'zone') continue; const T = { coup: ROLE_I[genreE(m) === 'assassin' ? 'assassin' : 'degats'], ligne: ROLE_I.mage, soin: ROLE_I.soin, grand: ROLE_I.brute, zone: ROLE_I.brute }[p.t], num = p.v ? abr(p.v) : '', qui = p.t === 'coup' && p.c ? miniV(p.c) : null; if (!T) continue;
    const w = 24 + (qui ? 23 : 0) + (num ? 8 + num.length * 8 : 0), x = Math.round(Math.max(4, Math.min(W - w - 4, (m.boss ? W / 2 : m.x) - w / 2))), y = Math.max(m.boss ? 0 : 62, m.boss ? 120 : bar - 28 - (etats ? 19 : 0)); g.fillStyle = '#1a0c12'; g.fillRect(x - 2, y - 2, w + 4, 26); g.fillStyle = p.t === 'soin' ? '#1c5c30' : p.t === 'coup' && genreE(m) === 'assassin' ? '#5c2488' : '#5a1c28'; g.fillRect(x, y, w, 22); ico(T, x + 1, y + 1); if (qui) g.drawImage(qui, x + 23, y); if (num) texte(num, x + w - 4 - num.length * 4, y + 17, 15, p.c?.garde || b.garde[0] ? '#9af4ff' : '#ffe0c0'); }
}

// ---------------------------------------------------------------- les ordres
function plusOrdre(v, h) { const b = bat; if (!b || b.arene || b.chasse || h?.cote) return; const a = b.ord || 0; b.ord = Math.min(100, a + v); if (a < 100 && b.ord >= 100) { Son.fx('sceau', { r: 1.3, fixe: 1, v: .7 }); } majCartes(); }
function peintOrdre() { const b = bat, B = $('ordre'); B.hidden = !b || !!b.arene || !!b.chasse; if (B.hidden) { $('choixO').hidden = true; return; } const ok = (b.ord || 0) >= 100; B.classList.toggle('pret', ok && b.tour); B.querySelector('i').style.transform = `scaleX(${(b.ord || 0) / 100})`; B.querySelector('b').textContent = ok ? 'Donner un ordre' : 'Ordre'; if (!ok || !b.tour) $('choixO').hidden = true; }
function ouvreOrdres() {
  const b = bat, Z = $('choixO'); if (!b?.tour || (b.ord || 0) < 100) { if (b) dire('L’ordre se remplit avec les étincelles, les combinaisons, les charges brisées et la Garde.'); return; } if (!Z.hidden) { Z.hidden = true; return; } Z.textContent = ''; Son.fx('valide', { fixe: 1, v: .6 });
  for (const k in ORDRES) { const O = ORDRES[k], q = E_('button', 'cadre choixB ' + k); q.innerHTML = `${icoK(O.i, 'moy')}<b>${O.n}</b><small>${fin_(O.t)}</small>`; q.onclick = () => donneOrdre(k); Z.append(q); } Z.hidden = false;
}
$('ordre').onclick = ouvreOrdres; $('finBi').onclick = voirBilan;
async function donneOrdre(k, auto) {
  const b = bat, j = b?.j; if (!b?.tour || (b.ord || 0) < 100 || b.H.some((h) => h.occupe) || b.enOrdre) return; b.ord = 0; b.enOrdre = 1; $('choixO').hidden = true; compte('ordre'); const L = vivants(b.H).filter((h) => !h.vole), ok = () => bat?.j === j; b.cri = { l: 0, t: ORDRES[k].n + ' !' }; Son.fx('fureur', { r: 1.1, fixe: 1 }); majCartes();
  if (k === 'rempart') { b.garde[0] = 1; for (const h of L) { h.bou = Math.max(h.bou || 0, Math.round(h.max * REMPART_B)); h.ets = {}; anneaux.push({ x: h.x, y: h.y - 60, r: 52, l: 0, d: .6, e: 'eau', k: 1 }); } Son.fx('garde', { fixe: 1 }); await attend(.35); }
  if (k === 'elan') { for (const [i, h] of L.entries()) { plusFu(h, ELAN_V); for (let q = 0; q < 2; q++) fxa(.2, () => eclair(h.x + al(-30, 30), h.y - 190, h.x, h.y - 50, EL.foudre, .8), -i * .05 - q * .08); mot('+Fureur', h, '#fff08c'); } Son.fx('coup_foudre', { fixe: 1 }); await attend(.45); }
  if (k === 'assaut') {
    const c = b.M.find((m) => m.pv > 0 && m.vise) || chargeur() || [...vivants(b.M)].sort((x, y) => (y.trait === 'protege') - (x.trait === 'protege') || (y.geant || 0) - (x.geant || 0) || x.pv - y.pv)[0]; if (c) { L.forEach((h) => { h.occupe = true; }); b.noir = .4; await attend(.18); if (!ok()) return; const sens = 1, n = L.length;
      await Promise.all(L.map((h, i) => { const a = (i - (n - 1) / 2), x = Math.max(36, Math.min(W - 36, c.x - (c.boss ? 90 : 62) - Math.abs(a) * 9)), y = c.y - 40 + a * 24; return attend(i * .035).then(() => vers(h, { x, y }, .2)); })); if (!ok()) return; Son.fx('elan', { fixe: 1 }); L.forEach((h) => h.joue('attaque', .55)); await attend(.2); if (!ok()) return; secousse = 18; arret = .12; Son.fx('deluge', { fixe: 1 });
      for (const [i, h] of L.entries()) { const C = EL[h.fx]; fxa(.34, (q) => croissant(c.x, mil(c), 54 + i * 9, i * 1.05 + q * 1.8, 2, 17 * (1 - q * .7), C), -i * .02); if (c.pv > 0) { const v = degatsE(h, c, ASSAUT_K * forceAt(h.u)) * capMul(h, c) * prisK(c, vivants(b.M)) * infligeK(h) * traitK(c, vivants(b.M), 1, 1); blesse(c, v, h.fx, true, 0, false, h); if (c.charge && c.meca === 'sceaux') sceau(c, h); } await attend(.05); if (!ok()) return; }
      onde(c.x, c.y, 'lumiere', 170, .6); b.noir = 0; await attend(.25); if (!ok()) return; await Promise.all(L.map((h) => vers(h, { x: h.hx, y: h.hy }, .24))); if (!ok()) return; L.forEach((h) => { h.occupe = false; }); }
  }
  b.enOrdre = 0; majCartes(); if (b.tour) { consigne(); if (!auto || !vivants(b.M).length) finAction(); }
}
function autoOrdre() {   // le mode auto donne aussi ses ordres
  const b = bat; if (!b?.tour || b.arene || b.chasse || (b.ord || 0) < 100) return null; prevoit(); const L = vivants(b.H), S = L.reduce((a, h) => a + h.pv, 0), M = L.reduce((a, h) => a + h.max, 0), g_ = chargeur(), ch = g_?.charge && ['charge', 'bulle'].includes(g_.meca), f = ch ? L.filter((h) => !h.vole).reduce((a, h) => a + (g_.meca === 'bulle' ? 2 : degats(h, g_, 1.5)), 0) : 0;
  return choixOrdre({ prevu: L.reduce((a, h) => a + Math.min(h.pv, h.perd), 0) / M, mortel: L.some((h) => h.perd >= h.pv), charge: ch, briserait: ch && f >= (g_.charge.seuil - g_.charge.fait) * .9, boss: b.M.some((m) => m.pv > 0 && (m.boss || m.geant)), fu: L.reduce((a, h) => a + h.fu, 0) / L.length, dernier: b.vague === b.nb - 1 && S > 0 });
}

// ---------------------------------------------------------------- le bilan : qui a fait quoi
let bilan_ = null; const noteBilan = (b) => { bilan_ = b.H.map((h) => ({ u: h.u, d: Math.round(h.bD || 0), s: Math.round(h.bS || 0), p: Math.round(h.bP || 0) })); };
async function voirBilan() {
  const P = pop('Bilan du combat'), L = bilan_ || [], C = E_('div', 'bilanL'), mx = Object.fromEntries(['d', 's', 'p'].map((k) => [k, Math.max(1, ...L.map((x) => x[k]))])), to = Object.fromEntries(['d', 's', 'p'].map((k) => [k, Math.max(1, L.reduce((a, x) => a + x[k], 0))])); P.insertAdjacentHTML('beforeend', `<div class="bilT"><span>${icoK(ROLE_I.degats, 'mini')}Dégâts</span><span>${icoK(ROLE_I.soin, 'mini')}Soins</span><span>${icoK(ROLE_I.tank, 'mini')}Encaissés</span></div>`); P.append(C);
  for (const x of [...L].sort((a, b) => b.d - a.d)) { const D = E_('div', 'bilH'), v = await portrait(x.u, 44); D.append(v); const B = E_('div', 'bilB'); B.innerHTML = `<b>${UNITES[x.u.id].n}</b>` + [['d', '#ff7a4c'], ['s', '#5ce07a'], ['p', '#6cb4ff']].map(([k, c]) => `<span class="bilR${x[k] ? '' : ' nul'}"><i style="transform:scaleX(${x[k] / mx[k]});background:${c}"></i><em class="${x[k] === mx[k] && x[k] > 1 ? 'top' : ''}">${abr(x[k])} · ${Math.round(x[k] / to[k] * 100)} %</em></span>`).join(''); D.append(B); C.append(D); } boutonP(P, 'Fermer', fermePop, 'dore');
}

// ---------------------------------------------------------------- qui est cet ennemi, en une phrase
const ACTION_E = { assassin: 'vise l’arrière et les soigneurs', mage: 'touche toute une ligne', soin: 'soigne les siens à chaque tour', tank: 'solide, frappe un seul héros', brute: 'frappe un seul héros' };
const infoE = (m) => m.trait ? `${m.n}, ${TRAITS[m.trait].n.toLowerCase()} : ${TRAITS[m.trait].t}. ${TRAITS[m.trait].c}` : m.boss ? `${m.n}, ${BOSS[m.id].t}.` : `${m.n} : ${m.reflet ? 'il a tes sorts, et sa Fureur.' : ACTION_E[genreE(m)] + '.'}`;
