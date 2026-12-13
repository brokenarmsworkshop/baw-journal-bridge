// Scénario local, sans événement de production.
const story = [
 {id:"idea",name:"Un potager",date:"10 déc.",state:"Acquis",x:0,y:0,
  note:"Tu as choisi de cultiver sur le balcon. Ton idée reste ici quand tu explores une autre piste."},
 {id:"light",name:"Observer le soleil",date:"11 déc.",state:"Acquis",x:83,y:78,from:"idea",
  note:"Tu as relevé trois heures de soleil le matin. Ce relevé aide à choisir une plante."},
 {id:"pot",name:"Choisir un bac",date:"12 déc.",state:"En cours",x:0,y:163,from:"light",
  note:"Mesure la place libre avant de choisir un bac. Tu peux aussi explorer les variétés adaptées à la lumière."},
 {id:"mint",name:"Essayer la menthe",date:"13 déc.",state:"Suggestion",x:108,y:225,from:"light",
  note:"Avec du soleil le matin, la menthe est une piste. Vérifie le drainage avant tout achat. Tu peux revenir au bac sans valider cette piste."}
];
