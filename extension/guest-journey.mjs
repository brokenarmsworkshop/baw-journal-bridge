export function guestJourney({access="",drafted=false,reviewed=false,restored=false}={}){
 const limits={
  login:"Le chat vous demande de vous connecter. Vous pouvez continuer avec le cadrage local.",
  limit:"Vous signalez une limite du chat. Conservez votre travail avant de réessayer.",
  unavailable:"Vous signalez que le chat ne répond pas. Vous pouvez poursuivre et sauvegarder ici."
 };
 if(reviewed)return {
  label:restored?"Parcours relu et rouvert depuis un fichier":"Premier acquis relu",
  next:restored?"Ce jalon est franchi. Le fichier a permis la reprise. Choisissez maintenant un essai à mener.":"Exportez le parcours. Le jalon de reprise est vérifiable en rouvrant le fichier dans un Bridge vide.",
  limit:limits[access]||""
 };
 if(drafted)return {
  label:"Cadrage à relire",
  next:"Vérifiez que le cadrage contient un objectif, une action faisable et un signe de réussite. Conservez-le ensuite dans Capitaliser.",
  limit:limits[access]||""
 };
 return {
  label:"Idée préparée",
  next:access==="guest"?"Collez la consigne dans le chat. Revenez avec un résultat à relire ou choisissez le cadrage local.":"Essayez le chat invité si le site le propose, ou avancez avec le cadrage local.",
  limit:limits[access]||""
 };
}

export function guestPrompt(idea){
 return ["Aide-moi à transformer mon idée en un premier essai réalisable.",
  "Pose une seule question si une information essentielle manque. Ensuite, propose un objectif concret, un petit essai réalisable sans achat ni compte supplémentaire, un signe observable de réussite et un point encore à vérifier.",
  "Distingue ce que je t’ai dit de tes suggestions. N’affirme pas que l’essai a été réalisé.",
  "Mon idée :",idea.trim()].join("\n\n");
}

export function localOutline(idea){
 return ["# Mon premier essai","## Idée",idea.trim(),
  "## Objectif","Quel changement voudrais-je observer, et pour qui ?",
  "## Premier geste","Quelle action simple puis-je faire ou essayer avec ce que j’ai déjà ?",
  "## Signe de réussite","Qu’est-ce qui me permettra de dire que l’essai a fonctionné ?",
  "## Fait observé ou question à vérifier","Qu’ai-je observé, ou que dois-je vérifier avant de poursuivre ?"].join("\n\n");
}
