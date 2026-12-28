import {createNoise2D} from 'simplex-noise';

// Les gestes et les ondes SVG fonctionnent sans cette couche décorative.
function install(){
if(location.hash==='#natif')return;
const noise=createNoise2D();
const canvas=document.createElement('canvas');
canvas.setAttribute('aria-hidden','true');
canvas.style.cssText='position:absolute;left:-32px;top:-41px;width:210px;height:136px;pointer-events:none;z-index:1';
function context(surface){
 try{return surface.getContext('2d')}catch{return null}
}
const ctx=context(canvas);
if(!ctx)return;
const dpr=Math.min(devicePixelRatio,2);
canvas.width=210*dpr; canvas.height=136*dpr;
ctx?.setTransform(dpr,0,0,dpr,32*dpr,24*dpr);
const colors=['#48faff','#518aff','#b095ff','#fff1ac'];
const sprites=colors.map(color=>{
 const tile=document.createElement('canvas');
 tile.width=tile.height=64;
 const c=context(tile);
 if(!c)return null;
 const g=c.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'white');g.addColorStop(.13,color);g.addColorStop(.38,color+'65');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(0,0,64,64);
 return tile;
});
if(sprites.includes(null))return;
document.getElementById('anchor').append(canvas);
const dots=[],trail=[];
let disposed=false,slow=0,samples=0;
function dispose(){
 if(disposed)return;
 disposed=true;
 cancelAnimationFrame(request);
 dots.length=trail.length=0;
 canvas.remove();
 canvas.width=canvas.height=0;
 sprites.forEach(tile=>{tile.width=tile.height=0});
 delete window.sparkFX;
}
canvas.addEventListener('contextlost',dispose,{once:true});
window.addEventListener('pagehide',event=>event.persisted?clear():dispose());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!disposed)clear()});
function render(ms){
 if(disposed)return;
 const start=performance.now();
 try{frame(ms)}catch{dispose();return}
 // Fenêtre courte, uniquement sur les appels de dessin réellement effectués.
 if(performance.now()-start>8)slow++;
 if(++samples===12){
  if(slow>=5)dispose();
  samples=slow=0;
 }
}
let request,last,phase,beat,duration;
function clear(){
 if(disposed)return;
 cancelAnimationFrame(request);
 dots.length=trail.length=0;
 ctx.clearRect(-32,-24,210,136);
}
function glow(x,y,r,color,alpha,star=false){
 ctx.globalAlpha=Math.min(1,Math.max(0,alpha));
 ctx.drawImage(sprites[color],x-r,y-r,2*r,2*r);
 if(!star)return;
 ctx.fillStyle='#edffff';ctx.beginPath();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,d=r*(i%2?.09:.74);
  ctx.lineTo(x+d*Math.cos(a),y+1.35*d*Math.sin(a));
 }
 ctx.fill();
}
function emit(x,y,n,power,burst=false){
 for(let i=0;i<n&&dots.length<110;i++){
  const a=burst?Math.random()*5.2-3.1:Math.random()*Math.PI*2;
  const speed=power*(.35+Math.random()*.75);
  dots.push({x,y,vx:Math.cos(a)*speed+(burst?26:0),vy:Math.sin(a)*speed-(burst?42:9),
   pull:burst?260:34,age:0,life:burst?.78+Math.random()*.47:.28+Math.random()*.5,
   color:Math.random()<.54?0:Math.floor(Math.random()*4),r:2+Math.random()*4,star:i%9===0&&n>1});
 }
}
function frame(t){
 const dt=Math.min(.05,(t-last)/1000);
 last=t;
 ctx.clearRect(-32,-24,210,136);
 ctx.globalCompositeOperation='lighter';
 const returning=phase==='home';
 const base=document.getElementById('actor').getBoundingClientRect();
 function at(id){
  const m=document.getElementById(id).getScreenCTM();
  return {x:m.e-base.left,y:m.f-base.top};
 }
 const f=at('flame'),hand=at('point');
 if(phase==='charge'){
  const u=t/duration;
  for(let i=0;i<2;i++){
   const a=u*Math.PI*4.5+i*Math.PI;
   const amp=21/Math.pow(Math.cos(a)**6+Math.sin(a)**6,1/6);
   const x=22+amp*Math.cos(a),y=39+amp*Math.sin(a);
   glow(x,y,9,i,.92,true);
   if(u>.12&&Math.random()<dt*28)emit(x,y,1,22);
  }
  if(u>.43 && u<.82)glow(hand.x,hand.y,9,0,.62);
  if(u>.82 && !beat){emit(44,34,12,43,true);beat=1}
  glow(22,42,32,1,.19+.28*u);
 }else if(!returning&&t<550){
  const u=t/550;
  for(let i=0;i<24;i++){
   const a=i*2.4+u*3,r=(1-u)*(19+i*1.6)+2;
   glow(22+Math.cos(a)*r,45+Math.sin(a)*r*.69,3+i%3,i%3,Math.sin(u*Math.PI),i%8===0);
  }
  glow(22,45,24,0,.7*u);
 }
 const from=returning?190:90,to=returning?910:duration;
 if(phase==='out'&&t<760)glow(41,36,55,1,.9*Math.sin(t/760*Math.PI));
 if(phase!=='charge'&&t>from&&t<to){
  if(!beat){emit(f.x,f.y,36,102,true);beat=1}
  emit(f.x,f.y,Math.max(1,Math.round(dt*70)),28);
  trail.push({...f,t});
  glow(f.x,f.y,31,1,.28);
 }
 if(phase==='out'&&t>860&&t<2440){
  if(beat===1){emit(43,37,14,66,true);beat=2}
  const u=(t-860)/1580;
  if(Math.random()<dt*32)emit(hand.x,hand.y,1,29);
  glow(hand.x,hand.y,10,0,.65*Math.sin(u*Math.PI),true);
  if(t>1530&&t<2110){
   const u=(t-1530)/580;
   glow(22,45,22,0,.45*Math.sin(u*Math.PI));
   for(let j=0;j<12;j++){
    const q=(u+j/12)%1;
    glow(hand.x+(22-hand.x)*q,hand.y+(45-hand.y)*q+8*Math.sin(q*Math.PI),2.6,0,.85*Math.sin(u*Math.PI));
   }
  }
 }
 if(returning&&t>865&&beat===1){emit(22,45,26,72,true);beat=2}
 while(trail.length&&t-trail[0].t>310)trail.shift();
 for(const v of trail){
  const k=1-(t-v.t)/310;
  glow(v.x,v.y,12*k,1,.16*k);
  glow(v.x,v.y+7*Math.sin(v.t*.017),4*k,0,.58*k);
 }
 for(let i=dots.length-1;i>=0;i--){
  const p=dots[i];
  p.age+=dt;
  if(p.age>p.life){dots.splice(i,1);continue}
  p.vx+=noise(p.x*.026,t*.002)*dt*70;
  p.vy+=dt*p.pull;p.x+=dt*p.vx;p.y+=dt*p.vy;
  if(p.y>76&&p.vy>0){if(p.vy>78)p.flash=.13;p.y=76;p.vy*=-.54;p.vx*=.8}
  if(p.flash>0){glow(p.x,p.y,6,p.color,p.flash*6,true);p.flash-=dt}
  const k=1-p.age/p.life;
  glow(p.x,p.y,p.r*(.6+k),p.color,k*(.8+.2*Math.cos(p.age*25)),p.star);
 }
}
function play(kind,animation,manual=false){
 clear();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 phase=kind;last=beat=0;
 duration=animation.effect.getTiming().duration;
 const end=duration+(kind==='out'?2600:0);
 function tick(){
  if(disposed||animation.playState==='idle')return;
  // Après le vol, laisser mourir la traînée sur la même ligne de temps.
  const t=animation.playState==='finished' && animation.startTime!=null
   ? document.timeline.currentTime-animation.startTime : animation.currentTime;
  if(t>=end){clear();return}
  render(t||0);
  if(!disposed)request=requestAnimationFrame(tick);
 }
 if(!manual)request=requestAnimationFrame(tick);
}
window.sparkFX={clear,play,render};
}
install();
