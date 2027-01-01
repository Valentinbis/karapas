// Karapas : toutes les donnees et les regles. Aucun affichage ici, pour pouvoir simuler le jeu.
const ELEM = { feu: 'Feu', eau: 'Eau', nature: 'Nature', foudre: 'Foudre', lumiere: 'Lumière', ombre: 'Ombre' };
const BAT = { feu: 'nature', nature: 'foudre', foudre: 'eau', eau: 'feu', lumiere: 'ombre', ombre: 'lumiere' };
const avantage = (a, b) => BAT[a] === b ? 1.5 : BAT[b] === a && BAT[a] !== b ? .75 : 1;

const ROLES = {
  lame: { n: 'Dégâts', pv: 1, at: 1.35, df: 1, t: 'Frappe fort.' },
  rempart: { n: 'Tank', pv: 1.45, at: .72, df: 1.5, t: "Attire presque tous les coups. Sa Fureur protège toute l'équipe." },
  souffle: { n: 'Soin', pv: .95, at: .6, df: 1, t: "Chaque attaque soigne le plus blessé. Sa Fureur soigne toute l'équipe." },
  elan: { n: 'Soutien', pv: .86, at: .96, df: .86, t: "Chaque attaque remplit la Fureur des autres." },
  entrave: { n: 'Soutien', pv: 1.05, at: .86, df: 1.05, t: 'Sa Fureur empêche les ennemis de jouer un tour.' },
  forge: { n: 'Soutien', pv: 1, at: .92, df: 1, t: "Sa Fureur donne +30 % d'attaque à toute l'équipe pendant deux tours." },
  meute: { n: 'Créature', pv: .85, at: .78, df: .82, t: 'Compagnon de route. Plus fort en meute.' },
};
// statistiques de base par nombre d'etoiles
const RANG = [null, [200, 30, 20], [290, 46, 29], [420, 70, 41], [650, 102, 66], [1000, 150, 100], [1500, 228, 148], [2250, 340, 222], [3300, 500, 330]];
const NIV_MAX = [0, 10, 20, 30, 40, 50, 60, 80, 100], COUT_EVO = [0, 20, 60, 140, 300, 600, 1100, 2000];

const F = (id, n, s, e, hits, r, bg, x = {}) => ({ id, n, s, e, hits, r, bg, ...x });
const TIZ = [
  F('1', 'Tizon', 1, 'feu', [.64], 'Gamin des braises', 'bois'), F('2', 'Lame-Neuve', 2, 'feu', [.38, .68], 'Apprenti', 'bois'), F('3', 'Lame-Vive', 3, 'feu', [.55, .8, .98], 'Mercenaire', 'lacs'),
  F('4', 'Brasier', 4, 'feu', [.8], 'Capitaine', 'volcan'), F('5', 'Cœur-de-Forge', 5, 'feu', [1.02, 1.14], 'Seigneur de la forge', 'volcan'),
  F('6', 'Soleil-Debout', 6, 'lumiere', [1, 1.11, 1.22, 1.33, 1.44], 'Voie de la lumière', 'lacs'), F('7', 'Roi-Cendre', 6, 'ombre', [.42, .78, 1.16], "Voie de l'ombre", 'astre', { fx: 'cendre' }),
  F('8', 'Aube-Éternelle', 7, 'lumiere', [.8, .92], 'Lumière éveillée', 'temple', { fx: 'eau' }), F('9', 'Nuit-Dévorante', 7, 'ombre', [.44, .83, 1.21], 'Ombre éveillée', 'volcan'), F('10', 'Premier-Feu', 8, 'feu', [.45, .74, .9, 1.36], 'Lumière et ombre réunies', 'astre')];
const seul = (id, n, e, hits, r, bg) => [1, 2, 3, 4, 5, 6, 7, 8].map((s) => F(id, n, s, e, hits, r, bg));
// 4 dessins par heros : etoiles 1-2, 3-4, 5-6, 7-8. Chaque dessin a ses propres coups.
const COUPS = { 1: [.64], 2: [.38, .68], 3: [.55, .8, .98], 4: [.8], 5: [1.02, 1.14], 6: [1, 1.11, 1.22, 1.33, 1.44], 7: [.42, .78, 1.16], 8: [.8, .92], 9: [.44, .83, 1.21], n: [.47, 1.02, 1.66] };
const quatre = (e, L) => [1, 2, 3, 4, 5, 6, 7, 8].map((s) => { const [id, n, r, corps, bg] = L[(s - 1) >> 1]; return F(id, n, s, e, COUPS[corps], r, bg); });
const UNITES = {
  tizon: { n: 'Tizon', role: 'lame', formes: TIZ, ult: 'Brasier', rare: 4 },
  nerine: { n: 'Nérine', role: 'entrave', formes: quatre('eau', [['nerine1', 'Nérine', 'Mousse du port', 2, 'lacs'], ['nerine', 'Capitaine Nérine', 'Capitaine des lames', 'n', 'lacs'], ['nerine3', 'Haute-Marée', 'Amirale du large', 6, 'lacs'], ['nerine4', 'Reine des Abysses', 'Souveraine des eaux', 8, 'temple']]), ult: 'Marée haute', rare: 4 },
  eclisse: { n: 'Éclisse', role: 'elan', formes: quatre('foudre', [['eclisse1', 'Éclisse', 'Chasseuse d’orages', 2, 'bois'], ['eclisse', 'Vive-Foudre', 'Voleuse d’éclairs', 3, 'temple'], ['eclisse3', 'Cœur-d’Orage', 'Voix du tonnerre', 6, 'astre'], ['eclisse4', 'Ciel-Fendu', 'L’orage en personne', 8, 'temple']]), ult: 'Tonnerre', rare: 4 },
  broussart: { n: 'Broussart', role: 'rempart', formes: quatre('nature', [['broussart1', 'Broussin', 'Jeune pousse', 2, 'bois'], ['broussart', 'Broussart', 'Gardien du bois', 5, 'bois'], ['broussart3', 'Vieux-Chêne', 'Mémoire de la forêt', 7, 'bois'], ['broussart4', 'Cœur-de-Forêt', 'La forêt qui marche', 9, 'lacs']]), ult: 'Racines', rare: 4 },
  morfil: { n: 'Morfil', role: 'lame', formes: quatre('ombre', [['morfil1', 'Morfil', 'Apprenti faucheur', 3, 'bois'], ['morfil', 'Fauche-Nuit', 'Faucheur de souvenirs', 7, 'astre'], ['morfil3', 'Passe-Ombre', 'Passeur des oubliés', 5, 'volcan'], ['morfil4', 'Dernier-Souffle', 'Roi des oubliés', 9, 'astre']]), ult: 'Moisson', rare: 4 },
  aubelin: { n: 'Aubelin', role: 'souffle', formes: quatre('lumiere', [['aubelin', 'Aubelin', 'Porteur de lanterne', 1, 'lacs'], ['aubelin2', 'Veille-Lueur', 'Il a dix ans de moins', 2, 'bois'], ['aubelin3', 'Porte-Jour', 'La force de l’âge', 4, 'lacs'], ['aubelin4', 'Grand-Matin', 'L’aube faite homme', 8, 'temple']]), ult: 'Veilleuse', rare: 4 },
  escarbille: { n: 'Escarbille', role: 'forge', formes: quatre('feu', [['escarbille1', 'Escarbille', 'Apprentie de la forge', 2, 'volcan'], ['escarbille2', 'Rougefer', 'Forgeronne', 4, 'volcan'], ['escarbille3', 'Grand-Soufflet', 'Maîtresse des braises', 6, 'volcan'], ['escarbille4', 'Forge-du-Monde', 'Celle qui bat le soleil', 8, 'temple']]), ult: 'Coup de feu', rare: 4 },
  gresil: { n: 'Grésil', role: 'rempart', formes: quatre('eau', [['gresil1', 'Grésil', 'Prisonnier de la glace', 3, 'lacs'], ['gresil2', 'Brise-Gel', 'Il se souvient d’un village', 5, 'lacs'], ['gresil3', 'Vieux-Givre', 'Celui qui retint l’avalanche', 7, 'lacs'], ['gresil4', 'Dégel', 'L’homme sous la glace', 9, 'astre']]), ult: 'Avalanche', rare: 4 },
  melisse: { n: 'Mélisse', role: 'souffle', formes: quatre('nature', [['melisse1', 'Mélisse', 'Petite apicultrice', 2, 'bois'], ['melisse2', 'Belle-Ruche', 'Celle que les abeilles suivent', 3, 'bois'], ['melisse3', 'Dame-Cire', 'Gardienne des rayons', 4, 'lacs'], ['melisse4', 'Reine-Miel', 'La ruche entière', 6, 'temple']]), ult: 'Pluie de miel', rare: 4 },
  vespere: { n: 'Vespère', role: 'entrave', formes: quatre('ombre', [['vespere1', 'Vespère', 'Mauvaise élève', 3, 'bois'], ['vespere2', 'Œil-de-Lune', 'Diseuse de mauvais sorts', 6, 'astre'], ['vespere3', 'Lune-Rousse', 'Celle qu’on ne regarde pas', 7, 'volcan'], ['vespere4', 'Mère-des-Nuits', 'La nuit la regarde', 9, 'astre']]), ult: 'Nuit sans lune', rare: 4 },
  raifort: { n: 'Raifort', role: 'lame', formes: quatre('foudre', [['raifort1', 'Raifort', 'Sabreur sans maître', 3, 'bois'], ['raifort2', 'Coup-de-Tonnerre', 'Celui qui marche devant l’orage', 5, 'temple'], ['raifort3', 'Sabre-d’Orage', 'Général oublié', 7, 'astre'], ['raifort4', 'Grand-Tonnerre', 'Le tambour du ciel', 6, 'temple']]), ult: 'Mille tonnerres', rare: 4 },
  oriflamme: { n: 'Oriflamme', role: 'forge', formes: quatre('lumiere', [['oriflamme1', 'Oriflamme', 'Petite porte-drapeau', 2, 'lacs'], ['oriflamme2', 'Porte-Étendard', 'Celle qui avance la première', 4, 'lacs'], ['oriflamme3', 'Haute-Bannière', 'Capitaine des ailes', 6, 'temple'], ['oriflamme4', 'Victoire', 'Celle qu’on suit jusqu’au bout', 8, 'temple']]), ult: 'Haut les cœurs', rare: 4 },
  calcine: { n: 'Calcine', role: 'rempart', formes: quatre('feu', [['calcine1', 'Calcine', 'Petite de la porte rouge', 3, 'volcan'], ['calcine2', 'Porte-Four', 'Gardienne du haut fourneau', 5, 'volcan'], ['calcine3', 'Mur-de-Lave', 'Celle que le feu n’use pas', 7, 'volcan'], ['calcine4', 'Mère-Volcan', 'La montagne debout', 9, 'volcan']]), ult: 'Coulée', rare: 4 },
  ressac: { n: 'Ressac', role: 'lame', formes: quatre('eau', [['ressac1', 'Ressac', 'Mousse sans navire', 2, 'lacs'], ['ressac2', 'Main-Salée', 'Corsaire du lac', 3, 'lacs'], ['ressac3', 'Jette-l’Ancre', 'Terreur des trois ports', 7, 'lacs'], ['ressac4', 'Léviathan', 'Ce que la mer a rendu', 9, 'temple']]), ult: 'Pas de quartier', rare: 4 },
  dionee: { n: 'Dionée', role: 'lame', formes: quatre('nature', [['dionee1', 'Dionée', 'Graine affamée', 2, 'bois'], ['dionee2', 'Mâche-Mouche', 'Jardinière des pièges', 4, 'bois'], ['dionee3', 'Belle-Gueule', 'Fleur des marais', 6, 'bois'], ['dionee4', 'Grand-Festin', 'Le jardin qui mord', 8, 'temple']]), ult: 'Grand festin', rare: 4 },
  bobine: { n: 'Bobine', role: 'souffle', formes: quatre('foudre', [['bobine1', 'Bobine', 'Bricoleuse de grenier', 2, 'bois'], ['bobine2', 'Court-Jus', 'Infirmière sans diplôme', 3, 'lacs'], ['bobine3', 'Haute-Tension', 'Docteure des orages', 4, 'temple'], ['bobine4', 'Cœur-Dynamo', 'Celle qui relance les cœurs', 6, 'temple']]), ult: 'Électrochoc', rare: 4 },
  vermeil: { n: 'Vermeil', role: 'rempart', formes: quatre('lumiere', [['vermeil1', 'Vermeil', 'Lionceau du temple', 3, 'lacs'], ['vermeil2', 'Crin-d’Or', 'Garde du soleil', 5, 'temple'], ['vermeil3', 'Gueule-d’Or', 'Champion des marches', 7, 'temple'], ['vermeil4', 'Roi-Soleil', 'Le lion de midi', 8, 'temple']]), ult: 'Rugissement', rare: 4 },
  corbin: { n: 'Corbin', role: 'souffle', formes: quatre('ombre', [['corbin1', 'Corbin', 'Apprenti au bec', 2, 'bois'], ['corbin2', 'Noir-Remède', 'Médecin des chemins', 3, 'bois'], ['corbin3', 'Bec-de-Nuit', 'Docteur des cas perdus', 7, 'astre'], ['corbin4', 'Grand-Corbeau', 'Celui que la mort consulte', 7, 'astre']]), ult: 'Saignée', rare: 4 },
  goutille: { n: 'Goutille', role: 'meute', bete: 1, h: 78, d: 1.13, formes: seul('goutille', 'Goutille', 'eau', [.5], 'Créature des mares', 'lacs'), ult: 'Trombe', rare: 1 },
  ronceline: { n: 'Ronceline', role: 'meute', bete: 1, h: 96, d: 1.27, formes: seul('ronceline', 'Ronceline', 'nature', [.52], 'Créature des ronces', 'bois'), ult: 'Épines', rare: 1 },
  voltigerbe: { n: 'Voltigerbe', role: 'meute', bete: 1, h: 118, d: 1.3, formes: seul('voltigerbe', 'Voltigerbe', 'foudre', [.56], 'Créature des orages', 'bois'), ult: 'Pique', rare: 1 },
  fumerolle: { n: 'Fumerolle', role: 'meute', bete: 1, ch: 1, h: 126, d: 1.1, formes: seul('fumerolle', 'Fumerolle', 'feu', [.54], 'Tortue-volcan', 'volcan'), ult: 'Crachat de lave', rare: 1 },
  obsidard: { n: 'Obsidard', role: 'meute', bete: 1, ch: 1, h: 122, d: 1.1, formes: seul('obsidard', 'Obsidard', 'ombre', [.54], 'Scarabée d’obsidienne', 'volcan'), ult: 'Corne noire', rare: 1 },
  luisarde: { n: 'Luisarde', role: 'meute', bete: 1, ch: 1, h: 140, d: 1.1, formes: seul('luisarde', 'Luisarde', 'lumiere', [.54], 'Salamandre de soufre', 'volcan'), ult: 'Éclat de soufre', rare: 1 },
  grondelave: { n: 'Grondelave', role: 'meute', bete: 1, ch: 1, h: 172, d: 1.25, formes: seul('grondelave', 'Grondelave', 'feu', [.62], 'Colosse de lave', 'volcan'), ult: 'Poings de lave', rare: 1 },
  astrenard: { n: 'Astrenard', role: 'meute', bete: 1, ch: 2, h: 130, d: 1.1, formes: seul('astrenard', 'Astrenard', 'lumiere', [.54], 'Renard-comète', 'astre'), ult: 'Trois comètes', rare: 1 },
  cervastral: { n: 'Cervastral', role: 'meute', bete: 1, ch: 2, h: 190, d: 1.1, formes: seul('cervastral', 'Cervastral', 'nature', [.54], 'Cerf de cristal', 'astre'), ult: 'Bois de cristal', rare: 1 },
  hibouscur: { n: 'Hibouscur', role: 'meute', bete: 1, ch: 2, h: 142, d: 1.1, formes: seul('hibouscur', 'Hibouscur', 'ombre', [.54], 'Hibou de lune', 'astre'), ult: 'Clair de lune', rare: 1 },
  meduline: { n: 'Méduline', role: 'meute', bete: 1, ch: 2, h: 152, d: 1.1, formes: seul('meduline', 'Méduline', 'foudre', [.54], 'Méduse d’orage', 'astre'), ult: 'Grande décharge', rare: 1 },
  coquelune: { n: 'Coquelune', role: 'meute', bete: 1, ch: 3, h: 128, d: 1.1, formes: seul('coquelune', 'Coquelune', 'eau', [.54], 'Escargot de lune', 'lacs'), ult: 'Marée de lune', rare: 1 },
  tatouroc: { n: 'Tatouroc', role: 'meute', bete: 1, ch: 3, h: 92, d: 1.1, formes: seul('tatouroc', 'Tatouroc', 'feu', [.54], 'Tatou de braise', 'volcan'), ult: 'Boulet ardent', rare: 1 },
  oursylve: { n: 'Oursylve', role: 'meute', bete: 1, ch: 3, h: 150, d: 1.1, formes: seul('oursylve', 'Oursylve', 'nature', [.54], 'Ours-clairière', 'bois'), ult: 'Grand réveil', rare: 1 },
  oubliette: { n: 'Oubliette', role: 'meute', bete: 1, ch: 3, h: 146, d: 1.1, formes: seul('oubliette', 'Oubliette', 'ombre', [.54], 'Voleuse de noms', 'astre'), ult: 'Trou de mémoire', rare: 1 },
  croquemalle: { n: 'Croquemalle', role: 'meute', bete: 1, ch: 4, h: 108, d: 1.1, formes: seul('croquemalle', 'Croquemalle', 'nature', [.54], 'Malle oubliée', 'envers'), ult: 'Coup de couvercle', rare: 1 },
  encrelune: { n: 'Encornette', role: 'meute', bete: 1, ch: 4, h: 150, d: 1.1, formes: seul('encrelune', 'Encornette', 'eau', [.54], 'Encrier renversé', 'envers'), ult: 'Grosse tache', rare: 1 },
  remontoir: { n: 'Remontoir', role: 'meute', bete: 1, ch: 4, h: 140, d: 1.1, formes: seul('remontoir', 'Remontoir', 'foudre', [.54], 'Lièvre mécanique', 'envers'), ult: 'Dernière heure', rare: 1 },
  miroitelle: { n: 'Miroitelle', role: 'souffle', bete: 1, ch: 4, h: 150, d: 1.1, formes: seul('miroitelle', 'Miroitelle', 'lumiere', [.54], 'Phalène de miroir', 'envers'), ult: 'Mille reflets', rare: 1 },
};
const HEROS = Object.keys(UNITES).filter((k) => !UNITES[k].bete), BETES = Object.keys(UNITES).filter((k) => UNITES[k].bete);
// meca : bulle (percer un bouclier en nombre de coups), charge (briser en degats), marque (mettre en Garde les heros designes)
const BOSS = {
  vesna: { n: 'Dormelac', t: 'gardienne des lacs', e: 'eau', h: 300, d: 2.1, hits: [1], charge: 'Raz-de-marée', meca: 'bulle', force: 1.3 },
  ignaroc: { n: 'Ignaroc', t: 'seigneur du volcan', e: 'feu', h: 350, d: 2.1, hits: [1.12], charge: 'Éruption', meca: 'charge', force: 1.9 },
  asterion: { n: 'Astérion', t: 'roi des astres', e: 'lumiere', h: 330, d: 2.1, hits: [1.12], charge: 'Pluie d’étoiles', meca: 'marque', force: 2.4, phase2: { s: 'asterion_eclipse', n: 'Astérion', t: 'soleil noir', e: 'ombre', fx: 'cendre', at: 1.12, a: .5 } },
  karapas: { n: 'Karapas', t: 'la tortue-monde', e: 'nature', h: 330, d: 2.1, hits: [1.12], charge: 'Séisme', meca: 'sceaux', force: 2, phase2: { s: 'karapas_cauchemar', n: 'Karapas', t: 'au fond du cauchemar', e: 'ombre', fx: 'ombre', at: 1.12, a: .5, dire: 'Karapas ferme les yeux…', cri: 'Cauchemar !', voile: 1 } },
  // vol : il prend un heros a chaque charge ; la briser le rend, Fureur pleine
  sansvisage: { n: 'Sans-Visage', t: 'celui qu’on a oublié', e: 'ombre', h: 300, d: 2.1, hits: [1.12], charge: 'Grand oubli', meca: 'charge', vol: 1, force: 1.9, phase2: { s: 'sansvisage_retrouve', n: 'Sans-Visage', t: 'il commence à se souvenir', e: 'lumiere', fx: 'lumiere', at: 1.1, a: .5, dire: 'Aubelin lève sa lanterne…', cri: 'Ce visage !', voile: 1 } },
};
const betesDe = (s) => BETES.filter((b) => !UNITES[b].ch || s.gagnes[UNITES[b].ch * 100 - 96]);   // les creatures d'un chapitre s'invoquent une fois le precedent termine

// ---------------------------------------------------------------- reliques : une par heros, montees en niveau par les doubles
// r : rarete 1 a 3. e : effets au niveau 1, +25 % par niveau (niveau 5 : le double). d : d'ou elle vient
const REL_MAX = 5, REL_K = (n) => 1 + .25 * (n - 1);
const REL_T = { pv: (v) => `+${v} % de PV`, at: (v) => `+${v} % d’attaque`, df: (v) => `+${v} % de défense`, fu0: (v) => `commence avec ${v} de Fureur`, gfu: (v) => `Fureur +${v} % plus vite`, vol: (v) => `récupère ${v} % des dégâts infligés`, regen: (v) => `+${v} % de PV à chaque tour`, epine: (v) => `renvoie ${v} % des dégâts`, etin: (v) => `étincelles +${v} %`, boss: (v) => `+${v} % de dégâts aux gardiens` };
const RELIQUES = {
  anneau: { n: 'Anneau de cuivre', r: 1, e: { at: 7 } }, medaillon: { n: 'Médaillon de bois', r: 1, e: { pv: 9 } }, boucle: { n: 'Boucle de fer', r: 1, e: { df: 12 } }, plume: { n: 'Plume légère', r: 1, e: { fu0: 20 } }, galet: { n: 'Galet poli', r: 1, e: { pv: 5, df: 6 } }, croc: { n: 'Croc ébréché', r: 1, e: { at: 4, etin: 12 } },
  ...Object.fromEntries(Object.entries({ feu: 'de braise', eau: 'de houle', nature: 'de sève', foudre: 'd’orage', lumiere: 'd’aurore', ombre: 'de minuit' }).map(([e, n]) => ['sceau_' + e, { n: 'Sceau ' + n, r: 2, el: e, e: { at: 14, pv: 8 } }])),
  calice: { n: 'Calice de rosée', r: 2, e: { regen: 4, pv: 6 } }, dague: { n: 'Dague assoiffée', r: 2, e: { vol: 10, at: 6 } }, cape: { n: 'Cape d’épines', r: 2, e: { epine: 15, df: 10 } }, cor: { n: 'Cor de guerre', r: 2, e: { gfu: 22, at: 5 } },
  larme: { n: 'Larme de Dormelac', r: 3, d: 'vesna', e: { pv: 14, regen: 4, df: 10 } }, coeur: { n: 'Cœur d’Ignaroc', r: 3, d: 'ignaroc', e: { at: 18, boss: 12 } }, couronne: { n: 'Couronne d’Astérion', r: 3, d: 'asterion', e: { at: 12, fu0: 30, gfu: 15 } },
  sablier: { n: 'Sablier de la Tour', r: 3, d: 'tour', e: { gfu: 30, pv: 10 } }, astre: { n: 'Astre du sommet', r: 3, d: 'tour', e: { pv: 12, at: 14, df: 12 } }, graine: { n: 'Graine-monde', r: 3, d: 'karapas', e: { pv: 18, df: 14, regen: 3 } }, nom: { n: 'Nom retrouvé', r: 3, d: 'sansvisage', e: { at: 14, pv: 12, gfu: 18 } },
};
function effetsRel(u, e) { const R_ = RELIQUES[u.rel]; if (!R_ || !u.rl || (R_.el && R_.el !== e)) return null; const o = {}; for (const q in R_.e) o[q] = R_.e[q] * REL_K(u.rl); return o; }
const texteRel = (id, n = 1) => Object.entries(RELIQUES[id].e).map(([q, v]) => REL_T[q](Math.round(v * REL_K(n)))).join(', ') + (RELIQUES[id].el ? ` (héros ${ELEM[RELIQUES[id].el]} seulement)` : '');
const REGLE = {};   // regle speciale du combat en cours : fu, soin, etin, dur, colere, lune

const formeDe = (u) => UNITES[u.id].formes.find((f) => f.id === u.f && f.s === u.s) || UNITES[u.id].formes.find((f) => f.s === u.s);
const nomDe = (u) => formeDe(u).n;
function statsDe(u, syn = []) {
  const [pv, at, df] = RANG[u.s], r = ROLES[UNITES[u.id].role], k = (1 + .06 * (u.niv - 1)) * (1 + .05 * (u.lien || 0)), b = { pv: 1, at: 1, df: 1 }, e = formeDe(u).e;
  for (const s of syn) { const x = s.effet(u, e); if (x) for (const q in x) b[q] = (b[q] || 1) + x[q]; }
  const re = effetsDe(u, e), ty = GENRE_K[UNITES[u.id].bete && typeDe(u.id)], ev = evDe(u); if (ev >= 2) for (const q of ['pv', 'at', 'df']) b[q] += ev >= 4 ? .2 : .1; if (ev >= 4) re.fu0 = (re.fu0 || 0) + 40; for (const q of ['pv', 'at', 'df']) if (re[q]) b[q] += re[q] / 100; const pl = re.plat, z = u.bot ? forceNiv(u.niv) : 1;
  return { pv: Math.round((pv * r.pv * k * (ty?.pv || 1) + pl.pv) * b.pv * z), at: Math.round((at * r.at * k * (ty?.at || 1) + pl.at) * b.at * z), df: Math.round((df * r.df * k * (ty?.df || 1) + pl.df) * b.df * z), e, ef: re };
}
// les ennemis et les bots suivent : leur force monte avec le niveau, comme l'equipement du joueur
const forceNiv = (n) => 1 + .3 * Math.min(1, (n - 1) / 9) + 2 * Math.min(1, Math.max(0, n - 8) / 80), CRIT = 5, CDMG = 50;
const puissance = (u, syn) => { const s = statsDe(u, syn), e = s.ef, v = (q) => e[q] || 0, c = Math.min(100, CRIT + v('crit')) / 100 * (CDMG + v('cdmg')) / 100; return Math.round(s.pv * .35 * (1 + (v('regen') * 5 + v('epine') * .3) / 100) + s.at * 3.2 * (1 + c) / 1.025 * (1 + (v('gfu') * .3 + v('ult') * .3 + v('etin') * .15 + v('boss') * .15 + v('vol') * .8 + v('fu0') * .12 + v('soin') * .2) / 100) * (evDe(u) ? 1.12 : 1) + s.df * 1.4); };

// ---------------------------------------------------------------- synergies
const SYNERGIES = [
  { id: 'cercle', n: 'Cercle des six', t: '6 éléments différents : +12 % à toutes les stats', si: (E) => new Set(E.map((u) => formeDe(u).e)).size >= 6, effet: () => ({ pv: .12, at: .12, df: .12 }) },
  { id: 'vapeur', n: 'Vapeur', t: 'Tizon et Nérine : les étincelles frappent encore plus fort', duo: ['tizon', 'nerine'], effet: () => null, spark: .35 },
  { id: 'eclipse', n: 'Éclipse', t: 'Morfil et Aubelin : le combat commence avec 40 % de Fureur', duo: ['morfil', 'aubelin'], effet: () => null, fureur: 40 },
  { id: 'orage', n: 'Orage au bois', t: 'Éclisse et Broussart : +20 % d’attaque pour eux deux', duo: ['eclisse', 'broussart'], effet: (u) => ['eclisse', 'broussart'].includes(u.id) ? { at: .20 } : null },
  { id: 'veille', n: 'Vieille garde', t: 'Broussart et Aubelin : +15 % de défense pour tous', duo: ['broussart', 'aubelin'], effet: () => ({ df: .15 }) },
  { id: 'forge', n: 'Leçon de forge', t: 'Tizon et Escarbille : +20 % d’attaque pour eux deux', duo: ['tizon', 'escarbille'], effet: (u) => ['tizon', 'escarbille'].includes(u.id) ? { at: .20 } : null },
  { id: 'banquise', n: 'Banquise', t: 'Nérine et Grésil : +20 % de PV et de défense pour eux deux', duo: ['nerine', 'gresil'], effet: (u) => ['nerine', 'gresil'].includes(u.id) ? { pv: .20, df: .20 } : null },
  { id: 'miel', n: 'Miel sauvage', t: 'Broussart et Mélisse : +12 % de PV pour toute l’équipe', duo: ['broussart', 'melisse'], effet: () => ({ pv: .12 }) },
  { id: 'sabbat', n: 'Sabbat', t: 'Morfil et Vespère : +20 % d’attaque pour eux deux', duo: ['morfil', 'vespere'], effet: (u) => ['morfil', 'vespere'].includes(u.id) ? { at: .20 } : null },
  { id: 'tambours', n: 'Tambours du ciel', t: 'Éclisse et Raifort : +20 % d’attaque pour eux deux', duo: ['eclisse', 'raifort'], effet: (u) => ['eclisse', 'raifort'].includes(u.id) ? { at: .20 } : null },
  { id: 'aube', n: 'Lever du jour', t: 'Aubelin et Oriflamme : +12 % de PV et de défense pour toute l’équipe', duo: ['aubelin', 'oriflamme'], effet: () => ({ pv: .12, df: .12 }) },
  { id: 'fourneau', n: 'Haut fourneau', t: 'Calcine et Escarbille : +20 % de PV et d’attaque pour elles deux', duo: ['calcine', 'escarbille'], effet: (u) => ['calcine', 'escarbille'].includes(u.id) ? { pv: .20, at: .20 } : null },
  { id: 'equipage', n: 'Vieil équipage', t: 'Ressac et Nérine : +20 % d’attaque pour eux deux', duo: ['ressac', 'nerine'], effet: (u) => ['ressac', 'nerine'].includes(u.id) ? { at: .20 } : null },
  { id: 'jardin', n: 'Jardin secret', t: 'Dionée et Mélisse : +12 % de PV et d’attaque pour elles deux', duo: ['dionee', 'melisse'], effet: (u) => ['dionee', 'melisse'].includes(u.id) ? { pv: .12, at: .12 } : null },
  { id: 'circuit', n: 'Court-circuit', t: 'Bobine et Éclisse : le combat commence avec 40 % de Fureur', duo: ['bobine', 'eclisse'], effet: () => null, fureur: 40 },
  { id: 'royale', n: 'Garde royale', t: 'Vermeil et Oriflamme : +15 % de défense pour toute l’équipe', duo: ['vermeil', 'oriflamme'], effet: () => ({ df: .15 }) },
  { id: 'remedes', n: 'Remèdes de sorcière', t: 'Corbin et Vespère : +20 % de PV et de défense pour eux deux', duo: ['corbin', 'vespere'], effet: (u) => ['corbin', 'vespere'].includes(u.id) ? { pv: .20, df: .20 } : null },
  { id: 'trinite', n: 'Trinité', t: 'Un tank, un soin et un héros de dégâts : +8 % à toutes les stats', si: (E) => ['tank', 'soin', 'degats'].every((x) => E.some((u) => typeDe(u.id) === x)), effet: () => ({ pv: .08, at: .08, df: .08 }) },
  { id: 'assaut', n: 'Assaut', t: '3 héros de dégâts : +30 % d’attaque et +15 % de PV pour toute l’équipe', si: (E) => E.filter((u) => ['degats', 'brute', 'assassin'].includes(typeDe(u.id)) && !UNITES[u.id].bete).length >= 3, effet: () => ({ at: .30, pv: .15 }) },
  { id: 'bastion', n: 'Bastion', t: '2 tanks : +15 % de défense et +8 % de PV pour toute l’équipe', si: (E) => E.filter((u) => typeDe(u.id) === 'tank').length >= 2, effet: () => ({ df: .15, pv: .08 }) },
  { id: 'choeur', n: 'Chœur de guerre', t: '3 soutiens : +5 % d’attaque pour tous, et le combat commence avec 40 % de Fureur', si: (E) => E.filter((u) => typeDe(u.id) === 'soutien').length >= 3, effet: () => ({ at: .05 }), fureur: 40 },
  { id: 'meute', n: 'Meute', t: '3 créatures ou plus : +25 % de PV et d’attaque pour elles', si: (E) => E.filter((u) => UNITES[u.id].bete).length >= 3, effet: (u) => UNITES[u.id].bete ? { pv: .25, at: .25 } : null },
  ...Object.keys(ELEM).map((e) => ({ id: 'r_' + e, n: 'Accord ' + ELEM[e], t: `2 alliés ${ELEM[e]} : +15 % d’attaque pour eux`, si: (E) => E.filter((u) => formeDe(u).e === e).length >= 2, effet: (u, x) => x === e ? { at: .15 } : null })),
];
const synergiesDe = (E) => SYNERGIES.filter((s) => s.duo ? s.duo.every((d) => E.some((u) => u.id === d)) : s.si(E));

// ---------------------------------------------------------------- combats
const DIFF = ['Normal', 'Difficile', 'Cauchemar', 'Légende'];
const LACS = [
  { n: 'La lisière', bg: 'bois', v: [['ronceline'], ['goutille', 'ronceline'], ['voltigerbe', 'voltigerbe']] },
  { n: 'Les herbes hautes', bg: 'bois', v: [['voltigerbe', 'ronceline', 'voltigerbe'], ['goutille', 'ronceline', 'ronceline'], ['voltigerbe', '*voltigerbe']] },
  { n: 'Le gué', bg: 'lacs', v: [['goutille', 'goutille', 'ronceline'], ['voltigerbe', 'goutille', 'voltigerbe'], ['goutille', '*goutille']] },
  { n: 'La rive froide', bg: 'lacs', v: [['goutille', 'voltigerbe', 'goutille'], ['ronceline', 'goutille', 'ronceline', 'voltigerbe'], ['*ronceline', '*goutille']] },
  { n: 'Le lac de Dormelac', bg: 'lacs', v: [['goutille', 'ronceline', 'goutille'], ['voltigerbe', 'goutille', 'voltigerbe', 'goutille'], ['vesna']] },
];
const VOLCAN = [
  { n: 'La plaine de cendres', bg: 'volcan', v: [['fumerolle', 'obsidard', 'fumerolle'], ['luisarde', 'fumerolle', 'luisarde'], ['*fumerolle', 'obsidard']] },
  { n: 'Les ponts d’obsidienne', bg: 'volcan', v: [['obsidard', 'luisarde', 'obsidard'], ['fumerolle', 'obsidard', 'luisarde', 'obsidard'], ['*obsidard', 'luisarde']] },
  { n: 'La mine de soufre', bg: 'volcan', v: [['luisarde', 'luisarde', 'fumerolle'], ['obsidard', 'luisarde', 'fumerolle', 'luisarde'], ['luisarde', '*luisarde', 'luisarde']] },
  { n: 'Le col des colosses', bg: 'caldeira', v: [['grondelave', 'obsidard'], ['luisarde', 'grondelave', 'fumerolle'], ['*grondelave', 'fumerolle']] },
  { n: 'Le trône d’Ignaroc', bg: 'caldeira', v: [['grondelave', 'fumerolle', 'obsidard'], ['grondelave', 'luisarde', 'grondelave'], ['ignaroc']] },
];
const CIEL = [
  { n: 'La plaine aux étoiles', bg: 'astre', v: [['astrenard', 'meduline', 'astrenard'], ['meduline', 'astrenard', 'meduline'], ['*astrenard', 'meduline']] },
  { n: 'Les racines de cristal', bg: 'astre', v: [['cervastral', 'astrenard'], ['meduline', 'cervastral', 'astrenard'], ['*cervastral', 'astrenard']] },
  { n: 'La lune basse', bg: 'astre', v: [['hibouscur', 'meduline', 'hibouscur'], ['hibouscur', 'cervastral', 'meduline'], ['hibouscur', '*hibouscur']] },
  { n: 'Les marches du ciel', bg: 'temple', v: [['cervastral', 'hibouscur', 'astrenard'], ['meduline', 'hibouscur', 'meduline', 'astrenard'], ['*meduline', '*hibouscur']] },
  { n: 'Le trône d’Astérion', bg: 'temple', v: [['astrenard', 'cervastral', 'hibouscur'], ['hibouscur', 'meduline', 'cervastral', 'astrenard'], ['asterion']] },
];
const DOS = [
  { n: 'La forêt sur l’écaille', bg: 'dos', v: [['tatouroc', 'coquelune', 'tatouroc'], ['coquelune', 'ronceline', 'coquelune', 'tatouroc'], ['*tatouroc', 'coquelune']] },
  { n: 'L’ours-clairière', bg: 'dos', v: [['oursylve', 'coquelune'], ['tatouroc', 'oursylve', 'coquelune'], ['*oursylve', 'coquelune']] },
  { n: 'Le marché des noms', bg: 'dos', v: [['oubliette', 'tatouroc', 'oubliette'], ['oubliette', 'coquelune', 'oubliette'], ['*oubliette', 'oubliette']] },
  { n: 'Sous la carapace', bg: 'coeur', v: [['oursylve', 'oubliette', 'tatouroc'], ['oubliette', 'grondelave', 'oubliette'], ['*tatouroc', '*oubliette']] },
  { n: 'Le cœur de Karapas', bg: 'coeur', v: [['oubliette', 'oursylve', 'oubliette'], ['coquelune', 'oubliette', 'tatouroc', 'oubliette'], ['karapas']] },
];
const ENVERS = [   // '@' : le reflet de ton heros le plus fort
  { n: 'La porte retournée', bg: 'envers', v: [['croquemalle', 'oubliette'], ['remontoir', 'croquemalle', 'remontoir'], ['*croquemalle', 'remontoir']] },
  { n: 'Le grenier sans fond', bg: 'envers', v: [['croquemalle', 'encrelune', 'croquemalle'], ['remontoir', 'encrelune', 'remontoir'], ['*encrelune', 'croquemalle', 'croquemalle']] },
  { n: 'L’heure arrêtée', bg: 'envers', v: [['remontoir', 'encrelune', 'remontoir'], ['croquemalle', 'miroitelle', 'remontoir'], ['*remontoir', 'miroitelle']] },
  { n: 'Le couloir des miroirs', bg: 'abime', v: [['encrelune', 'miroitelle', 'croquemalle'], ['*miroitelle', 'remontoir', 'remontoir'], ['miroitelle', '@', 'miroitelle']] },
  { n: 'Celui qu’on a oublié', bg: 'abime', v: [['oubliette', 'miroitelle', 'encrelune'], ['croquemalle', 'remontoir', 'miroitelle', 'oubliette'], ['sansvisage']] },
];
// q = numero du combat : chapitre * 100 + difficulte * 5 + rang
const CHAPITRES = [{ n: 'Les lacs', c: LACS, niv: [[1, 3, 5, 7, 10], [13, 16, 19, 23, 27], [31, 35, 40, 45, 50], [56, 62, 69, 77, 86]] }, { n: 'Le volcan', c: VOLCAN, niv: [[12, 15, 18, 21, 25], [29, 32, 36, 40, 44], [51, 55, 59, 62, 65], [74, 80, 86, 92, 98]], clef: 4 }, { n: 'Le ciel brisé', c: CIEL, niv: [[27, 30, 33, 37, 42], [46, 49, 52, 55, 58], [65, 68, 71, 75, 78], [87, 90, 93, 96, 100]], clef: 104 }, { n: 'Karapas', c: DOS, niv: [[45, 48, 51, 55, 60], [64, 67, 70, 74, 79], [83, 86, 88, 91, 95], [97, 99, 101, 103, 106]], clef: 204 }, { n: 'L’Envers', c: ENVERS, niv: [[60, 63, 66, 70, 75], [79, 82, 85, 88, 92], [95, 97, 99, 101, 104], [106, 108, 110, 112, 116]], clef: 304 }];
const niveau = (q) => { const ch = CHAPITRES[q / 100 | 0], k = q % 100, di = k / 5 | 0, i = k % 5; return { ch: q / 100 | 0, di, i, c: ch.c[i], niv: ch.niv[di][i] }; };
const rangDuNiveau = (n) => n <= 60 ? Math.min(6, Math.floor((n - 1) / 10) + 1) : n <= 80 ? 7 : 8;
const EN = { goutille: ['eau', 1, .95, .9], ronceline: ['nature', 1.15, .95, 1.1], voltigerbe: ['foudre', .85, 1.1, .75], vesna: ['eau', 9, 1.25, 1.1], fumerolle: ['feu', 1.2, .92, 1.3], obsidard: ['ombre', .95, 1.1, 1.1], luisarde: ['lumiere', .85, 1.15, .8], grondelave: ['feu', 1.7, 1.12, 1.2], ignaroc: ['feu', 8, 1.25, 1.15], astrenard: ['lumiere', .9, 1.2, .8], cervastral: ['nature', 1.45, 1, 1.2], hibouscur: ['ombre', 1, 1.15, 1], meduline: ['foudre', .9, 1.12, .9], asterion: ['lumiere', 9, 1.32, 1.15], coquelune: ['eau', 1.25, .95, 1.4], tatouroc: ['feu', 1.1, 1.1, 1.3], oursylve: ['nature', 1.8, 1.15, 1.1], oubliette: ['ombre', .95, 1.25, .8], karapas: ['nature', 12, 1.6, 1.25], croquemalle: ['nature', 1.4, 1.1, 1.35], encrelune: ['eau', 1.05, 1.1, 1], remontoir: ['foudre', .9, 1.25, .85], miroitelle: ['lumiere', .9, 1, .8], sansvisage: ['ombre', 12, 1.5, 1.2] };
// seuil : part des PV a retirer pour briser une charge ; coups : coups par heros vivant pour percer une bulle ; bonus : degats subis une fois etourdi ; souffle : degats d'un meteore sur les voisins ; renvoi : part des PV perdue par etoile renvoyee
const CHARGE = { seuil: .07, coups: 1.3, bonus: 1.5, souffle: .3, renvoi: .025 };
const seuilDe = (m, vifs) => m.meca === 'bulle' ? Math.ceil(vifs * CHARGE.coups) : (m.ref || m.max) * (m.vol ? .038 : CHARGE.seuil);
function ennemi(code_, niv, regle = {}) {
  const [code, trait] = code_.split('~');
  const geant = code[0] === '*', id = geant ? code.slice(1) : code, [e, a, b, c] = EN[id], [pv, at, df] = RANG[rangDuNiveau(niv)], k = 1 + .06 * (niv - 1), fo = (regle.force || 1) * forceNiv(niv);
  return { id, e, niv, geant, trait, boss: !!BOSS[id], charge0: BOSS[id]?.charge, meca: BOSS[id]?.meca, vol: BOSS[id]?.vol, force: BOSS[id]?.force, phase2: BOSS[id]?.phase2, n: BOSS[id]?.n || UNITES[id].n, pv: Math.round(pv * a * k * fo * 1.05 * (geant ? 4 : 1) * (trait ? 1.15 : 1)), at: Math.round(at * b * k * fo * .92 * (geant ? 1.35 : 1) * (regle.colere ? 1.2 : 1)), df: Math.round(df * c * k * (regle.dur ? 1.6 : 1)), h: (BOSS[id] || UNITES[id]).h, d: (BOSS[id] || UNITES[id]).d, hits: BOSS[id]?.hits || UNITES[id].formes[0].hits };
}
const degats = (a, d, k = 1) => a.at * a.at / (a.at + d.df) * avantage(a.e, d.e) ** (REGLE.lune ? 2 : 1) * k * 1.15;
const ULT = 2.1;
const xpPour = (n) => Math.round(9 * n ** 1.6), xpCombat = (niv) => Math.round(16 + 7.5 * niv ** 1.6), essCombat = (niv) => Math.round(8 + niv * 2.2);
const niveauMax = (u) => NIV_MAX[u.s];
function gagneXp(u, x) { let m = 0; if (u.niv >= niveauMax(u)) { u.xp = 0; return 0; } u.xp += x; while (u.niv < niveauMax(u) && u.xp >= xpPour(u.niv)) { u.xp -= xpPour(u.niv); u.niv++; m++; } if (u.niv >= niveauMax(u)) u.xp = 0; return m; }
function suites(u) { return UNITES[u.id].formes.filter((f) => f.s === u.s + 1 && !(u.id === 'tizon' && ((u.f === '6' && f.id === '9') || (u.f === '7' && f.id === '8')))); }

// ---------------------------------------------------------------- invocations
const PRIX = 100, PITIE = 15, TAUX = .15, VOEU = .5, LIEN_MAX = 10;
function tire(s, force, neuf) { s.pitie = (s.pitie || 0) + 1; const h = force || s.pitie >= PITIE || Math.random() < TAUX; if (h) s.pitie = 0; let L = h ? HEROS.filter((x) => x !== 'tizon' || Math.random() < .5) : betesDe(s); if (h && neuf) { const N = HEROS.filter((x) => x !== 'nerine' && !s.unites.some((u) => u.id === x)); if (N.length) L = N; } else if (h && HEROS.includes(s.voeu) && Math.random() < VOEU) L = [s.voeu]; return recoit(s, L[Math.random() * L.length | 0]); }
function recoit(s, id) { const u = s.unites.find((x) => x.id === id); if (!u) { const n = { id, s: 1, f: UNITES[id].formes[0].id, niv: 1, xp: 0, lien: 0 }; s.unites.push(n); return { id, neuf: true }; } if (u.lien < LIEN_MAX) { u.lien++; return { id, lien: u.lien }; } s.cristaux += 40; if (!UNITES[id].bete) s.souv = (s.souv || 0) + SOUV_DOUBLE; return { id, rendu: 40 }; }

// ---------------------------------------------------------------- arene : comptes bots
const PSEUDOS = ['Kaorin', 'LeDugong', 'Mamie_Critique', 'Pixelou', 'Sorbet', 'NoxBelette', 'Tartiflou', 'Zéphyrine', 'Croquemage', 'JeanTorche', 'Biscotte', 'Ravioleur', 'Lunatik', 'GrosMinou', 'Ordalie', 'PoissonLune', 'Cassoulet', 'Vesper', 'Moufette', 'Tonton_Garde', 'Ysaline', 'Barbotine', 'Patator', 'Grimoirette', 'ChouRouge', 'Ombreline', 'Dédé_le_Preux', 'Myrtille', 'Fracasse', 'Bouldogre', 'Pamplemage', 'Siroco', 'Aspirine', 'Trompette', 'Nimbus', 'Raclette', 'Écureuil', 'Hippolyte', 'Tisane', 'Marmotton', 'Galurin', 'Pétrichor', 'Loutre_Royale', 'Cornichon', 'Brindille', 'Foudrette', 'Gribouille', 'Capitaine_Flan', 'Silex', 'Bergamote', 'Turlupin', 'Ondine', 'Gourdin', 'Papillote', 'Quetsche', 'Rocambole', 'Saperlipop', 'Zigzag', 'Vermicelle'];
const alea = (g) => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const LIGUES = [[0, 'Bronze', '#c07a4a'], [1200, 'Argent', '#b8c4d8'], [1600, 'Or', '#f2c14e'], [2100, 'Platine', '#7ce0d8'], [2700, 'Légende', '#e87cff']], ligueDe = (p) => LIGUES.filter((l) => p >= l[0]).pop();
function niveauBot(p) { return Math.max(1, Math.min(95, Math.round(1 + (p - 820) / 28))); }
function bots(debut, maintenant = Date.now()) {   // chaque bot joue a son rythme, meme quand le jeu est ferme
  const h = Math.max(0, (maintenant - debut) / 36e5);
  return PSEUDOS.map((n, i) => {
    const r = alea(i * 7919 + 13), talent = r(), rythme = .4 + r() * 1.6, ph = r() * 6.28; const p = Math.round(840 + 2100 * (i / PSEUDOS.length) ** 1.35 + talent * 90 + rythme * 420 * (1 - Math.exp(-h / 1300)) + Math.sin(h / (5 + talent * 9) + ph) * 24);
    const niv = niveauBot(p), s = rangDuNiveau(niv), ids = [...HEROS].sort(() => 0), eq = []; for (const x of ids) eq.push([r(), x]); for (const x of BETES) eq.push([r() + (p < 1300 ? -.1 : .75), x]);
    const E = eq.sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, id]) => { const n2 = Math.max(1, niv - Math.floor(r() * 4)), s2 = Math.min(s, rangDuNiveau(n2)), fs = UNITES[id].formes.filter((f) => f.s === s2); return { id, niv: n2, s: s2, f: fs[r() * fs.length | 0].id, lien: Math.min(10, p > 1500 ? r() * 5 | 0 : 0), xp: 0, bot: 1 }; });
    return { n, p, niv, E, bot: true };
  }).sort((a, b) => b.p - a.p);
}
const gainArene = (moi, lui) => Math.max(8, Math.min(40, Math.round(22 + (lui - moi) / 14))), perteArene = (moi, lui) => Math.max(4, Math.min(20, Math.round(10 + (moi - lui) / 22)));

const DEPART = () => ({ v: 1, debut: Date.now(), cristaux: 100, essence: 0, pitie: 0, offert: false, son: 0, diff: 0, chap: 0, gagnes: {}, unites: [{ id: 'tizon', s: 1, f: '1', niv: 1, xp: 0, lien: 0 }, { id: 'goutille', s: 1, f: 'goutille', niv: 1, xp: 0, lien: 0 }, { id: 'ronceline', s: 1, f: 'ronceline', niv: 1, xp: 0, lien: 0 }], equipe: ['tizon', 'goutille', 'ronceline'], arene: { p: 1000, v: 0, d: 0 }, auto: false, vit: 1, vu: {}, rel: {}, stat: {}, succes: {}, jour: null, tour: 0, donj: {}, camp: 0, or: 0, ec: 0, sac: [], numO: 0, et: {}, cof: {}, but: 0, exp: null, expM: 0, mat: {}, souv: 0, epr: {} });
if (typeof module !== 'undefined') module.exports = { VOEU, BAT, ROLES,  RELIQUES, REL_MAX, effetsRel, texteRel, REGLE, rangDuNiveau, alea, ELEM, xpPour, UNITES, HEROS, BETES, CHAPITRES, niveau, CHARGE, seuilDe, BOSS, DIFF, SYNERGIES, synergiesDe, statsDe, ennemi, degats, ULT, xpCombat, essCombat, gagneXp, suites, COUT_EVO, niveauMax, bots, DEPART, RANG, forceNiv, CRIT, CDMG, tire, recoit, formeDe, puissance, avantage, PITIE, niveauBot };
