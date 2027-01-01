'use strict';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const motionEnabled=()=>readPref('effects','auto')==='auto'?!reducedMotion.matches:readPref('effects','auto')==='yes';
const animationOption=(id='liveEffects')=>switchCheck(id,'Живые фоны и анимации',motionEnabled());
function motionType(){
  const s=slug.split('-')[0];
  if(s==='frost')return 'snow';
  if(['shaman'].includes(profile.cls)&&s!=='restoration'||s==='devastation')return 'storm';
  if(['fire','destruction','fury','retribution','vengeance','havoc','blood'].includes(s))return 'fire';
  if(['druid','hunter','monk'].includes(profile.cls))return 'leaves';
  if(['priest','paladin'].includes(profile.cls)&&s!=='shadow')return 'stars';
  if(['warrior','rogue'].includes(profile.cls))return 'shards';
  return 'arcane';
}
let skyFrame=0,skyMode='',lootTimeout;
function runSky(){
  cancelAnimationFrame(skyFrame);skyFrame=0;
  const canvas=$('sky'),key=motionType(),tone=themeProperties[slug];
  const on=motionEnabled()&&!smallMode&&!document.hidden;
  canvas.hidden=!on;
  if(!on)return;
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
  const w=innerWidth,h=innerHeight,scale=Math.min(devicePixelRatio,1.3,1750/w);
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  ctx.scale(scale,scale);
  const maxN=Math.min(106,Math.max(33,Math.round(w*h/16000))),tau=Math.PI*2;
  const seeds=Array.from(slug).reduce((a,c)=>a+c.charCodeAt(0),0);
  let seed=seeds;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const motes=Array.from({length:maxN},(_,i)=>({x:rnd()*w,y:rnd(),phase:rnd()*tau,v:8+rnd()*24,
    r:(.9+rnd()*1.7)*(key==='leaves'?1.5:1),color:[tone.glow,tone.glow,tone.enamel,'#ffefe0'][i%4]}));
  const forks=Array.from({length:3},(_,j)=>{
    let x=j%2?w*.92:w*.08,y=j===2?h*.46:0;
    return Array.from({length:16},()=>[x+=rnd()*60-30,y+=rnd()*25]);
  });
  let prev=-100;
  const tick=time=>{
    skyFrame=requestAnimationFrame(tick);
    if(time-prev<40)return;
    prev=time;
    const t=time*.001;ctx.clearRect(0,0,w,h);
    if(key==='storm'){
      forks.forEach((v,j)=>{
        const stage=(t*.15+j*.36)%1;if(stage>.23)return;
        ctx.globalAlpha=Math.sin(stage/.23*Math.PI)*.42;ctx.strokeStyle=tone.glow;
        ctx.shadowBlur=14;ctx.shadowColor=tone.glow;ctx.lineWidth=1.6;
        ctx.beginPath();v.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke();ctx.shadowBlur=0;
      });
    }
    for(const o of motes){
      const f=key==='fire'||key==='arcane'||key==='stars'?-1:1;
      const p=((o.y+f*t*o.v*(key==='storm'?3:1)/(h+10))%1+1)%1;
      const x=o.x+Math.sin(t*.62+o.phase+p*4)*(key==='arcane'?48:18),y=p*(h+12)-6;
      ctx.globalAlpha=(.46+.33*Math.sin(t*1.35+o.phase))*Math.min(1,p*9,(1-p)*9);
      ctx.fillStyle=ctx.strokeStyle=o.color;
      const r=o.r;
      ctx.beginPath();
      if(key==='stars'||key==='arcane'&&r>2){
        ctx.moveTo(x,y-r*2);ctx.lineTo(x+.5,y-.5);ctx.lineTo(x+r*1.5,y);ctx.lineTo(x+.5,y+.5);
        ctx.lineTo(x,y+r*2);ctx.lineTo(x-.5,y+.5);ctx.lineTo(x-1.6*r,y);ctx.lineTo(x-.5,y-.5);ctx.fill();
      }else if(key==='snow'||key==='arcane'){
        ctx.arc(x,y,r*.76,0,tau);ctx.fill();
      }else if(key==='storm'){
        ctx.lineWidth=.85;ctx.moveTo(x,y);ctx.lineTo(x-3,y+8);ctx.stroke();
      }else{
        const tilt=key==='fire'?.27*Math.sin(o.phase+t):key==='leaves'?t+o.phase:.7;
        ctx.ellipse(x,y,key==='fire'?r*.5:r,1.8*r,tilt,0,tau);ctx.fill();
      }
    }
  };
  skyFrame=requestAnimationFrame(tick);
}
function applyEffects(force=false){
  document.body.classList.toggle('still',!motionEnabled());
  document.body.dataset.effect=motionType();
  const state=[slug,motionEnabled(),smallMode,document.hidden,innerWidth,innerHeight].join('/');
  if(force||state!==skyMode){skyMode=state;runSky()}
}
function gearQuality(root){
  if(!root.querySelectorAll)return;
  for(const img of root.matches?.('img')?[root]:root.querySelectorAll('img[src*="img/"]')){
    const id=img.getAttribute('src')?.match(/(?:^|\/)img\/(\d+)\.jpg(?:[?#].*)?$/)?.[1];
    if(!id||!fieldData.quality[id])continue;
    const q=String(fieldData.quality[id]);img.dataset.quality=q;
    const p=img.closest('.line,.lootLead,.replacement,.dropItem,.orderHead,.foundItem,.offerEntry,.spoilsCard');
    if(p&&!p.dataset.quality)p.dataset.quality=q;
  }
}
new MutationObserver(records=>{
  for(const r of records)for(const el of r.addedNodes)if(el.nodeType===1)gearQuality(el);
}).observe(document.body,{childList:true,subtree:true});
function celebrate(uid){
  if(snapshot||acquired.has(uid))return;
  const r=sets[mode].find(x=>x.uid===uid);if(!r)return;
  const before=collectionMilestones(),after=collectionMilestones(new Set([...acquired,uid]));
  const unlocked=after.filter((x,n)=>x.done===x.goal&&before[n].done<before[n].goal);
  const host=$('spoils');clearTimeout(lootTimeout);
  const windowEl=$('modal').open?$('modal'):document.body;
  if(host.parentElement!==windowEl)windowEl.appendChild(host);
  const effects=motionEnabled()?Array.from({length:16},(_,i)=>`<i style="--spin:${22.5*i}deg;--reach:${30+i%3*9}px"></i>`).join(''):'';
  host.innerHTML=`<div class="spoilsCard"><div class="spoilsLight">${rowPic(r)}${effects}</div><div><small>BiS · Получено</small><b>${esc(nameFor(r))}</b>
    ${unlocked.length?'<span>'+svg('award')+unlocked.map(x=>esc(x.name)).join(' · ')+'</span>':''}</div></div>`;
  host.hidden=false;
  lootTimeout=setTimeout(()=>{host.hidden=true;host.replaceChildren()},unlocked.length?3200:2150);
}
$('modal').addEventListener('close',()=>{if($('spoils').parentNode===$('modal')){$('spoils').hidden=true;document.body.appendChild($('spoils'))}});
document.addEventListener('change',e=>{
  if(!['liveEffects','homeEffects','personalEffects','menuEffects'].includes(e.target.id))return;
  setPref('effects',e.target.checked?'yes':'no');
  document.querySelectorAll('#liveEffects,#homeEffects,#personalEffects,#menuEffects').forEach(el=>el.checked=e.target.checked);
  applyEffects();
});
let resizeSky;
window.addEventListener('resize',()=>{clearTimeout(resizeSky);resizeSky=setTimeout(()=>applyEffects(),130)});
document.addEventListener('visibilitychange',()=>applyEffects());
reducedMotion.addEventListener('change',()=>applyEffects(true));
