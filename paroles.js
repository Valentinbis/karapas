// Karapas : au camp, les heros parlent quand on les touche
const PAROLES_C = {
  tizon: ['J’ai encore brûlé le petit déjeuner. Exprès, cette fois.', 'On repart quand ?', 'Escarbille dit que je la tiens mieux. Mon épée, pas Escarbille.'],
  nerine: ['Une tortue, un volcan, un ciel cassé… Et moi qui voulais voir du pays.', 'Ce feu de camp est trop loin de l’eau.', 'Tizon ronfle. Je le dis comme ça.'],
  eclisse: ['J’ai fait trois fois le tour du camp pendant que tu lisais ça.', 'Tu entends ? Il va faire de l’orage. Génial !', 'Assis ? Non merci.'],
  broussart: ['Attention, il y a des champignons sous ta chaussure. Voilà. Merci.', 'Ces arbres sont très polis.', 'Je me suis endormi debout. Un oiseau s’est installé.'],
  morfil: ['On m’a confié un souvenir de plage. Je le regarde, parfois.', 'Je n’oublie jamais un visage. Juste le mien.', 'Il fait bon. Je vais m’en souvenir, pour une fois.'],
  aubelin: ['J’étais assis ici même, il y a très longtemps. Le feu était plus petit.', 'Tu rajeunis, toi aussi ? Non ? Dommage.', 'Ils disent bonsoir. Ceux que tu ne vois pas.'],
  escarbille: ['Ce feu est mal construit. Je n’ai rien dit. Mais il est mal construit.', 'Apporte-moi n’importe quoi en métal. N’importe quoi.', 'Quand ça fait « ting », c’est bon. Quand ça fait « toc », cours.'],
  gresil: ['Je reste un peu loin du feu. Par habitude.', 'On m’a mis une écharpe. Je ne l’enlève plus.', 'J’ai dit bonjour à quelqu’un, aujourd’hui. Il m’a répondu.'],
  melisse: ['Elles disent que tu sens bon. Ne bouge pas.', 'Une cuillère de miel, et au lit !', 'La reine a toujours raison. La reine, c’est moi.'],
  vespere: ['J’ai essayé d’allumer le feu par magie. Désolée pour la tente.', 'Tu veux voir un tour ? Moi aussi, j’aimerais savoir lequel.', 'Techniquement, ce chat était une chaise.'],
  raifort: ['Il va pleuvoir. Sur moi, surtout.', 'Une lame ne se range pas. Elle attend.', 'L’orage a faim. Ou c’est moi.'],
  oriflamme: ['Le drapeau a séché ! On le voit de la Tour !', 'Si tu te perds, regarde en l’air.', 'Un jour, je serai plus grande que lui.'],
  calcine: ['Viens, il fait chaud près de la porte.', 'Je ne dors pas. Le four, ça se surveille.', 'Quelqu’un a faim ? J’ai la cuisson. Il manque le reste.'],
  ressac: ['Vingt ans au fond. On s’habitue au silence, pas à la vase.', 'Je ne joue pas aux cartes. Je gagne aux cartes.', 'Cette rivière m’a regardé de travers.'],
  dionee: ['Ne caresse pas celle de gauche.', 'Elle a mangé le panneau « ne pas nourrir ».', 'Elles t’aiment bien. Ce n’est pas forcément bon signe.'],
  bobine: ['Tu grésilles un peu. Dors.', 'J’ai réparé la lanterne, la marmite et Ressac.', 'Donne la main. Bzzt. Voilà, tu es à jour.'],
  vermeil: ['Graou. … Ça marche à chaque fois.', 'Sous la peau de lion, il fait vraiment très chaud.', 'C’est moi qui garde le camp. J’ai la plus petite tente.'],
  corbin: ['Vous avez mauvaise mine. Ne me remerciez pas.', 'Ils ne font que regarder. En principe.', 'Une tisane ? Elle est presque sans danger.'],
}, CRIS = { goutille: 'Blop.', ronceline: 'Rrronce !', voltigerbe: 'Bzzz !', oursylve: 'Grmmmf.', hibouscur: 'Hou.', oubliette: 'Ton nom ?', remontoir: 'Tic. Tac.', croquemalle: 'Scrountch.', miroitelle: 'Regarde.', encrelune: 'Blurp.', luisarde: 'Ssssoufre !' };
let campL = [];   // les trois qui sont autour du feu
function campChoisit(A) { const cap = capDeck(etat, decksDe(etat)[etat.deck]), c = A.find((a) => a.cle === cap) || A[0], R_ = A.filter((a) => a !== c).sort(() => R() - .5).slice(0, 2); campL = c ? [R_[0], c, R_[1]].filter(Boolean) : []; campDit.fin?.(); clearTimeout(campDit.t); campDit.t = setTimeout(() => { if (ecran === 'accueil' && $('pop').hidden && $('fin').hidden && campL.length) campDit(campL[R() * campL.length | 0]); }, 5200); return campL; }
function campDit(a) { const L = PAROLES_C[a.cle], B = $('bulleC'), t = L ? L[(a.iD = (a.iD ?? (R() * 3 | 0)) + 1) % L.length] : CRIS[a.cle] || '…', h = toile.clientHeight; B.textContent = fin_(t); B.hidden = false; const x = a.x / W * 100; B.style.left = Math.max(27, Math.min(73, x)) + '%'; B.style.top = (a.y + a.s.j.repos[0].o[1] - 6) / H * h + 'px'; if (a.an === 'repos' && a.s.j.touche) a.joue('touche', .3); const j = campDit.j = Symbol(), fin = campDit.fin = () => { if (campDit.j === j) B.hidden = true; }; setTimeout(fin, 3800); }
function campTouche(x, y) { const a = campL.filter((q) => Math.abs(q.x - x) < 34 && y < q.y + 10 && y > q.y - 130).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; if (a) { Son.fx('clic', { fixe: 1 }); campDit(a); } else campDit.fin?.(); }
