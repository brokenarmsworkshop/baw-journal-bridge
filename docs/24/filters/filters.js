// Fonction pure. Aucun stockage, aucune requête, aucune dépendance au DOM.
// Retour au classement standard sans modifier le répertoire ni les fiches.
const associationsActives=true;
// Le + isolé laisse intacts C++, les numéros internationaux et les quantités.
function expandConnectors(text){
 if(!associationsActives)return text;
 return text.replace(/🚫/gu,' sans ').replace(/(^|\s)\+(?=\s|$)/gu,'$1avec');
}
function filterIdea(text,catalogue){
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
 const terms=new Map();
 for(const [id,label,axis,list] of catalogue.terms){
  for(const name of list.split('|'))terms.set(normalize(name),{id,label,axis});
 }
 // Pluriels réguliers. Une entrée explicite du lexique prime toujours.
 for(const [key,value] of [...terms]){
  if(/^[a-z]{5,}$/.test(key)&&!/[sxz]$/.test(key)&&!terms.has(key+'s'))terms.set(key+'s',value);
 }
 const found=new Map();
 for(const clause of expandConnectors(text).split(/[.,;:!?\n]+/)){
  const words=normalize(clause).split(' ');
  let relation='yes',previous=null;
  for(let i=0;i<words.length;i++){
   const word=words[i];
   let match,end=Math.min(words.length,i+5);
   for(;end>i;end--){
    match=terms.get(words.slice(i,end).join(' '));
    if(match)break;
   }
   if(!match){
    // « sans domicile » décrit une situation, la suite reste une intention.
    if(word==='sans'&&['abri','domicile','logement'].includes(words[i+1]))continue;
    if(['sans','ni','exclure','sauf'].includes(word)||word==='pas'&&words[i+1]!=='quoi')relation='no';
    if(word==='mais')relation='but';
    if(word==='et'&&relation!=='no')relation='and';
    if(word==='avec')relation='yes';
    if(word==='ou'&&words[i+1]!=='en'){
     if(previous&&!['no','maybe'].includes(previous.relation))previous.relation='or';
     relation='or';
    }
    if(['eventuellement','optionnel','possible'].includes(word)||word==='peut'&&['etre','petre'].includes(words[i+1])){
     if(previous&&i===previous.end)previous.relation='maybe';
     else relation='maybe';
    }
    continue;
   }
   const item={...match,relation,source:words.slice(i,end).join(' '),end};
   if(found.has(match.id)){
    const old=found.get(match.id);
    if(old.relation!==relation&&[old.relation,relation].includes('no'))old.relation='maybe';
    previous=old;
   }else{
    found.set(match.id,item);
    previous=item;
   }
   i=end-1;
   if(relation!=='no')relation='yes';
  }
 }
 return [...found.values()].map(({end,...item})=>item);
}
if(typeof module!=='undefined'&&module.exports)module.exports=filterIdea;
