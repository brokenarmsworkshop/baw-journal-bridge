({idea,target,query,mode})=>{
 // Isoler la fiche puis actionner les contrôles du parcours. Aucun appel à answerWord.
 loadIdea(null);
 const $=id=>document.getElementById(id);
 const fill=(id,s)=>{const e=$(id);e.value=s;e.dispatchEvent(new Event('input',{bubbles:true}))};
 fill('ideaText',idea);
 const detected=picks.map(w=>[w.label,w.relation]);
 const trace=[],path=[],first={},seen=new Set();
 const pick=(key,w)=>{
  const choices=()=>Array.from($('options').querySelectorAll('button'));
  const match=()=>choices().find(b=>b.textContent===w);
  let b=match(),way='court';
  if(!b&&mode&& !$('moreWords').hidden){
   $('moreWords').click();b=match();way='étendu';
  }
  if(b){if(b.getAttribute('aria-pressed')!=='true')b.click();return way}
  if(!mode)return 'absent';
  const term=query[key]||w;
  fill('free',term);
  const buttons=()=>Array.from($('routes').querySelectorAll('button[data-route]'));
  const direct=()=>buttons().find(x=>x.dataset.route===key&&x.firstChild.textContent.endsWith(' › '+w));
  let route=direct();
  if(!route){
   const topic=Array.from($('routes').querySelectorAll('button[data-topic]')).find(x=>x.dataset.topic===target.domain);
   if(topic){topic.click();route=direct()}
  }
  if(!route)return 'absent';
  route.click();if(!$('confirmRoute'))return 'absent';
  $('confirmRoute').click();return 'recherche';
 };
 while(stepKey!=='order'){
  const k=stepKey;
  if(seen.has(k)||seen.size>30)throw Error('boucle '+k);
  seen.add(k);path.push(k);
  if(target[k]){
   first[k]=Array.from($('options').querySelectorAll('button'),b=>b.textContent);
   const way=pick(k,target[k]);
   trace.push([k,way]);
  }
  $('nextQ').click();
 }
 if(target.change){
  const button=Array.from($('order').querySelectorAll('button')).find(b=>b.getAttribute('aria-label')===target.change+' · 3 étoiles');
  if(button)button.click();
 }
 $('nextQ').click();
 if($('essentialKeep'))$('essentialKeep').click();
 $('nextQ').click();
 if(stepKey!=='compass')throw Error('fiche inaccessible');
 const sheet=projectSheet(),observed={};
 for(const k of Object.keys(target)){
  const q=prompts.find(x=>x[0]===k);
  observed[k]=k==='change'?sheet.axesPrioritaires:k==='needs'||k==='skills'?listFor(k):sheet.caracteristiques[q[2]]||[];
 }
 return {trace,path,first,detected,observed,sheet,trial:$('trialExample').textContent,locked:$('prepareAdvice').disabled};
}
