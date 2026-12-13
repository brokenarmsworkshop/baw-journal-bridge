const $ = selector => document.querySelector(selector);
const map = cytoscape({
 container:$("#map"), minZoom:0.35,maxZoom:2.5,autoungrabify:true,
 boxSelectionEnabled:false,selectionType:"single",
 style:[
  {selector:"node",style:{label:"data(name)",color:"#fff","font-size":14,
   "text-margin-y":-9,"text-outline-color":"#142340","text-outline-width":2,
   "background-color":"#83efce","border-color":"#86efda","border-opacity":0.24,"border-width":9,width:19,height:19}},
  {selector:'[state="En cours"]',style:{shape:"diamond","background-color":"#ffc773","border-color":"#ffc773",width:28,height:28}},
  {selector:'[state="Suggestion"]',style:{shape:"star","background-color":"#d6afff","border-color":"#cf9bff",width:30,height:30}},
  {selector:"node:selected",style:{"underlay-color":"#fff","underlay-opacity":0.19,"underlay-shape":"ellipse","underlay-padding":13}},
  {selector:"edge",style:{width:2,"line-color":"#7bcbbc"}},
  {selector:'edge[kind="Suggestion"]',style:{"line-style":"dashed","line-color":"#d6afff"}}
 ]
});
function select(item){
 map.$("node:selected").unselect();
 map.$id(item.id).select();
 for(const button of $("nav").children) button.setAttribute("aria-pressed",button.id===item.id);
 $("#note").textContent=item.name+" · "+item.note;
}
function add(item){
 map.add({data:item,position:{x:item.x,y:item.y}});
 if(item.from)map.add({data:{source:item.from,target:item.id,kind:item.state}});
 const button=document.createElement("button");
 button.id=item.id;
 button.textContent=item.name;
 const detail=document.createElement("small");
 detail.textContent=item.date+"  ·  "+item.state;
 button.append(detail);
 button.onclick=()=>select(item);
 $("nav").append(button);
}
function center(){map.resize();map.fit(map.elements(),28);}
story.slice(0,3).forEach(add);
select(story[2]);
center();
map.on("tap","node",event=>select(event.target.data()));
map.on("unselect","node",event=>{
 if(!map.$("node:selected").length)queueMicrotask(()=>{
  if(!map.$("node:selected").length)map.$id($("nav [aria-pressed=true]").id).select();
 });
});
new ResizeObserver(center).observe($("#map"));
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const effects=$("input");
function clearStars(){ $("#stars").replaceChildren(); }
function preferences(){
 effects.disabled=reduced.matches;
 if(reduced.matches)effects.checked=false;
 clearStars();
}
preferences();
reduced.onchange=preferences;
effects.onchange=clearStars;
document.addEventListener("visibilitychange",clearStars);
map.on("viewport resize",clearStars);
$("#reset").onclick=center;
$("#discover").onclick=()=>{
 const item=story[3];
 if(map.$id(item.id).length)return;
 add(item);
 select(item);
 $("#discover").hidden=true;
 $("#mint").focus({preventScroll:true});
 center();
 if(!effects.checked||reduced.matches||document.hidden)return;
 const {x,y}=map.$id(item.id).renderedPosition();
 for(let n=0;n<12;n++){
  const star=document.createElement("i");
  star.textContent="✦";
  star.style.left=x+"px";
  star.style.top=y+"px";
  $("#stars").append(star);
  const a=n*Math.PI/6,r=n%2?38:58;
  star.animate([{transform:"translate(-50%,-50%) scale(.3)"},{opacity:1,offset:.35},
   {transform:"translate("+Math.cos(a)*r+"px,"+Math.sin(a)*r+"px) scale(.6)",opacity:0}],
   {duration:740,easing:"ease-out"}).onfinish=()=>star.remove();
 }
};
