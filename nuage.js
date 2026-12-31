// Karapas : la sauvegarde en ligne. La partie vit d'abord sur l'appareil ; chaque changement est envoye quelques secondes apres.
const Nuage = (() => {
  const CLN = 'karapas1_n', moi = Math.random().toString(36).slice(2); let ref = null, pret = false, vol = null, minut = 0, aFaire = null, etatN = 'local', change_ = 0, m = lis();
  function lis() { try { return JSON.parse(localStorage.getItem(CLN)) || { rev: null, sale: false }; } catch (e) { return { rev: null, sale: false }; } }
  function note() { try { localStorage.setItem(CLN, JSON.stringify(m)); } catch (e) { } dit(); }
  const entame = (e) => Object.keys(e.gagnes || {}).length > 0 || (e.unites || []).length > 3 || e.offert;
  const resume = (e) => ({ niv: Math.max(1, ...e.unites.map((u) => u.niv)), g: Object.keys(e.gagnes).length, u: e.unites.length, t: e.tour || 0 });
  function change() { m.sale = true; change_++; note(); clearTimeout(minut); if (window.Appli) { minut = setTimeout(() => Appli.garde(JSON.stringify(etat)), 1500); return; } minut = setTimeout(envoie, 3500); }
  async function envoie() {
    if (!ref || !pret || vol || !m.sale || aFaire) return; const n = change_, rev = moi + Date.now().toString(36); vol = rev;
    try { await ref.set({ rev, par: moi, maj: Date.now(), resume: resume(etat), partie: JSON.stringify(etat) }); m.rev = rev; m.sale = change_ !== n; etatN = 'ok'; } catch (e) { etatN = e?.code === 'quota_exceeded' || e?.code === 'invalid_argument' ? 'refus' : 'attente'; }
    vol = null; note(); if (m.sale && etatN !== 'refus') { clearTimeout(minut); minut = setTimeout(envoie, etatN === 'ok' ? 3500 : 20000); }
  }
  function recu(s) {
    if (s.metadata?.fromCache || s.metadata?.hasPendingWrites) return; pret = true; if (!s.exists) { etatN = 'ok'; dit(); if (entame(etat)) { m.sale = true; envoie(); } return; } const d = s.data(); if (d.par === moi || d.rev === m.rev || d.rev === vol) { etatN = 'ok'; dit(); if (m.sale) envoie(); return; }
    aFaire = d; if (ecran !== 'combat' && ecran !== 'recit') traite();
  }
  function lisPartie(d) { try { const e = JSON.parse(d.partie); return e?.v === 1 && e.unites?.length ? { ...DEPART(), ...e } : null; } catch (e) { return null; } }
  function adopte(d) { const e = lisPartie(d); aFaire = null; if (!e) return; etat = e; m = { rev: d.rev, sale: false }; nettoie(); try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (x) { } etatN = 'ok'; note(); $('conflit').hidden = true; va('accueil'); campAuRetour(); }
  function traite() {   // une autre version de la partie existe en ligne
    const d = aFaire; if (!d) return false; const e = lisPartie(d); if (!e) { aFaire = null; return false; } if (!m.sale || !entame(etat)) { adopte(d); return true; }
    const P = $('conflit'); P.textContent = ''; P.append(E_('h2', 'ombre', 'Deux parties'), E_('p', '', 'Cet appareil et la sauvegarde en ligne n’ont pas la même partie. Laquelle garder ?')); const ch = (t, r, quand, f) => { const b = E_('button', 'cadre ombre large'); b.append(E_('b', '', t), E_('small', '', `Niveau ${r.niv}, ${r.g} combats gagnés, étage ${r.t}, ${r.u} compagnons${quand ? `. ${quand}` : ''}`)); b.onclick = f; P.append(b); };
    ch('Celle en ligne', resume(e), d.maj ? 'Jouée le ' + new Date(d.maj).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '', () => adopte(d)); ch('Celle de cet appareil', resume(etat), '', () => { aFaire = null; m.rev = d.rev; m.sale = true; P.hidden = true; note(); envoie(); }); P.hidden = false; return true;
  }
  function dit() { const z = $('oSauve'); if (z) z.textContent = etatN === 'ok' ? m.sale ? 'en ligne, envoi en cours' : 'en ligne, à jour' : etatN === 'attente' ? 'sur cet appareil, nouvel essai bientôt' : etatN === 'refus' ? 'en ligne refusée, gardée sur cet appareil' : etatN === 'cherche' ? 'connexion…' : window.Appli ? 'dans l’appli, version ' + Appli.version() : 'sur cet appareil seulement'; }
  async function ouvre() {
    try { if (!window.claude?.use) return; etatN = 'cherche'; dit(); const [db, us] = await Promise.all([claude.use('db'), claude.use('user')]), id = db && us && await us.id(); if (!id) { etatN = 'local'; dit(); return; } ref = db.doc('data/users/' + id + '/karapas'); ref.onSnapshot(recu, () => { pret = false; etatN = 'local'; dit(); }); } catch (e) { etatN = 'local'; dit(); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(minut); if (window.Appli) Appli.garde(JSON.stringify(etat)); else envoie(); } });
  return { change, ouvre, dit, attente: () => { if (!aFaire || !$('conflit').hidden) return false; quitteCombat(); return traite() && !aFaire; }, get etat() { return { etatN, ...m, pret }; } };
})();
