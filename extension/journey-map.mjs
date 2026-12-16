export function journeyPoints(draft){
 if(!draft?.idea.trim())return [];
 const points=[{id:"idea",label:"Idée",text:draft.idea}];
 if(draft.cadrage)points.push({id:"outline",parent:"idea",label:"Cadrage",text:draft.cadrage});
 if(draft.quest?.artifact)points.push({id:"acquis",parent:"idea",label:"Acquis",text:draft.quest.artifact,state:draft.quest.state==="validated"?"Relu":"Validation retirée"});
 draft.entries.forEach((entry,index)=>{
  const id="decision-"+index;
  const state=entry.events.at(-1).state;
  points.push({id,parent:"idea",label:"Décision "+(index+1),text:entry.text,state});
  if(entry.evidence)points.push({id:id+"-evidence",parent:id,label:"Preuve référencée",text:entry.evidence,state:"Renseignée par vous"});
  if(entry.nextAction)points.push({id:id+"-next",parent:id,label:"Prochain geste",text:entry.nextAction,resume:state==="validé",handoff:journeyHandoff(draft.idea,entry)});
 });
 return points;
}

export function journeyHandoff(idea,entry){
 if(entry?.events.at(-1)?.state!=="validé"||!entry.nextAction)return "";
 return [
  "Je souhaite reprendre ce projet. Le texte ci-dessous est mon contexte de travail.",
  "Idée de départ : "+idea,
  "Décision conservée : "+entry.text,
  ...(entry.evidence?["Référence de preuve à vérifier : "+entry.evidence]:[]),
  "Prochain geste : "+entry.nextAction,
  "Aide-moi à préparer ce geste. Indique les éléments à vérifier avant de l’entreprendre."
 ].join("\n\n");
}

export function branchPositions(points){
 const positions={};
 const branches=points.filter(point=>point.parent==="idea");
 let row=0;
 for(const branch of branches){
  const children=points.filter(point=>point.parent===branch.id);
  const height=Math.max(1,children.length);
  positions[branch.id]={x:170,y:(row+(height-1)/2)*70};
  children.forEach((child,index)=>{
   positions[child.id]={x:350,y:(row+index)*70};
  });
  row+=height;
 }
 positions.idea={x:0,y:Math.max(0,row-1)*35};
 return positions;
}

export function orbitalPositions(points){
 const positions={idea:{x:0,y:0}};
 const branches=points.filter(point=>point.parent==="idea");
 const angleStep=2*Math.PI/Math.max(1,branches.length);
 const innerRadius=Math.max(126,branches.length*32);
 const outerRadius=innerRadius+155;
 function position(id,angle,radius){
  positions[id]={x:Math.cos(angle)*radius,y:Math.sin(angle)*radius};
 }
 branches.forEach((branch,index)=>{
  const angle=index*angleStep;
  position(branch.id,angle,innerRadius);
  const children=points.filter(point=>point.parent===branch.id);
  const spacing=Math.min(.70,angleStep/Math.max(1,children.length));
  children.forEach((child,childIndex)=>{
   position(child.id,angle+(childIndex-(children.length-1)/2)*spacing,outerRadius);
  });
 });
 return positions;
}

export function renderJourneyMap(container,draft){
 const points=journeyPoints(draft);
 if(!points.length){container.textContent="Aucune idée sauvegardée dans cette fenêtre.";return ()=>{};}
 const graph=document.createElement("div");
 graph.className="journey-graph";
 graph.setAttribute("aria-hidden","true");
 const list=document.createElement("ul");
 const listFold=document.createElement("details");
 const listSummary=document.createElement("summary");
 listSummary.textContent="Tous les repères";
 listFold.append(listSummary,list);
 const layout=document.createElement("div");
 layout.className="journey-map-layout";
 const detail=document.createElement("section");
 detail.className="panel journey-map-detail";
 detail.setAttribute("aria-label","Détail du repère");
 const title=document.createElement("h2");
 const text=document.createElement("p");
 text.className="history";
 const handoff=document.createElement("details");
 handoff.hidden=true;
 const summary=document.createElement("summary");
 summary.textContent="Relire la consigne de reprise";
 const prompt=document.createElement("textarea");
 prompt.readOnly=true;
 prompt.rows=8;
 prompt.setAttribute("aria-label","Consigne de reprise");
 const copy=document.createElement("button");
 copy.type="button";
 copy.textContent="Copier la consigne de reprise";
 const status=document.createElement("p");
 status.setAttribute("role","status");
 copy.addEventListener("click",async()=>{
  try{
   await navigator.clipboard.writeText(prompt.value);
   status.textContent="Consigne copiée.";
  }catch{
   prompt.focus();
   prompt.select();
   status.textContent="Consigne sélectionnée. Utilisez la commande de copie de Firefox.";
  }
 });
 handoff.append(summary,prompt,copy,status);
 const context=document.createElement("dl");
 context.className="journey-map-context";
 detail.append(title,text,context,handoff);
 const controls=document.createElement("div");
 controls.className="journey-map-controls";
 const fit=document.createElement("button");
 fit.textContent="Vue d’ensemble";
 const resume=document.createElement("button");
 resume.textContent="Aller au prochain geste";
 const orbit=document.createElement("button");
 orbit.type="button";
 orbit.textContent="Vue circulaire";
 orbit.setAttribute("aria-pressed","false");
 controls.append(fit,resume,orbit);
 layout.append(graph,detail);
 container.append(controls,layout,listFold);

 const branches={name:"preset",positions:branchPositions(points),padding:24};
 const circles={name:"preset",positions:orbitalPositions(points),padding:24};
 const cy=globalThis.cytoscape({
  container:graph,
  elements:points.flatMap(({id,label,parent,text})=>[
   {data:{id,label:parent==="idea"&&id.startsWith("decision-")?excerpt(text):label,branch:parent}},
   ...(parent?[{data:{id:"link-"+id,source:parent,target:id}}]:[])
  ]),
  layout:branches,
  autoungrabify:true,
  style:[
   {selector:"node",style:{label:"data(label)","text-valign":"center","text-wrap":"wrap","text-max-width":95,
    width:105,height:45,shape:"round-rectangle","background-color":"#24475e",color:"#fff","font-size":12}},
   {selector:"edge",style:{"curve-style":"unbundled-bezier","control-point-distances":[22,-22],"control-point-weights":[.30,.70],"target-arrow-shape":"triangle","line-color":"#718b9b","target-arrow-color":"#718b9b"}},
   {selector:".current",style:{"border-width":3,"border-color":"#78ded5"}}
  ]
 });
 function excerpt(value){
  const line=value.trim().replace(/\s+/g," ");
  return line.length>42?line.slice(0,39)+"…":line;
 }
 const byId=new Map(points.map(point=>[point.id,point]));
 const buttons=new Map();
 function select(point,center=false){
  cy.nodes().removeClass("current");
  const node=cy.getElementById(point.id);
  node.addClass("current");
  if(center){cy.zoom(Math.max(.9,cy.zoom()));cy.center(node);}
  title.textContent=point.label+(point.state?" · "+point.state:"");
  text.textContent=point.text;
  const decision=point.parent&&point.parent!=="idea"?byId.get(point.parent):point;
  context.replaceChildren();
  if(decision.id.startsWith("decision-")){
   const related=[decision,byId.get(decision.id+"-evidence"),byId.get(decision.id+"-next")];
   for(const item of related){
    if(!item||item.id===point.id)continue;
    const label=document.createElement("dt");
    const value=document.createElement("dd");
    label.textContent=item.label;
    value.textContent=item.text;
    context.append(label,value);
   }
  }
  context.hidden=!context.childElementCount;
  prompt.value=point.handoff||"";
  handoff.hidden=!prompt.value;
  handoff.open=false;
  status.textContent="";
  for(const [id,button] of buttons)button.setAttribute("aria-pressed",String(id===point.id));
 }
 for(const point of points){
  const button=document.createElement("button");
  const item=document.createElement("li");
  const parent=byId.get(point.parent);
  button.textContent=parent&&parent.id!=="idea"?parent.label+" · "+point.label:point.label;
  button.addEventListener("click",()=>select(point,true));
  buttons.set(point.id,button);
  item.append(button);
  list.append(item);
 }
 const next=points.findLast(point=>point.resume);
 resume.disabled=!next;
 if(!next)resume.title="Ajoutez un prochain geste à une décision validée dans le journal.";
 resume.addEventListener("click",()=>select(next,true));
 orbit.addEventListener("click",()=>{
  const circular=orbit.getAttribute("aria-pressed")!=="true";
  orbit.setAttribute("aria-pressed",String(circular));
  orbit.textContent=circular?"Vue en branches":"Vue circulaire";
  cy.layout(circular?circles:branches).run();
 });
 fit.addEventListener("click",()=>cy.fit(cy.elements(),24));
 cy.on("tap","node",event=>select(byId.get(event.target.id())));
 select(next||points[0]);
 return ()=>cy.destroy();
}
