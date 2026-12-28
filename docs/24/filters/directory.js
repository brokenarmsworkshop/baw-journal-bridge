// Les familles Bridge restent indépendantes des nomenclatures professionnelles.
const topicFields={domain:1,what:3,how:4,skills:5,needs:5,job:6};
function topicWords(topic,k){
 const i=topicFields[k];
 return !i?[]:i===1?[topic[1]]:topic[i];
}
const sourceTitles={job:'Métiers ROME',domain:'Domaines ROME',ability:'Compétences ROME',knowledge:'Savoirs ROME',naf:'Secteurs NAF'};
const directoryRows=[];
for(const [axis,path,ids] of rome.groups){
 for(const id of ids)directoryRows.push({axis,path,id,label:rome.labels[id]});
}
for(const label of Object.keys(rome.naf))directoryRows.push({axis:'naf',label,path:'Activités économiques'});
const normalLabels=rome.labels.map(searchKey);
const normalAliases=new Map(Object.entries(rome.aliases).map(([id,a])=>[Number(id),searchKey(a.join(' '))]));
const normalPaths=new Map(rome.groups.map(([,path])=>[path,searchKey(path)]));
const scopeSelect=byId('directoryScope');
scopeSelect.add(new Option('IA et métiers émergents','future'),1);
for(const [key,name] of Object.entries(sourceTitles))scopeSelect.add(new Option(name,key));
function directorySearch(query,host,offer){
 const scope=scopeSelect.value;
 const bits=query.split(' ').filter(Boolean);
 const contains=s=>bits.every(x=>x==='ia'?s.split(' ').includes(x):s.includes(x));
 function pages(rows,show){
  let index=0;
  function more(){
   const stop=Math.min(index+8,rows.length);
   while(index<stop)show(rows[index++]);
   if(index<rows.length)chip(host,'Voir la suite ('+(rows.length-index)+')',e=>{e.currentTarget.remove();more()});
  }
  more();
 }
 function route(key,label,prefix){
  const q=prompts.find(x=>x[0]===key);
  const [path,hint]=searchRoles[key]||['Portrait › '+q[2],q[1]];
  offer({key,label,path:prefix+' › '+path,hint});
 }
 function browse(t){
  host.replaceChildren();
  chip(host,'↶ Résultats',searchRoutes);
  writeLine(host,'h3',t[0]+' › '+t[1]);
  for(const k of Object.keys(topicFields)){
   for(const label of topicWords(t,k))route(k,label,t[1]);
  }
 }
 if(scope==='future'||(scope==='all'&&query)){
  const profiles=futureRoles.filter(([code,...fields])=>contains(searchKey((code.includes('.')?'IA intelligence artificielle ':'')+fields.join(' '))));
  if(profiles.length){
   writeLine(host,'h3','IA et métiers émergents · '+profiles.length);
   pages(profiles,([code,family,role,first,second])=>{
    const button=chip(host,family+' › '+role,()=>{
     host.replaceChildren();chip(host,'↶ Résultats',searchRoutes);
     writeLine(host,'h3',role);
     const [source,url]=futureSources[code.includes('.')?'CWA':code];
     const link=writeLine(host,'a',source+(code.includes('.')?' '+code:'')+' ↗');
     link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.style.color='var(--active)';
     route('job',role,family);
     writeLine(host,'small','Exemples proposés par Bridge. Choisis ce que tu sais faire ou ce pour quoi tu souhaites de l’aide.');
     for(const label of [first,second])for(const field of ['skills','needs'])route(field,label,family);
    });
    button.dataset.future=code;
   });
  }
  if(scope==='future')return;
 }
 const found=topics.filter(t=>contains(searchKey(t.flat().join(' '))));
 if((scope==='all'||scope==='topics')&&found.length){
  writeLine(host,'h3','Familles Bridge · '+found.length);
  pages(found,t=>{chip(host,t[0]+' › '+t[1]+' ›',()=>browse(t)).dataset.topic=t[1]});
 }
 if(scope==='topics'||scope==='field'||scope==='bridge'||scope==='all'&&query.length<3)return;
 function professional(row){
  const {axis,path,label,id}=row;
  const prefix=sourceTitles[axis]+' › '+path;
  const b=chip(host,prefix+' › '+label,()=>{
   host.replaceChildren();chip(host,'↶ Résultats',searchRoutes);
   writeLine(host,'h3',label);
   if(axis==='job')route('job',label,prefix);
   else if(axis==='domain'||axis==='naf')route('domain',label,prefix);
   else{
    route('skills',label,prefix);
    route('needs',label,prefix);
   }
   function linked(title,ids,types){
    const seen=new Set();
    const rows=directoryRows.filter(x=>types.includes(x.axis)&&ids.has(x.id)&&!seen.has(x.id)&&seen.add(x.id));
    if(rows.length){
     writeLine(host,'h3',title+' · '+rows.length);
     pages(rows,professional);
    }
   }
   if(axis==='naf')linked('Métiers associés',new Set(rome.naf[label]),['job']);
   if(axis==='job'){
    linked('Compétences et savoirs associés',new Set(rome.links.filter(x=>x[0]===id).map(x=>x[1])),['ability','knowledge']);
   }
   if(['ability','knowledge'].includes(axis))linked('Métiers associés',new Set(rome.links.filter(x=>x[1]===id).map(x=>x[0])),['job']);
   if(axis==='domain')pages(directoryRows.filter(r=>r.axis==='job'&&r.path.split(' › ').includes(label)),professional);
  });
  b.dataset.source=axis;
 }
 const exact=[],direct=[],others=[];
 for(const r of directoryRows){
  if(scope!=='all'&&scope!==r.axis)continue;
  const text=normalLabels[r.id]||searchKey(r.label);
  if(query&&text===query)exact.push(r);
  else if(contains(text))direct.push(r);
  else if(contains((normalPaths.get(r.path)||'')+' '+text+' '+(r.axis==='job'?normalAliases.get(r.id)||'':'')))others.push(r);
 }
 const rows=[...exact,...direct,...others];
 if(rows.length){
  writeLine(host,'h3','France Travail · '+rows.length+' correspondances');
  pages(rows,professional);
 }
}

// Indices de lecture locaux. Proposer une piste ne valide aucune réponse.
const readingHints={
 domain:{
  'Citoyenneté':['civisme','éducation civique','droits civiques','élections municipales','droit de vote','institutions démocratiques','conseil municipal','conseil citoyen','assemblée citoyenne','budget participatif','débat public','séance parlementaire'],
  'Éducation aux médias et à l’information':['éducation aux médias','fausses informations','littératie médiatique','vérification des faits','liberté de la presse','infox','désinformation','fausses nouvelles','fact checking','vérifier les sources','recouper les sources','esprit critique face aux médias'],
  'Souveraineté numérique':['autohébergement','auto héberger','autohéberger','réversibilité des données','portabilité des données','héberger soi même','maîtrise des données','indépendance numérique','réversibilité numérique','formats ouverts','logiciels libres','autonomie numérique','hébergement souverain'],
  'Jeunesse':['adolescents','colonie de vacances'],
  'Entraide':['échange de services','échanger des heures','banque du temps'],
  'Vie rurale':['bourg','commerce de village'],
  'Médico-social':['établissement médico social','accompagnement médico social','service médico social'],
  'Santé mentale':['souffrance psychique','souffrance psychologique','écoute psychologique','détresse psychologique'],
  'Accès aux soins':['renoncement aux soins','désert médical','faciliter les soins','médecine de proximité','soins pour tous'],
  'Proches aidants':['aidants','aidant familial','répit','relayer les familles'],
  'Autonomie et vieillissement':['personnes âgées','seniors','maintien à domicile','grand âge','maison de retraite'],
  'Accompagnement de fin de vie':['fin de vie','soins palliatifs'],
  'Protection de l’enfance':['aide sociale à l enfance','sortie de placement','jeunes placés','sortant de placement'],
  'Petite enfance':['crèches','crèche','bébés','nutrition infantile','jeunes enfants'],
  'Habitat inclusif':['habitat partagé','habitat accompagné','colocation accessible'],
  'Lutte contre la précarité':['précarité','surendettement','sans abri','sans domicile'],
  'Prévention des violences':['violences conjugales','harcèlement','victimes de violences','violences intrafamiliales'],
  'Accès aux droits':['droits sociaux','faire respecter leurs droits','aide juridique','accès au droit'],
  'Lien intergénérationnel':['intergénérationnel','intergénérationnelle','entre générations'],
  'Lien social':['solitude','isolement','voisinage','convivialité','entre voisins'],
  'Vie de quartier':['comité de quartier','voisins','fête de quartier','conseil de quartier'],
  'Médiation sociale':['médiateurs','apaiser les tensions','médiation de proximité'],
  'Participation citoyenne':['concertation','démocratie locale','budget participatif','débat public','participation des habitants'],
  'Engagement bénévole':['bénévolat','service civique','missions associatives','mécénat de compétences'],
  'Solidarité alimentaire':['entraide alimentaire','repas abordables','épicerie solidaire','aide alimentaire','invendus alimentaires','banque alimentaire','précarité alimentaire'],
  'Accueil et intégration':['accueil des réfugiés','réfugiés','nouveaux arrivants','accueil des migrants'],
  'Égalité territoriale':['fracture territoriale','déserts de services','territoires isolés'],
  'Égalité des chances':['autocensure','égalité des chances','reproduction sociale','mixité sociale'],
  'Lutte contre les discriminations':['discriminations','discrimination','préjugés','racisme','racistes','antisémitisme','antisémites','validisme','sexisme','homophobie','transphobie','âgisme','grossophobie','stéréotypes','discriminatoire'],
  'Égalité femmes-hommes':['égalité salariale','égalité professionnelle','parité','sexisme','mixité des métiers'],
  'Laïcité et dialogue':['différentes convictions','laïcité','dialogue interreligieux','diversité des convictions'],
  'Inclusion numérique':['illectronisme','fracture numérique','exclusion numérique'],
  'Insertion professionnelle':['retour à l emploi','insertion par l activité économique','chômeurs','réinsertion professionnelle'],
  'Accessibilité':['mobilité réduite','langue des signes','accessibilité universelle','accès en fauteuil'],
  'Éducation inclusive':['inclusion scolaire','scolarisation','école inclusive'],
  'Littoral':['trait de côte','dunes','érosion côtière','submersion marine','littoral'],
  'Zones humides':['marais','tourbière','tourbières','zone humide','mangroves'],
  'Prévention des risques':['incendies','crues','crue','inondations','ruissellement','incendie de forêt'],
  'Restauration écologique':['renaturer','renaturation','désimperméabiliser','restauration écologique'],
  'Agroforesterie':['agroforestiers','cultures sous arbres','bandes arborées','haies champêtres'],
  'Continuités écologiques':['trame verte','trame bleue','corridors écologiques','passages à faune'],
  'Sols vivants':['vie du sol','érosion des sols','vers de terre','santé des sols'],
  'Entrepreneuriat':['démarrage d une activité','création d entreprise','lancer une entreprise'],
  'Économie circulaire':['résidus','matières recyclées','valorisation des déchets'],
  'Jeu vidéo':['jeux vidéo','joueurs','gameplay'],
  'Eau et milieux aquatiques':['lacs','rivières','océans','marins','marin','littoral','eau','aquatique'],
  'Écologie forestière':['reboisement','arbres','forêts','sylviculture'],
  'Sciences naturalistes':['espèces','pollinisateurs','plantes','plancton','floraison','oiseaux'],
  'Urbanisme':['quartier','quartiers','urbains','urbaine','urbain','îlots de chaleur'],
  'Environnement':['polluants','carbone','littoral','pollution'],
  'Microélectronique':['puces électroniques','semi conducteurs','fabrication de puces'],
  'Industrie':['production industrielle','usine','chaîne de production','fabrication','production'],
  'Aéronautique':['espace aérien','aériens','avions'],
  'Archéologie':['archéologiques','fouilles','vestiges'],
  'Patrimoine':['sites archéologiques','collection','monuments','fonds historique'],
  'Bibliothèques et archives':['fonds historique','fonds documentaire','archives','ouvrage','ouvrages'],
  'Artisanat':['céramique','ébénisterie','poterie','tissage'],
  'Musique et création sonore':['synthétiseur','instrument','musicale','musiciens'],
  'Culture':['concerts','orchestre','cirque','médiathèque','atelier d écriture','spectacle vivant','littérature','interculturelle','théâtre','littéraire'],
  'Médiation scientifique':['chercheurs','scientifique','vulgarisation','conférence scientifique'],
  'Informatique':['calcul haute performance','serveurs','algorithmes'],
  'Bâtiment':['infrastructures','rénovation','bâtiments'],
  'Économie':['économiques','économique','macroéconomie'],
  'Sciences humaines':['travail nocturne','sociologie','transformations sociales'],
  'Accessibilité cognitive':['difficultés de coordination','troubles cognitifs'],
  'Sciences de l’atmosphère':['aérosols','aérosol','atmosphérique'],
  'Qualité de l’air':['particules fines','pollution atmosphérique'],
  'Handicap et inclusion':['handicap','handicaps'],
  'Cartographie':['cartographie','cartographier','géolocalisation'],
  'Physique':['cours de physique','physique quantique','sciences physiques','thermodynamique','électrolyse'],
  'Santé':['patients','patient','soins','médical','médicale','dentaires','hôpital'],
  'Transport ferroviaire':['rails','ferroviaire','trains'],
  'Transport maritime':['navires','bateaux','escales','port maritime'],
  'Mobilité':['covoiturage','trajet','trajets','véhicule','véhicules','bornes de recharge','circulation','propulsion','moteurs électriques','déplacements','transports','vélo','cyclable'],
  'Finance':['investisseurs','financement','banque'],
  'Construction bois':['chantier bois','ossature bois'],
  'Robotique':['robots','robot','robotisée'],
  'Matériaux':['matériau','nanocellulose','polymères','alliages','composites'],
  'Photonique':['calcul optique','fibres optiques'],
  'Biodiversité':['pollinisateurs','plantes','floraison','espèces','insectes'],
  'Agriculture':['agricoles','cultures agricoles','agriculteurs'],
  'Énergie':['énergies','éoliennes','batteries','batterie','énergétiques','électricité','solaire','éolien'],
  'Climat':['climatique','sécheresses','réchauffement','canicule','climatiques'],
  'Aménagement intérieur':['mon salon','pièce à vivre'],
  'Salons et foires':['stands','salon professionnel'],
  'Services de proximité':['salon de thé'],
  'Justice':['judiciaire','judiciaires']
 },
 what:{
  'Épicerie solidaire':['entraide alimentaire','épicerie sociale'],
  'Défi collectif':['défi écologique','défi citoyen','défi solidaire'],
  'Collectif':['action locale','groupe d habitants'],
  'Parcours':['service civique','promenade','itinéraire','visite guidée'],
  'Permanence':['permanences','point d accueil','point d écoute'],
  'Réseau d’entraide':['se relayer','réseau de solidarité','entraide entre','visites de convivialité'],
  'Groupe de parole':['partager son vécu','cercle de parole','entraide entre pairs'],
  'Mentorat':['mentors','parrainage','marrainage','mentorer'],
  'Café associatif':['café de quartier','café citoyen','café des habitants'],
  'Cantine participative':['cuisine partagée','cantine de quartier','cantine solidaire'],
  'Colocation':['partager un appartement','habitat partagé','cohabitation'],
  'Bibliothèque':['médiathèque','bibliothèque itinérante'],
  'Chantier participatif':['chantier collectif','plantation collective','restauration participative'],
  'Annuaire':['identifier les hébergements','lister les','répertoire des acteurs'],
  'Exposition':['expliquer au public','présenter','exposer','montrer','faire découvrir'],
  'Atlas':['sur une carte','cartographier','répartition','cartes'],
  'Formation':['former','initier','école d été'],
  'Kit pédagogique':['exercices scolaires','ressources pédagogiques'],
  'Festival scientifique':['festival de découverte scientifique','fête de la science'],
  'Instrument de musique électronique':['synthétiseur','synthétiseurs'],
  'Jumeau numérique':['maquettes numériques','réplique numérique'],
  'Agenda':['rendez vous','planifier des rendez vous'],
  'Maquette':['réalité virtuelle','maquettes','modélisation 3d'],
  'Galerie virtuelle':['espace virtuel','exposition virtuelle'],
  'Plan d’action':['choisir des investissements','prioriser'],
  'Carnet de suivi':['carnet','journal de bord'],
  'Événement':['soirée scientifique','réunir les habitants','organiser une rencontre','organiser une soirée','rassembler le public'],
  'Atelier':['initier','atelier participatif','organiser des expériences'],
  'Base de connaissances':['classer les études','répertorier','centraliser les connaissances'],
  'Démonstrateur':['faire une démonstration','montrer le fonctionnement'],
  'Simulateur':['simuler','simulation'],
  'Grille d’évaluation':['évaluer','critères d évaluation'],
  'Carte interactive':['cartographier','carte cliquable'],
  'Inventaire':['recenser','inventorier'],
  'Annuaire':['mettre en relation','répertorier les acteurs','répertorier les associations'],
  'Banc de test':['comparer la fiabilité','banc d essai'],
  'Tableau de bord':['suivre les indicateurs','visualiser les indicateurs'],
  'Guide pratique':['guide','pas à pas','pour débutants'],
  'Assistant local':['sur mon poste','assistant hors ligne'],
  'Prototype':['prototyper'],
  'Plan d’affaires':['business plan']
 }
};
const intentFormats=[
 [/\b(suivre|surveiller|mesurer|relever|observer|alerter|compter)\b/,['Tableau de bord','Observatoire','Carnet de suivi']],
 [/\b(comparer|arbitrer|estimer|prevoir|anticiper)\b/,['Grille d’évaluation','Tableau de bord','Simulateur']],
 [/\b(reperer|localiser|cartographier|geolocaliser)\b/,['Carte interactive','Inventaire','Atlas']],
 [/\b(illustrer|expliquer|montrer|demontrer)\b/,['Animation','Démonstrateur','Exposition']],
 [/\b(documenter|classer|numeriser|archiver)\b/,['Inventaire','Catalogue','Registre']],
 [/\b(visualiser|afficher|indicateurs)\b/,['Tableau de bord','Carte interactive']],
 [/\b(orienter|mettre en relation|relier|contacter)\b/,['Annuaire','Répertoire']],
 [/\b(simuler|tester|prototyper)\b/,['Simulateur','Maquette','Prototype']],
 [/\b(aider|accompagner|guider)\b/,['Guide pratique','Tutoriel']],
 [/\b(raconter|interviewer)\b/,['Podcast','Livre']],
 [/\b(analyser|etudier|documenter)\b/,['Étude','Base de connaissances']],
];
// Ces entrées ouvrent des pistes en recherche volontaire. Seules, elles
// n’autorisent pas une spécialisation du domaine dans la liste courte.
const explorationOnly=new Set([
 'maquette','robots','données','data','automatisation','llm','salon','maker',
 'attention','hérault','indépendant','transport','marche','plateau','diffusion',
 'bois','mémoire','transparence','éthique','intelligence artificielle','club',
 'santé','soins','artisanat','justice','nature','psychocriminologie'
]);
function positiveClauses(text){
 // Une exclusion coordonnée continue jusqu’à la prochaine proposition.
 return expandConnectors(text).split(/[.,;:!?\n]+/).map(part=>
  ' '+searchKey(part).replace(/\b(?:sans(?! (?:code|reseau|abri|domicile|logement)\b)|ni|sauf|exclure|pas de|pas d|aucun|aucune|hors(?! (?:ligne|connexion)\b))\b.*?(?=\b(?:avec|mais)\b|$)/g,' ')+' '
 ).join('|');
}
const planningFormats=[
 ['Agenda',/\b(agenda|rendez vous|rdv|creneaux?|rappels?)\b/,'dates et rendez-vous'],
 ['Feuille de route',/\b(roadmap|feuille de route|jalons?|grandes etapes|strategie)\b/,'grandes étapes et jalons'],
 ['Diagramme de Gantt',/\b(gantt|dependances?|durees?|chemin critique|enchainement)\b/,'durées et dépendances'],
 ['Plan d’action',/\b(plan d action|qui fait quoi|responsables?|attribuer|repartir les taches)\b/,'actions et responsables'],
 ['Planning de ressources',/\b(permanences?|benevoles|equipes|roulement|disponibilites?|occupation des salles|affectations?)\b/,'personnes et créneaux'],
 ['Tableau Kanban',/\b(kanban|avancement|en cours|a faire|suivi des taches)\b/,'tâches et avancement']
];
function planningChoices(text){
 if(!associationsActives)return [];
 const source=positiveClauses(text);
 if(!/\b(planifier|planifie|planning|planification|roadmap|feuille de route|gantt|kanban|plan d action|agenda)\b/.test(source))return [];
 const all=searchKey(text);
 const available=planningFormats.filter(([name,re])=>!labels('no').includes(name)&&(!re.test(all)||re.test(source)));
 const matches=available.filter(([,re])=>re.test(source));
 const direct=matches.filter(([name])=>source.includes(' '+searchKey(name)+' '));
 return [...new Set([...direct,...matches,...available.slice(0,4)])].slice(0,4);
}
// Croiser deux indices dans la même proposition. Une piste n'est jamais un choix.
const contextualPairs=[
 // Distinguer l’action collective, son support et son domaine d’application.
 [/\b(voter|debattre|deliberer|elire|simuler|proposer)\b/,/\b(elus|citoyens|lois|elections|parlementaire|municipal|conseil)\b/,
  ['Citoyenneté','Participation citoyenne'],['Débat public','Jeu de rôle']],
 [/\b(habitants|riverains|citoyens|jeunes)\b/,/\b(elus|besoins|municipal|consultation|expression publique|joutes oratoires)\b/,
  ['Participation citoyenne','Citoyenneté'],['Atelier','Consultation locale']],
 [/\b(verifier|recouper|decrypter|analyser|distinguer|reperer|demeler)\b/,/\b(rumeurs?|informations?|actualite|medias|articles? de presse|sources journalistiques|faits?|infox|fausses images)\b/,
  ['Éducation aux médias et à l’information'],['Atelier de vérification des sources','Grille d’analyse des médias']],
 [/\b(heberger|maitriser|reprendre le controle|migrer|changer|recuperer)\b/,/\b(donnees|fournisseur cloud|hebergeur|serveurs?|services numeriques)\b/,
  ['Souveraineté numérique'],['Plan de continuité numérique','Guide de choix']],
 [/\b(logiciels?|services?|outils?)\b/,/\b(libres?|proprietaires?|reversibilite)\b/,
  ['Souveraineté numérique'],['Migration vers des logiciels libres']],
 [/\b(journal|publier|donner la parole|temoignages?)\b/,/\b(jeunes|citoyens|habitants|quartiers?)\b/,
  ['Participation citoyenne'],['Journal','Podcast']],
 [/\b(habitants|voisins|quartiers?|residence|riverains)\b/,/\b(cafe|cantine|lieu de rencontre|friche|espace de rencontre)\b/,
  ['Vie de quartier','Lien social'],['Lieu','Collectif']],
 [/\b(cantine|cuisine|cuisiner|repas)\b/,/\b(voisins|ensemble|chacun|participatif|partager)\b/,
  ['Lien social'],['Cantine participative']],
 [/\b(cafe|bistrot)\b/,/\b(habitants|collectif|village|benevoles)\b/,
  ['Vie de quartier'],['Café associatif']],
 [/\b(espaces verts|potager|jardin)\b/,/\b(collectif|partage|residence|voisins)\b/,
  ['Vie de quartier'],['Jardin partagé','Jardin']],
 [/\b(surplus|invendus|aliments|alimentaire)\b/,/\b(redistribuer|associations|partager|cuisiner)\b/,
  ['Solidarité alimentaire'],['Réseau d’entraide','Atelier']],
 [/\b(retraites|aines|seniors)\b/,/\b(enfants|etudiants|cafe|rencontres?)\b/,
  ['Lien intergénérationnel'],['Réseau d’entraide']],
 [/\b(lire|lecture|histoires)\b/,/\b(enfants|retraites|lecteurs)\b/,
  ['Culture'],['Club de lecture']],
 [/\b(chambre|appartement|logement)\b/,/\b(partager|libre|cohabiter)\b/,
  ['Habitat inclusif'],['Colocation']],
 [/\b(institutions|habitants|voisins)\b/,/\b(dialogue|informer|porte a porte|mediation)\b/,
  ['Médiation sociale'],['Réseau d’entraide','Permanence','Événement']],
 [/\b(voisins|quartier|commercants|boutiques)\b/,/\b(personnes a la rue|sans domicile|petits services|demandes de courses)\b/,
  ['Lien social','Entraide'],['Réseau d’entraide','Annuaire','Plateforme']],
 [/\b(bourg|village)\b/,/\b(commerce|local vacant|societaires|racheter)\b/,
  ['Vie rurale'],['Coopérative','Collectif']],
 [/\b(associations?|benevoles|volontaires)\b/,/\b(missions|disposition|competences|volontariat)\b/,
  ['Engagement bénévole'],['Agenda','Service']],
 [/\b(quartiers?|villages?|immeubles|eleves)\b/,/\b(concerts?|orchestre|cirque|spectacles?)\b/,
  ['Culture'],['Événement','Atelier mobile']],
 [/\b(partager|mutualiser)\b/,/\b(espace de travail|bureaux|locaux)\b/,
  ['Vie associative'],['Lieu']],
 [/\b(heberger|accueillir|ouvrir)\b/,/\b(sans logement|sans abri|sans domicile)\b/,
  ['Solidarité'],['Accueil temporaire']],
 [/\b(visite|visites|balade)\b/,/\b(ville|village|touristique|patrimoine)\b/,
  ['Tourisme'],['Parcours']],
 [/\b(colonie|colonies|vacances)\b/,/\b(enfants|ados|jeunes)\b/,
  ['Jeunesse'],['Séjour adapté','Accueil de loisirs']],
 [/\b(activites|ateliers)\b/,/\b(apres l ecole|periscolaire|mercredi)\b/,
  ['Jeunesse'],['Accueil de loisirs']],
 [/\b(equipes?|club)\b/,/\b(sport|sportive|football|basket)\b/,
  ['Pratiques sportives'],['Club sportif']],
 [/\b(financer|investir|racheter)\b/,/\b(ensemble|collectivement|societaires)\b/,
  ['Économie sociale et solidaire'],['Coopérative','Collectif']],
 [/\b(etudiants?|lyceens?|retraites?)\b/,/\b(ecoles?|ecoliers|enfants)\b/,
  ['Lien intergénérationnel'],['Mentorat','Atelier']],
 [/\b(friche|local vacant|terrain vacant)\b/,/\b(rencontre|habitants|collectif)\b/,
  ['Vie de quartier'],['Lieu']],
 [/\b(cafe|bistrot)\b/,/\b(aines|seniors|retraites)\b/,
  ['Lien intergénérationnel'],['Café associatif']],
 [/\b(colonie|concerts?|tournoi|journee sportive)\b/,/\b(organiser|installer|reunir|creer)\b/,
  [],['Événement']],
 [/\b(espaces verts|potager)\b/,/\b(entretien|cultiver|amenager)\b/,
  [],['Jardin','Jardin partagé']],
 // Les publics ne sont jamais déduits de ces associations.
 [/\b(enfants?|eleves?|ecoles?|classe)\b/,/\b(handicap|dyspraxiques?|besoins particuliers|sourds?)\b/,
  ['Éducation inclusive','Handicap et inclusion'],['Kit pédagogique']],
 [/\b(femmes|filles|collegiennes|productrices|adolescentes)\b/,/\b(autonomie|emploi|emplois|metiers|education|stereotypes|formation|reconversion|menstruelles?)\b/,
  ['Égalité femmes-hommes'],[]],
 [/\b(jeunes|enfants|etudiants|eleves)\b/,/\b(retraites|seniors|aines|personnes agees)\b/,
  ['Lien intergénérationnel'],['Réseau d’entraide']],
 [/\b(repit|vacances|sejour|sortie)\b/,/\b(handicap|handicape|polyhandicap|aidants|invalidant)\b/,
  ['Proches aidants','Handicap et inclusion'],['Séjour adapté']],
 [/\b(habitants|voisins|riverains)\b/,/\b(ensemble|partager|collectif|rencontre|participer)\b/,
  ['Vie de quartier','Lien social'],['Collectif','Atelier']],
 [/\b(renaturer|restaurer|planter|remettre en etat|vegetaliser)\b/,/\b(marais|tourbieres?|rivieres?|zones? humides?|haies|dunes|arbres)\b/,
  ['Restauration écologique'],['Chantier participatif','Plan d’action']],
 [/\b(foret|arbres|arborees)\b/,/\b(paturages?|patures?|cultures?|parcelles|fermes?)\b/,
  ['Agroforesterie'],['Guide pratique']],
 // Milieux, observation et transmission
 [/\b(recits?|temoignages?|memoire|archives)\b/,/\b(siecle|epoque|decennies?|chronologie|19\d\d|18\d\d)\b/,
  ['Histoire sociale','Histoire locale'],['Recueil de témoignages','Frise chronologique']],
 [/\b(handicap|handicapes?|accessibilite)\b/,/\b(recits?|temoignages?|inclusion|parcours)\b/,
  ['Handicap et inclusion'],[]],
 [/\b(environnementa(?:l|le|ux|les)|ecologiques?|nature)\b/,/\b(recits?|raconter|expliquer|transmettre|decouvrir|sensibiliser)\b/,
  ['Éducation à l’environnement','Environnement'],['Carte narrative']],
 [/\b(cartes?|cartographier|localiser|geolocaliser)\b/,/\b(lieux|sites?|territoires?|recits?|donnees|releves|presence|polluants?)\b/,
  ['Cartographie','Géographie'],['Carte interactive','Tableau de bord']],
 [/\b(aerosols?|particules fines|pollution atmospherique|ozone)\b/,/\b(pics?|prevoir|anticiper|evolution|modeles?|mesures?)\b/,
  ['Sciences de l’atmosphère','Qualité de l’air','Climat'],['Modèle de prévision','Tableau de bord']],
 [/\b(fleuves?|rivieres?|bassins?|lacs?)\b/,/\b(oceans?|mers?|littoral|embouchures?|affluents?)\b/,
  ['Géographie','Hydrologie'],['Carte interactive','Atlas']],
 [/\b(plantes?|plancton|especes|faune|flore|sites archeologiques)\b/,/\b(reperer|illustrer|diversite|reconstituer|repartition|inventorier)\b/,
  [],['Atlas','Fiche de terrain']],
 [/\b(floraison|migration|saisons?|recoltes?)\b/,/\b(dates?|periodes?|comparer|mesurer)\b/,
  [],['Observatoire','Carnet de suivi']],
 [/\b(cultures?|plantations?)\b/,/\b(cacao|cafe|arbres|vergers?)\b/,
  ['Agronomie','Agroforesterie'],['Guide pratique','Fiche de terrain']],
 // Décrire, comparer, manipuler
 [/\b(maquettes?|visiter|visite|amenager)\b/,/\b(virtuelle?s?|batiments?|espaces?|locaux)\b/,
  ['Architecture'],['Maquette']],
 [/\b(3d|impression additive|imprime en relief)\b/,/\b(imprimer|imprime|objet|piece|modele)\b/,
  [],['Maquette','Prototype']],
 [/\b(illustrer|expliquer|demontrer)\b/,/\b(principe|phenomene|mecanisme|reaction|decomposition)\b/,
  [],['Simulateur','Animation']],
 [/\b(simuler|jouer|experimenter)\b/,/\b(classe|eleves|ecoliers|enseignement)\b/,
  [],['Jeu pédagogique','Jeu de société']],
 [/\b(documenter|etudier|enqueter)\b/,/\b(travail|pratiques|transformations|societe|emploi)\b/,
  ['Sciences humaines'],['Étude']],
 [/\b(comparer|evaluer|choisir|selectionner)\b/,/\b(?:comparer|evaluer|choisir|selectionner) (?:l interet de )?(?:(?:les|des|plusieurs|deux|trois|mes|nos) )?(materiaux|solutions|batteries|equipements|fournisseurs|isolants)\b/,
  [],['Guide pratique','Grille d’évaluation']],
 [/\b(fabrication|production|logistique)\b/,/\b(analyser|planifier|decaler|optimiser|automatiser)\b/,
  [],['Logiciel','Outil interne']],
 [/\b(arbitrer|prioriser|recommandations|aide a la decision)\b/,/\b(usages|conflits?|investissements|ressources|agents?|regles)\b/,
  [],['Outil interne','Grille d’évaluation']],
 [/\b(presenter|illustrer|expliquer)\b/,/\b(batiments?|vehicules?|infrastructures?)\b/,
  [],['Maquette','Démonstrateur']]
];
function readingSuggestions(key,text){
 if(!associationsActives||!Object.hasOwn(readingHints,key)||!text.trim())return [];
 const source=positiveClauses(text);
 const scores=new Map();
 const raw=' '+searchKey(text)+' ';
 const excluded=new Set(labels('no'));
 for(const [a,b,domains,objects] of contextualPairs){
  if(!source.split('|').some(part=>a.test(part)&&b.test(part)))continue;
  for(const label of key==='domain'?domains:objects){
   const term=' '+searchKey(label)+' ';
   if(!excluded.has(label)&&(!raw.includes(term)||source.includes(term)))scores.set(label,18);
  }
 }
 // Le modèle seul ne renseigne ni le lieu d’exécution ni le type de projet.
 if(/\b(?:llm|modele de langage)\b/.test(source)&&/\b(?:sur mon ordinateur|en local|hors ligne|sur mon poste)\b/.test(source)){
  if(key==='domain')scores.set('IA locale',90);
  if(key==='what'&&source.includes(' assistant documentaire '))scores.set('Assistant documentaire hors ligne',90);
 }
 function consider(label,phrase,weight){
  const term=searchKey(phrase);
  if(term.length<3)return;
  if(!source.includes(' '+term+' '))return;
  const score=weight+Math.min(term.length,60);
  if(score>(scores.get(label)||0))scores.set(label,score);
 }
 // Les noms des objets courants ne figurent pas tous dans les facettes.
 if(key==='what'){
  for(const name of ['Application','Logiciel','Livre','Jeu de société','Site web','Jeu vidéo','Environnement de travail'])consider(name,name,100);
 }
 for(const label of facets[key]){
  if(label==='Physique'&&/\b(activite|condition|personne|education|exercice) physique\b/.test(source))continue;
  consider(label,label,100);
 }
 for(const [label,words] of Object.entries(readingHints[key])){
  for(const word of words)consider(label,word,20);
 }
 for(const t of topics){
  if(key==='domain'){
   consider(t[1],t[1],100);
   for(const alias of t[2])if(!explorationOnly.has(alias))consider(t[1],alias,20);
  }
  for(const project of t[3])consider(key==='domain'?t[1]:project,project,200);
 }
 // Les formats possibles restent derrière les mots explicites du récit.
 if(key==='domain'&&/\b(rencontre|conference|soiree|ecole)\b/.test(source)&&/\b(recherche|chercheurs|scientifiques?)\b/.test(source))scores.set('Médiation scientifique',85);
 if(key==='what'){
  // Un contexte géographique ou technique précise le sens du verbe.
  const context=[
   [/\b(bornes|recharge|itineraire|localisation)\b/,['Carte interactive']],
   [/\b(experimenter|durabilite|faisabilite)\b/,['Prototype']],
   [/\b(traces|documentation|archives)\b/,['Registre']],
   [/\b(restauration|renovation|demolition)\b/,['Maquette']],
   [/\b(visualisation|flux de donnees|statistiques)\b/,['Tableau de bord']],
   [/\b(lieux|zones|espace aerien|forets?|quartiers?)\b/,['Carte interactive','Atlas']],
   [/\b(scenarios?|simulation|propulsion|modeliser|modelisation)\b/,['Simulateur','Maquette']],
   [/\b(investissements|entreprise|demarrage d une activite)\b/,['Plan d’affaires','Plan d’action']],
   [/\b(archives|collections?|objets archeologiques|fonds documentaire)\b/,['Catalogue','Inventaire','Base de connaissances']],
   [/\b(indicateurs|releves|pics|variations|circulation)\b/,['Tableau de bord','Observatoire']],
  ];
  for(const [pattern,formats] of [...context,...intentFormats]){
   if(!pattern.test(source))continue;
   for(const label of formats){
    if(excluded.has(label)||scores.has(label))continue;
    const term=' '+searchKey(label)+' ';
    if((' '+searchKey(text)+' ').includes(term)&&!source.includes(term))continue;
    scores.set(label,context.some(row=>row[0]===pattern)?7:5);
   }
  }
 }
 return [...scores.keys()].sort((a,b)=>scores.get(b)-scores.get(a)).slice(0,3);
}
