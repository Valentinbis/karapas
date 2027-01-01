// Karapas : l'histoire, la Tour, les donjons, les quetes, les succes et le camp. Aucun affichage ici.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./donnees.js'), require('./equip.js'), require('./progres.js'), require('./tactique.js'), require('./sorts.js'));

// ---------------------------------------------------------------- l'histoire : [qui, ce qu'il dit], avant et apres un combat
const HISTOIRE = {
  0: { avant: [['tizon', 'La forge s’est éteinte cette nuit. D’un coup, sans un souffle de vent.'], ['aubelin', 'Toutes les forges, petit. Le Premier Feu ne répond plus.'], ['tizon', 'Alors j’irai le rallumer.'], ['aubelin', 'Avec cette épée-là ? Bon. Suis l’eau. Et ne réveille pas ce qui dort dessous.']] },
  1: { avant: [['tizon', 'Ces bêtes ne chassent pas. Elles fuient quelque chose.'], ['ronceline', 'Rrronce !'], ['tizon', 'D’accord, d’accord. Tu peux venir aussi.']] },
  2: { avant: [['tizon', 'Tu as senti ? Le sol a bougé.'], ['goutille', 'Blop.'], ['tizon', 'Oui. Comme si quelqu’un respirait.']] },
  3: { avant: [['nerine', 'Halte ! Le lac est fermé. Notre gardienne a avalé trois barques ce matin.'], ['tizon', 'Et vous comptez la calmer comment ?'], ['nerine', 'J’espérais que quelqu’un de très courageux passe par là. Ou de très bête.']] },
  4: { avant: [['vesna', 'QUI MARCHE SUR MON SOMMEIL ?'], ['nerine', 'Dormelac ne parle jamais. Jamais ! Elle fait un cauchemar, réveille-la !'], ['tizon', 'Je vais frapper à la porte, alors.']], apres: [['vesna', 'Ah… le rêve est fini. Merci, petite braise.'], ['vesna', 'Ce n’était pas mon cauchemar. C’était celui de Karapas.'], ['nerine', 'Karapas, c’est un conte pour enfants. La tortue qui porte le monde.'], ['vesna', 'Baisse les yeux, capitaine. Sur quoi crois-tu que tu marches ?'], ['nerine', 'Je viens avec toi, Tizon. Et ce n’est pas une question.']] },
  100: { avant: [['nerine', 'Si le monde est une tortue, le volcan, c’est quoi ? Une verrue ?'], ['aubelin', 'Une fièvre. Elle a toujours chauffé quand elle rêvait mal.'], ['tizon', 'Vous étiez là, vous ? Encore ?'], ['aubelin', 'Je ne fais que passer. Depuis longtemps.']] },
  101: { avant: [['morfil', 'Vous cherchez Ignaroc. Il ne se souvient plus de vous. Il ne se souvient plus de rien.'], ['tizon', 'Comment tu le sais ?'], ['morfil', 'Les souvenirs, c’est mon métier. On me les confie. D’habitude, on me les rend.']] },
  102: { avant: [['luisarde', 'Ssssoufre !'], ['nerine', 'Elle sent l’œuf pourri.'], ['tizon', 'Nérine. Elle comprend.']] },
  103: { avant: [['broussart', 'Ma forêt a brûlé un soir comme celui-ci. Je n’ai jamais su qui avait mis le feu.'], ['tizon', 'Tu crois que c’est lui ?'], ['broussart', 'Je crois que je vais le lui demander poliment. Une fois.']] },
  104: { avant: [['ignaroc', 'LE PREMIER FEU EST À MOI. JE LE GARDE. JE LE GARDE. JE LE…'], ['tizon', 'Il répète toujours la même phrase.'], ['morfil', 'Parce que c’est la seule qui lui reste.']], apres: [['ignaroc', 'Je… gardais une braise. La toute première. On me l’a prise pendant que je dormais.'], ['tizon', 'Qui ?'], ['ignaroc', 'Quelqu’un qui n’avait pas de visage. Il est monté. Tout droit. Par le ciel.'], ['broussart', 'Et ma forêt ?'], ['ignaroc', 'J’ai toussé, un soir. Pardon, vieil arbre.']] },
  200: { avant: [['eclisse', 'Bienvenue là-haut ! Attention à la marche, il en manque la moitié.'], ['nerine', 'Le ciel est… cassé.'], ['eclisse', 'Fendu. Je l’ai vu se fendre. L’éclair n’est pas venu d’en haut, il est venu d’en bas.']] },
  201: { avant: [['tizon', 'Des racines. Dans le ciel.'], ['aubelin', 'Ce que tu prends pour le ciel, c’est le dessous d’autre chose.'], ['tizon', 'Un jour, vous me donnerez une réponse normale ?']] },
  202: { avant: [['morfil', 'Cette lune n’a pas d’ombre. Quelqu’un l’a emportée.'], ['eclisse', 'On peut voler une ombre ?'], ['morfil', 'On peut tout voler. Il suffit que personne ne regarde.']] },
  203: { avant: [['nerine', 'Une seule porte, un seul trône, et un lion de la taille d’une cathédrale.'], ['broussart', 'On frappe ?'], ['tizon', 'On frappe.']] },
  204: { avant: [['asterion', 'Encore des petites lumières qui veulent m’éteindre.'], ['tizon', 'On vient seulement chercher le Premier Feu.'], ['asterion', 'Alors tu mens, ou tu ne sais pas ce que tu cherches. Les deux se corrigent.']], apres: [['asterion', 'Assez. Tu frappes comme lui. Comme celui qui l’a allumé.'], ['asterion', 'Je n’ai pas brisé le ciel. J’ai fermé les yeux de Karapas, pour qu’elle ne voie pas ce qui la ronge.'], ['tizon', 'Et le Premier Feu ?'], ['asterion', 'Il n’a jamais été dans la forge, ni dans le volcan. C’est son cœur, petit. Et il ralentit.'], ['aubelin', 'Voilà. Une réponse normale. Tu es content ?']] },
  300: { avant: [['nerine', 'Donc on est tombés du ciel… et on a atterri sur une forêt.'], ['escarbille', 'Sur une écaille. Tape du pied, ça sonne creux. Et tiens ton épée autrement, Tizon, tu me fais honte.'], ['tizon', 'Escarbille ? Qu’est-ce que tu fais là ?'], ['escarbille', 'Ma forge s’est éteinte aussi, figure-toi.']] },
  301: { avant: [['broussart', 'Cette clairière marche. Elle a des pattes, et de très bonnes manières.'], ['oursylve', 'Grmmmf.'], ['melisse', 'Du miel ! Il est couvert de miel ! Mes abeilles le connaissent, il est gentil.'], ['broussart', 'Il dit qu’il protège ce qui reste. Il ne sait plus très bien de quoi.']] },
  302: { avant: [['oubliette', 'Donne-moi ton nom. Il ne te servira plus.'], ['morfil', 'Je connais ce métier. Vous le faites mal. On ne prend jamais un nom sans demander.'], ['vespere', 'Elle ment. Je lui ai jeté un sort hier, elle est incapable de mentir longtemps.'], ['oubliette', 'Lui non plus n’a pas demandé. Et il a pris le nôtre en premier.']] },
  303: { avant: [['gresil', 'J’ai retenu une montagne pendant cent ans. Le village en dessous m’a oublié en dix.'], ['tizon', 'Tu leur en veux ?'], ['gresil', 'Non. Mais c’est là que j’ai commencé à geler. On gèle, quand plus personne ne vous raconte.'], ['aubelin', 'Elle aussi, elle gèle.']] },
  304: { avant: [['karapas', '…qui… marche… encore…'], ['aubelin', 'C’est moi, vieille amie. J’ai mis longtemps.'], ['tizon', 'C’est vous qui l’avez allumé. Le Premier Feu.'], ['aubelin', 'Avec cette lanterne. Puis j’ai oublié de revenir. Tout le monde a oublié. C’est lui, le Sans-Visage : le trou que ça laisse.'], ['karapas', 'JE NE PORTE PLUS PERSONNE.']], apres: [['karapas', '…des pas. Des tout petits pas, sur mon dos. C’était donc vous.'], ['tizon', 'On habite chez toi depuis toujours. On avait oublié de dire bonjour.'], ['karapas', 'Mon cœur a froid, petite braise. Raconte-moi quelque chose.'], ['tizon', 'Il était une fois une forge qui s’est éteinte, une nuit, d’un coup, sans un souffle de vent…'], ['nerine', 'Écoutez. Il bat.'], ['aubelin', 'Cette fois, je reste.']] },
  400: { avant: [['nerine', 'Aubelin a disparu. Il a laissé sa lanterne au bord de l’écaille. Allumée.'], ['tizon', 'Il avait dit « cette fois, je reste ».'], ['karapas', 'Il est descendu, petite braise. Sous moi. Là où tombent les choses que plus personne ne raconte.'], ['escarbille', 'Donc on peut tomber d’une tortue. Deux fois.'], ['tizon', 'Je prends la lanterne.']] },
  401: { avant: [['croquemalle', 'Scrountch.'], ['ressac', 'Ne l’ouvrez pas ! C’est la malle de mon premier navire. Elle m’attend depuis vingt ans, et elle m’en veut.'], ['tizon', 'Tout ce qu’on perd arrive ici ?'], ['ressac', 'Tout ce qu’on oublie. Ce n’est pas pareil. Ce qu’on perd, on le cherche.']] },
  402: { avant: [['remontoir', 'Tic. Tac. C’est l’heure. C’est toujours l’heure.'], ['calcine', 'Un jouet. Quelqu’un l’a serré dans ses bras pour dormir, un jour.'], ['encrelune', 'Blurp.'], ['corbin', 'Et ça, c’est l’encre des lettres qu’on n’a jamais envoyées. Ne marchez pas dedans, ça ne part pas.']] },
  403: { avant: [['miroitelle', 'Regarde. Regarde. Regarde.'], ['vespere', 'Ne regardez pas trop longtemps. Un reflet, ça s’habitue vite à la bonne place.'], ['tizon', 'Celui-là te ressemble.'], ['vermeil', 'En mieux coiffé. Visez les papillons d’abord : ils le réparent à mesure qu’on le casse.']] },
  404: { avant: [['sansvisage', '…'], ['aubelin', 'Laissez-moi passer devant. Je lui dois bien ça.'], ['tizon', 'Vous le connaissez.'], ['aubelin', 'Le Premier Feu, on l’a allumé à deux. Mon frère tenait la lanterne, et moi je soufflais. Ensuite, on m’a demandé de raconter. J’ai dit « je ». Une fois. Puis tout le temps.'], ['sansvisage', 'DIS-LE. DIS MON NOM.'], ['aubelin', 'Je ne l’ai plus. C’est bien ça, le pire.']], apres: [['oublie', '…Tu es venu me chercher avec une lanterne. Comme avant.'], ['aubelin', 'L’aube, et l’ombre. Notre mère n’avait pas beaucoup d’imagination.'], ['aubelin', 'Ombelin. Tu t’appelles Ombelin.'], ['ombelin', 'Ombelin. … C’est drôle, le bruit que ça fait, un nom, quand on le remet.'], ['tizon', 'Alors, qui a allumé le Premier Feu ?'], ['aubelin', 'Nous. C’est nous qui l’avons allumé.'], ['ombelin', 'J’ai pris beaucoup de visages, petit. Il va falloir les rendre, un par un. En racontant.'], ['tizon', 'On a le temps.']] },
};

// ---------------------------------------------------------------- la Tour : 100 etages, une regle par dizaine, puis sans fin
const REGLES = [
  { n: 'Porte ouverte', t: 'aucune règle', f: {} },
  { n: 'Étincelles vives', t: 'étincelles deux fois plus fortes, autres coups −20 %', f: { etin: 1 } },
  { n: 'Air rare', t: 'les soins sont divisés par deux', f: { soin: .5 } },
  { n: 'Lune noire', t: 'les avantages d’élément comptent double', f: { lune: 1 } },
  { n: 'Colère', t: 'Fureur +60 %, mais les ennemis frappent 20 % plus fort', f: { fu: 1.6, colere: 1 } },
  { n: 'Peau de pierre', t: 'la défense des ennemis augmente de 60 %', f: { dur: 1 } },
];
const niveauEtage = (e) => Math.round(e <= 100 ? 2 + e * .98 : 100 + (e - 100) * 1.5);
const forceEtage = (e) => 1 + Math.min(e, 100) * .012 + .6 * (Math.min(e, 100) / 100) ** 2 + Math.max(0, e - 100) * .02;   // les ennemis de la Tour depassent peu a peu leur niveau
const regleEtage = (e) => REGLES[Math.floor((e - 1) / 10) % REGLES.length];
const PETITS = ['goutille', 'ronceline', 'voltigerbe', 'fumerolle', 'obsidard', 'luisarde', 'astrenard', 'meduline', 'hibouscur', 'coquelune', 'tatouroc', 'oubliette'], GROS = ['grondelave', 'cervastral', 'oursylve'], ROIS = ['vesna', 'ignaroc', 'asterion', 'karapas'];
function etage(e) {
  const r = alea(e * 977 + 5), un = (L) => L[r() * L.length | 0], n = niveauEtage(e), dispo = PETITS.slice(0, e <= 10 ? 3 : e <= 30 ? 6 : e <= 50 ? 9 : 12), v = []; const bande = (k) => Array.from({ length: k }, () => r() < .16 && e > 15 ? un(GROS.slice(0, e > 50 ? 3 : 2)) : un(dispo));
  v.push(bande(e < 4 ? 2 : 3)); if (e % 10 === 0) v.push([ROIS[e % 100 === 0 ? 3 : (e / 10 - 1) % 4]]); else if (e % 5 === 0) v.push(['*' + un(e > 15 ? [...dispo, ...GROS] : dispo), un(dispo)]); else v.push(bande(e < 8 ? 2 : e % 3 ? 3 : 4));
  const fonds = e % 10 === 0 ? { vesna: 'lacs', ignaroc: 'caldeira', asterion: 'temple', karapas: 'coeur', sansvisage: 'abime' }[v[1][0]] : ['bois', 'lacs', 'volcan', 'astre', 'temple', 'dos'][Math.floor((e - 1) / 10) % 6]; return { e, niv: n, v: typeof traitsTour === 'function' ? traitsTour(e, v) : v, bg: fonds, regle: regleEtage(e), f: { ...regleEtage(e).f, force: forceEtage(e) * (v[1][0] === 'karapas' ? .83 : 1) } };
}
function defiEtage(e) { if (e < 12 || ![3, 6, 8].includes(e % 10)) return null; const r = regleEtage(e).f, L = DEFI_K.filter((k) => !(r.soin && (k === 'poison' || k === 'sterile')) && !(r.dur && k === 'carapace') && !(r.colere && k === 'course')); return L[(e * 7 + (e / 10 | 0) * 3) % L.length]; }
const defiHist = (q) => { const { ch, di, i } = niveau(q); return di >= 1 && i >= 1 && i <= 3 ? DEFI_K[(ch * 3 + i * 2 + di) % DEFI_K.length] : null; };   // en Difficile et au-dela, sauf les gardiens
const primeEtage = (e) => ({ cr: e % 10 === 0 ? 200 : e % 5 === 0 ? 100 : 40, rel: e === 50 ? 'sablier' : e === 100 ? 'astre' : e % 5 === 0 ? 'hasard' : null });

// ---------------------------------------------------------------- les donjons : 10 paliers, ouverts tout le temps
const DONJONS = {
  taniere: { n: 'La tanière', t: 'Deux objets à chaque victoire, souvent des Crocs', i: 'casque', bg: 'bois', v: [['voltigerbe', 'obsidard'], ['*obsidard', 'voltigerbe']], es: .5, xp: 1, or: 1, obj: 2 },
  mine: { n: 'La mine', t: 'Beaucoup d’or, pour la forge', i: 'or', bg: 'volcan', v: [['obsidard', 'luisarde'], ['*luisarde']], es: .5, xp: .5, or: 4 },
  forge: { n: 'Le creuset', t: 'Beaucoup d’essences, pour évoluer', i: 'ess', bg: 'caldeira', v: [['fumerolle', 'fumerolle'], ['*grondelave']], es: 4, xp: .5, or: .5 },
  cour: { n: 'La cour d’entraînement', t: 'Beaucoup d’expérience', i: 'xp', bg: 'bois', v: [['ronceline', 'voltigerbe', 'goutille'], ['*voltigerbe', 'ronceline']], es: .5, xp: 3, or: .5 },
  crypte: { n: 'La crypte', t: 'Une relique à presque chaque victoire', i: 'relique', bg: 'temple', v: [['obsidard', 'hibouscur'], ['hibouscur', '*obsidard']], es: 1, xp: 1, or: 1, rel: .8 },
  coffre: { n: 'Le coffre de cristal', t: 'Des cristaux', i: 'gem', bg: 'astre', v: [['meduline', 'astrenard'], ['*astrenard', '*meduline']], es: .5, xp: 1, or: 1, jour: 3 },
};
const PALIERS = [5, 12, 20, 30, 40, 50, 60, 72, 85, 100], cristauxCoffre = (p) => 50 + p * 15;
// tirage d'une relique : la rarete monte avec le niveau, jamais une relique de gardien ou de la Tour
function tireRelique(niv, bonus = 0, r = Math.random) { const rare = r() < Math.min(.75, .08 + niv * .006 + bonus), L = Object.keys(RELIQUES).filter((k) => RELIQUES[k].r === (rare ? 2 : 1)); return L[r() * L.length | 0]; }

// ---------------------------------------------------------------- quetes du jour : 4 par jour, jamais obligatoires
const QUETES = { combat: ['Gagner 6 combats d’histoire', 6], etin: ['Faire 80 étincelles', 80], fureur: ['Lancer 50 Fureurs', 50], arene: ['Gagner 2 duels dans l’arène', 2], etage: ['Monter 2 étages de la Tour', 2], chasse: ['Participer à la Chasse', 1], etat: ['Laisser 25 états sur des ennemis', 25], donjon: ['Finir 4 donjons', 4], pare: ['Contrer 3 grandes attaques de gardien', 3], niv: ['Gagner 10 niveaux', 10], mob: ['Vaincre 50 créatures', 50], forge: ['Améliorer 5 fois un objet', 5], salle: ['Franchir 6 étapes d’expédition', 6] };
const PRIME_Q = 40, PRIME_JOUR = 90, jourDe = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function quetesDu(jour, etat) { const r = alea([...jour].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)); const L = Object.keys(QUETES).filter((k) => { const c = { pare: 3, arene: 3, etage: 4, salle: 4, donjon: 2, forge: 0, chasse: 101 }[k]; return c === undefined || etat.gagnes[c]; }); const o = []; while (o.length < 4) o.push(L.splice(r() * L.length | 0, 1)[0]); return o; }

// ---------------------------------------------------------------- succes : paliers definitifs
const PRIMES_S = [50, 100, 150, 250, 400];
const SUCCES = [
  ['combat', 'Aventurier', 'combats d’histoire gagnés', [5, 25, 75, 200, 500]], ['mob', 'Chasseur', 'créatures vaincues', [50, 300, 1000, 3000, 10000]], ['gardien', 'Dompteur', 'gardiens vaincus', [1, 10, 30, 80, 200]],
  ['etin', 'Synchronisé', 'étincelles', [100, 800, 3000, 10000, 30000]], ['fureur', 'Furieux', 'Fureurs lancées', [100, 600, 2500, 8000, 25000]], ['pare', 'Pas aujourd’hui', 'grandes attaques contrées', [1, 10, 40, 100, 250]],
  ['tour', 'Vertige', 'étages de la Tour', [5, 20, 50, 80, 100]], ['donjon', 'Fouineur', 'donjons finis', [5, 30, 100, 300, 800]], ['arene', 'Gladiateur', 'duels gagnés', [1, 15, 50, 150, 400]],
  ['forge', 'Forgeron', 'améliorations', [5, 40, 150, 500, 1500]], ['exp', 'Explorateur', 'expéditions finies', [1, 5, 15, 40, 100]],
  ['heros', 'Belle équipe', 'héros trouvés', [2, 4, 6, 9, 12]], ['bete', 'Ménagerie', 'créatures trouvées', [3, 6, 10, 15]], ['evo', 'Métamorphose', 'évolutions', [1, 6, 15, 30, 50]], ['quete', 'Confident', 'quêtes personnelles finies', [1, 6, 12, 24, 36]], ['epreuve', 'Face à soi-même', 'épreuves réussies', [1, 4, 10, 18, 30]], ['eveil', 'Mémoire vive', 'rangs d’éveil', [1, 5, 12, 25, 40]], ['etoile', 'Légende vivante', 'étoiles sur un même héros', [3, 5, 6, 7, 8]], ['rel', 'Collectionneur', 'reliques différentes', [1, 5, 10, 16, 22]],
];
function valeurSucces(k, etat) { return k === 'tour' ? etat.tour : k === 'heros' ? etat.unites.filter((u) => !UNITES[u.id].bete).length : k === 'bete' ? etat.unites.filter((u) => UNITES[u.id].bete).length : k === 'etoile' ? Math.max(...etat.unites.map((u) => u.s)) : k === 'rel' ? Object.keys(etat.rel).length : etat.stat[k] || 0; }

// ---------------------------------------------------------------- le camp : ce que l'equipe gagne pendant que le jeu est ferme
const CAMP_MAX = 12;
function campDe(etat, t = Date.now()) {   // par heure : un combat du meilleur niveau gagne, de l'or, un objet et quelques cristaux
  const h = Math.max(0, Math.min(CAMP_MAX, (t - (etat.camp || t)) / 36e5)), N = Math.max(1, niveauEtage(Math.max(1, etat.tour)) * (etat.tour ? 1 : 0), ...Object.keys(etat.gagnes).filter((q) => CHAPITRES[q / 100 | 0]).map((q) => niveau(+q).niv)); return { h, N, xp: Math.round(xpCombat(N) * h), es: Math.round(essCombat(N) * 1.5 * h), or: Math.round(orCombat(N) * 1.5 * h), cr: Math.floor(4 * h), obj: Math.floor(h) };
}

// ---------------------------------------------------------------- puissance conseillee, d'apres des centaines de parties simulees
const PUI = [[1, 420], [3, 750], [5, 1100], [7, 1450], [10, 1900], [12, 2150], [18, 3700], [25, 7300], [33, 12600], [42, 20500], [51, 39000], [60, 58000], [70, 100000], [79, 129000], [88, 192000], [95, 233000], [106, 270000], [130, 420000]];
function conseil(niv, force = 1) { let i = 1; while (i < PUI.length - 1 && PUI[i][0] < niv) i++; const [a, x] = PUI[i - 1], [b, y] = PUI[i], k = Math.max(0, Math.min(1, (niv - a) / (b - a))); const v = Math.exp(Math.log(x) + k * (Math.log(y) - Math.log(x))) * force, p = 10 ** Math.max(1, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }

// ---------------------------------------------------------------- etoiles des combats, et coffres de chapitre
const TOURS_MAX = (i) => i === 4 ? 18 : 14, COFFRES = [5, 10, 15];
const etoilesDe = (etat, ch, di) => [0, 1, 2, 3, 4].reduce((a, i) => a + (etat.et[ch * 100 + di * 5 + i] || 0), 0);
const primeCoffre = (ch, di, k) => { const niv = CHAPITRES[ch].niv[di][4]; return [{ cr: 60, or: orCombat(niv) * 3 }, { cr: 80, min: 3 }, { cr: 150, min: di >= 2 ? 4 : 3, ec: 20 + di * 10 }][k]; };

// ---------------------------------------------------------------- ce qui s'ouvre au fil des combats : [combat a gagner, nom, phrase]
const OUVRE = { puits: [104, 'Le puits aux souvenirs', 'De quoi éveiller tes héros, dans les donjons.'], chasse: [101, 'La Chasse', 'Un gardien géant par jour, trois essais, un classement.'], forge: [0, 'La forge', 'Améliore, recycle et fabrique ton équipement.'], donjons: [2, 'Les donjons', 'Six lieux pour chercher ce qui te manque.'], arene: [3, 'L’arène', 'Défie les équipes d’autres joueurs.'], tour: [4, 'La Tour', 'Cent étages, une règle spéciale tous les dix.'], exp: [4, 'L’expédition', 'Choisis ta route et tes bénédictions jusqu’au gardien.'] };
const estOuvert = (etat, k) => !OUVRE[k] || !!etat.gagnes[OUVRE[k][0]], nomCombat = (q) => `${(q / 100 | 0) + 1}-${q % 5 + 1}`;

// ---------------------------------------------------------------- le carnet : un objectif a la fois. [texte, pourquoi, fait ?, ou aller, prime]
const porte = (e, f) => e.unites.some((u) => u.eq && Object.keys(u.eq).length && objetsDe(u, e).some(f)), combatQ = (q) => (e) => !!e.gagnes[q];
const CARNET = [
  ['Gagne le combat 1-1', 'Touche tes héros pour les faire attaquer.', combatQ(0), 'q0', { cr: 50 }],
  ['Équipe l’objet que tu as trouvé', 'Chaque victoire donne de l’équipement.', (e) => porte(e, () => true), 'equipe', { or: 150 }],
  ['Invoque tes premiers compagnons', 'Cinq invocations offertes, dont deux héros.', (e) => e.offert, 'invoquer', { or: 150 }],
  ['Améliore un objet à la forge', 'Tous les trois niveaux, il gagne une ligne de stat.', (e) => e.stat.forge >= 1, 'forge', { or: 250, ec: 10 }],
  ['Gagne le combat 1-3', 'Il ouvre les donjons.', combatQ(2), 'q2', { cr: 60 }],
  ['Gagne le combat 1-4', 'Il ouvre l’arène.', combatQ(3), 'q3', { cr: 60 }],
  ['Choisis un talent', 'Au niveau 5, chaque héros apprend quelque chose.', (e) => e.unites.some((u) => u.tal && Object.keys(u.tal).length), 'talent', { or: 200 }],
  ['Bats Dormelac, combat 1-5', 'Perce son bouclier d’eau en enchaînant les coups.', combatQ(4), 'q4', { cr: 100 }],
  ['Fais évoluer un héros', 'Au niveau 10, avec 20 essences. Il change de forme et d’attaque.', (e) => e.stat.evo >= 1, 'evolution', { es: 60 }],
  ['Finis un sanctuaire', 'Il donne les matériaux pour évoluer. L’élément du jour en donne deux fois plus.', (e) => e.stat.sanct >= 1, 'donjons', { cr: 60 }],
  ['Porte une relique', 'La cinquième place de chaque héros. On en trouve dans la crypte.', (e) => e.unites.some((u) => u.rel), 'donjons', { cr: 60 }],
  ['Fabrique un objet', 'Recycle ce qui ne sert plus, puis choisis la panoplie et la place.', (e) => e.stat.fab >= 1, 'fabrique', { or: 400, ec: 20 }],
  ['Termine une expédition', 'Les bénédictions se cumulent jusqu’au gardien.', (e) => e.stat.exp >= 1, 'exp', { cr: 150 }],
  ['Gagne le combat 2-3', 'Le volcan frappe plus fort : renforce ton équipement.', combatQ(102), 'q102', { cr: 60, or: 400 }],
  ['Améliore un objet à +6', 'Commence par l’arme de ton héros le plus fort.', (e) => e.sac.some((o) => o.a >= 6), 'forge', { ec: 40 }],
  ['Monte 5 étages de la Tour', 'Chaque étage ne se gagne qu’une fois.', (e) => e.tour >= 5, 'tour', { cr: 100 }],
  ['Participe à la Chasse', 'Le même gardien pour tout le monde, un classement par jour.', (e) => e.stat.chasse >= 1, 'chasse', { cr: 80 }],
  ['Bats Ignaroc, combat 2-5', 'Brise sa charge avec tes Fureurs.', combatQ(104), 'q104', { cr: 150 }],
  ['Porte quatre objets de la même panoplie', 'Deux pièces donnent un bonus, quatre en donnent un second.', (e) => e.unites.some((u) => u.eq && Object.values(panosDe(objetsDe(u, e))).some((n) => n >= 4)), 'equipe', { ec: 40 }],
  ['Gagne 3 duels dans l’arène', 'Le classement avance même quand tu ne joues pas.', (e) => e.arene.v >= 3, 'arene', { cr: 120 }],
  ['Récolte les 15 étoiles du chapitre 1', 'Sans perdre de héros, et vite.', (e) => etoilesDe(e, 0, 0) >= 15, 'carte0', { cr: 150 }],
  ['Bats Astérion, combat 3-5', 'Mets en Garde les héros qu’il marque.', combatQ(204), 'q204', { cr: 200 }],
  ['Finis une quête personnelle', 'Chaque héros a la sienne, dans l’onglet Sorts de sa fiche.', (e) => e.stat.quete >= 1, 'equipe', { cr: 200 }],
  ['Amène un héros à 5 étoiles', 'Une aura l’entoure à partir de là.', (e) => e.unites.some((u) => u.s >= 5), 'evolution', { es: 600 }],
  ['Réussis une Épreuve', 'À 4 étoiles, chaque héros affronte son reflet avant d’évoluer.', (e) => e.stat.epreuve >= 1, 'evolution', { cr: 150 }],
  ['Éveille un héros', 'Dès 4 étoiles, avec des souvenirs du puits.', (e) => e.unites.some((u) => evDe(u) >= 1), 'eveil', { cr: 200 }],
  ['Porte un objet légendaire', 'Une fabrication sur dix au plus en donne un.', (e) => porte(e, (o) => o.r >= 4), 'fabrique', { ec: 60 }],
  ['Monte 30 étages de la Tour', 'Le Sablier attend au cinquantième.', (e) => e.tour >= 30, 'tour', { cr: 200 }],
  ['Réveille Karapas, combat 4-5', 'Frappe ses sceaux dans l’ordre.', combatQ(304), 'q304', { cr: 300 }],
  ['Bats le Sans-Visage, combat 5-5', 'Il te vole un héros : brise sa charge pour le reprendre.', combatQ(404), 'q404', { cr: 400 }],
  ['Termine l’histoire en Difficile', 'Les panoplies montent de niveau avec les combats.', combatQ(309), 'q309', { cr: 300, ec: 100 }],
  ['Améliore un objet à +15', 'Le maximum.', (e) => e.sac.some((o) => o.a >= 15), 'forge', { cr: 300 }],
  ['Atteins le sommet de la Tour', 'Cent étages.', (e) => e.tour >= 100, 'tour', { cr: 1000 }],
];

// ---------------------------------------------------------------- la Chasse : un gardien par jour, sans fond, douze tours, le plus de degats possible
const CHASSE_T = 12, CHASSE_N = 3, RANGS_C = [['C', .35, { cr: 20 }], ['B', .65, { cr: 30, or: 1 }], ['A', .95, { cr: 40, ec: 15 }], ['S', 1.3, { cr: 60, min: 3 }], ['SS', 1.8, { cr: 90, min: 4 }]];
const graine = (t) => [...t].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
function chasseDu(j) { const r = alea(graine('chasse' + j)); const g_ = ROIS[r() * 4 | 0], B = BOSS[g_].e, bons = Object.keys(ELEM).filter((e) => BAT[B] !== e); return { g: g_, el: bons[r() * bons.length | 0] }; }
const attenduC = (niv) => conseil(niv) * 3.2 * (1 + .009 * Math.max(0, niv - 10));
function classementC(j, debut, moi, maintenant = Date.now()) { return bots(debut, maintenant).map((b) => { const r = alea(graine(j + b.n)); return { n: b.n, niv: b.niv, s: Math.round(attenduC(b.niv) * (.55 + r() * .95)) }; }).concat(moi ? [{ n: 'Toi', s: moi, moi: 1 }] : []).sort((a, b) => b.s - a.s); }

// ---------------------------------------------------------------- l'Expedition : huit etapes, deux ou trois portes a chaque fois
const SALLES = { combat: ['Combat', 'De l’or, puis une bénédiction'], elite: ['Géant', 'Plus dur : un objet et une bénédiction'], tresor: ['Trésor', 'Un objet, sans combat'], repos: ['Feu de camp', 'Toute l’équipe reprend 45 % de PV'], autel: ['Autel', 'Une bénédiction, sans combat'], gardien: ['Gardien', 'La fin de la route : deux objets épiques ou mieux'] }, EXP_N = 8;
function creeExp(p, R_ = Math.random, pac = []) {   // pac : les pactes choisis
  const niv = PALIERS[p], un = (L) => L[R_() * L.length | 0], dispo = p >= 6 ? [...PETITS, 'croquemalle', 'encrelune', 'remontoir', 'miroitelle'] : PETITS.slice(0, p < 2 ? 5 : p < 4 ? 8 : 12), gros = GROS.slice(0, p < 4 ? 2 : 3), bg = un(['bois', 'lacs', 'volcan', 'astre', 'dos', 'envers'].slice(0, Math.max(2, Math.min(p + 2, p >= 6 ? 6 : 5)))), E = [];
  const salle = (t, i) => ({ t, ...(t === 'combat' ? { v: [Array.from({ length: i > 3 ? 3 : 2 }, () => un(dispo)), Array.from({ length: 3 }, () => un(dispo))] } : t === 'elite' ? { v: [[un(dispo), un(dispo)], ['*' + un(p > 1 ? [...dispo, ...gros] : dispo), un(dispo)]] } : {}) });
  for (let i = 0; i < EXP_N - 1; i++) { const T = i === 0 ? ['combat', 'elite'] : i === EXP_N - 2 ? ['repos', un(['elite', 'autel'])] : [...new Set([un(['combat', 'combat', 'elite']), un(['autel', 'tresor', 'elite']), ...(R_() < .5 ? [un(['repos', 'tresor', 'combat'])] : [])])]; if (T.length < 2) T.push('combat'); E.push(T.map((t) => salle(t, i))); }
  if (pac.includes('meute')) for (const s of E.flat()) for (const v of s.v || []) if (v.length < 4) v.push(un(dispo));
  E.push([{ t: 'gardien', v: [[un(p >= 6 ? [...ROIS, 'sansvisage'] : ROIS.slice(0, p < 1 ? 1 : p < 2 ? 2 : p < 4 ? 3 : 4))]] }]); if (p >= 2 && typeof avecTraits === 'function') for (const s of E.flat()) if (s.t === 'elite') s.v = avecTraits(s.v, p >= 6 ? 2 : 1, '', R_); return { p, niv, i: 0, bg, E, ben: [], pac, pv: {}, choix: null, gain: { or: 0, obj: 0 } };
}
const forceExp = (i) => 1.2 + i * .18;
if (typeof module !== 'undefined') module.exports = { ROIS, graine, PETITS, GROS, defiEtage, defiHist, chasseDu, attenduC, classementC, CHASSE_T, conseil, forceExp, creeExp, EXP_N, CARNET, estOuvert, etoilesDe, TOURS_MAX, HISTOIRE, REGLES, etage, primeEtage, niveauEtage, DONJONS, PALIERS, cristauxCoffre, tireRelique, QUETES, quetesDu, jourDe, SUCCES, PRIMES_S, valeurSucces, campDe, PRIME_Q, PRIME_JOUR };
