'use strict';
for(const [id,[ru,en]] of Object.entries(seasonData.extra)){
  items[id]={ru,en,img:'img/'+id+'.jpg',url:'https://www.wowhead.com/ru/item='+id,desc:''};
}
const setsWorn=()=>sets[mode].filter(r=>r.gid===1&&worn(r)).length;
const dropId=r=>r.via==='cat'||r.via==='token'?r.drop:r.id;
const statId=r=>r.via==='cat'?r.drop:r.id;
const classPrimary=()=>{
  if(['warrior','death-knight'].includes(profile.cls)||(profile.cls==='paladin'&&slug!=='holy-paladin'))return 'Сила';
  if(['rogue','hunter'].includes(profile.cls)||['feral-druid','guardian-druid','brewmaster-monk','windwalker-monk','havoc-demon-hunter','vengeance-demon-hunter','enhancement-shaman'].includes(slug))return 'Ловкость';
  return 'Интеллект';
};
const currentPref=()=>{
  const parts=profile.stat.split('/');
  return parts[mode===1&&parts.length>1?1:0];
};
function statHint(){
  const titles=[...currentPref()].map(k=>statNames[k]).filter(Boolean);
  return titles.length?titles.join(' · '):'Подберите по симуляции';
}
const nameFor=r=>items[r.id].ru;
const lootText=r=>r.via==='cat'?'Основа для катализатора':r.via==='token'?'Жетон комплекта':r.via==='craft'?'Реагент для заказа':'';
const partnerBonus=(r)=>{
  const weapons=[268209,268213];
  if(r.id!==270173&&!weapons.includes(r.id))return false;
  return sets[mode].some(q=>worn(q)&&(r.id===270173?weapons.includes(q.id):q.id===270173));
};
function goalReason(r){
  if(worn(r))return 'Уже собрано';
  const n=setsWorn();
  if(partnerBonus(r))return 'Завершает пару с «Гильотиной»';
  if(r.gid===1){
    if(n===3)return 'Откроет бонус за 4 части';
    if(n===1)return 'Откроет бонус за 2 части';
    if(n>=4)return 'Бонус за 4 части уже собран';
    return n===2?'На пути к бонусу за 4 части':'Первая часть комплекта';
  }
  if(r.key==='main')return 'Основное оружие';
  if(r.key==='off')return seasonData.gear[r.id].weapon?'Второе оружие':'Предмет в левую руку';
  if(r.key[0]==='t')return 'Эффект аксессуара';
  if(r.via==='craft'||r.id===251513)return 'Крафт с украшением';
  return 'Улучшение слота';
}
function rankNeeds(){
  const n=setsWorn();
  const grade=r=>{
    if(worn(r))return 999;
    if(r.gid===1&&n<4)return n===3?0:n===1?2:6;
    if(partnerBonus(r))return 1;
    if(r.key==='main')return 3;
    if(r.key==='off'&&seasonData.gear[r.id].weapon)return 4;
    if(r.key==='off'&&sp.role==='tank')return 5;
    if(r.key[0]==='t')return 7;
    if(r.via==='craft'||r.id===251513)return 8;
    if(r.gid===1&&n>=4)return 18;
    return ['off','head','chest','legs','hands','shoulder','feet'].includes(r.key)?10:12;
  };
  targetOrder=[...sets[mode]].sort((a,b)=>grade(a)-grade(b));
}
const rankGroup=r=>worn(r)?3:targetOrder.indexOf(r)<3?0:targetOrder.indexOf(r)<8?1:2;
function priorityFlag(r){
  if(worn(r)||targetOrder.indexOf(r)>=3)return '';
  return '<span class="rankFlag" title="'+esc(goalReason(r))+'">№ '+(targetOrder.indexOf(r)+1)+'</span>';
}
function displayPriority(){
  const left=nleft(targetOrder),short=left.slice(0,3);
  const title='<h2>'+svg('up')+'В приоритете</h2>';
  const list=short.map((r,j)=>`<button class="nextPiece" data-detail="${r.key}"><em>${j+1}</em>${rowPic(r)}<span><b>${esc(r.slot)}</b><small>${esc(goalReason(r))}</small></span></button>`).join('');
  const why='<button class="rankWhy" id="rankHelp">Как выбраны цели</button>';
  $('urgent').innerHTML=title+(list?list+'<div class="priorityFoot"><button class="linkButton" data-show-rank="1">Все цели</button>'+why+'</div>':'<p class="completeText">Весь комплект собран.</p>');
  $('urgentMobile').innerHTML=left.length?`<button class="mobileGoal" data-detail="${left[0].key}">${svg('up')}<b>Сначала</b><span>${esc(left[0].slot)} · ${esc(goalReason(left[0]))}</span></button>`:'';
}
function sourceCopy(i){
  const m=seasonData.gear[i],p=places[m?.src];
  if(!p)return '';
  const label=p.type==='dungeon'?p.title+' · '+m.boss:p.title;
  return '<span class="sourceLabel '+p.type+'">'+sourceIcon(m.src)+'<span>'+esc(label)+'</span></span>';
}
function statBox(i,order='',tight=false){
  const g=seasonData.gear[i];
  if(!g)return '';
  const stats=[];
  if(g.dmg)stats.push(['Урон',g.dmg[0]+'–'+g.dmg[1]],['Скорость оружия',g.dmg[2].replace('.',',')]);
  if(g.armor)stats.push(['Броня',g.armor]);
  if(g.primary)stats.push([classPrimary(),'+'+g.primary]);
  if(g.stam)stats.push(['Выносливость','+'+g.stam]);
  for(const [code,val] of Object.entries(g.stats||{}))stats.push([statNames[code],'+'+val,true]);
  const level=g.level?'Уровень предмета '+g.level+(g.craft?' · пример крафта, зависит от заказа':' · пример из базы'):'';
  return `<div class="statBox${tight?' tight':''}">
    <div class="statLevel">${esc(level)}</div>
    ${stats.length?'<div class="stats">'+stats.map(([label,value,extra])=>'<div class="'+(extra?'secondaryStat':'')+'"><span>'+label+'</span><b>'+value+'</b></div>').join('')+'</div>':''}
    ${g.random?'<div class="statNote">'+esc(order||'Вторичные характеристики на выбор')+'</div>':''}
    ${g.socket?'<div class="statNote">'+svg('stone')+'Радужное гнездо</div>':''}
  </div>`;
}
function itemSummary(r){
  const a=items[r.id],p=places[r.src],g=seasonData.gear[statId(r)];
  const setsInfo=r.gid===1?'<span class="tierInfo">'+esc(hero.setName)+' · '+setsWorn()+' из 4</span>':'';
  let text=r.note||items[statId(r)].desc||a.desc;
  if(r.via==='cat')text='Характеристики основы · '+items[r.drop].ru;
  if(r.via==='token')text='Обменяйте жетон на часть комплекта';
  return `<div class="lootLead" data-tip-slot="${r.key}">
    <a class="lootSquare" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" aria-label="Открыть на Wowhead">${rowPic(r)}</a>
    <div><small>${esc(r.slot)}${g.unique?' · Уникальный':''}</small>${item(r.id,null,'lootName')}<span class="lootEng">${esc(a.en)}</span></div></div>
    ${setsInfo}
    <div class="locationLine ${p.type}">${sourceIcon(r.src)}<div>${tag(sourceURL(r),esc(p.title))}<small>${esc(p.type==='dungeon'?'М+ · '+r.boss:p.type==='raid'?[p.encounter,p.sub,p.no].filter(Boolean).join(' · '):p.type==='craft'?orderLabel(r):p.sub)}</small></div></div>
    ${r.drop?'<div class="baseLine">'+esc(lootText(r))+' · '+mini(r.drop)+'</div>':''}
    ${text&&r.via!=='token'&&!r.drop?'<p class="shortNote">'+esc(text)+'</p>':''}
    ${r.via==='cat'?'<p class="shortNote">После превращения сохранятся характеристики основы.</p>':''}
    ${statBox(statId(r),r.order)}
    <div class="detailsAction">${rowCheck(r,worn(r)?'Собрано':'Отметить вещь')}${tag(a.url,'Wowhead ↗','linkButton')}</div>${itemQuickActions(r)}`;
}
function altLine(r,i){
  const a=items[i],g=seasonData.gear[i],p=places[g.src];
  const st=Object.keys(g.stats||{}).map(k=>statNames[k]).join(' · ');
  const hint=g.craft?'Заказ':p.type==='dungeon'?'М+':'Рейд';
  const altMode=sets.findIndex((rs,ix)=>ix!==mode&&rs.some(q=>statId(q)===i));
  const effect=a.desc&&!st.toLowerCase().includes(a.desc.toLowerCase())?a.desc:'';
  return `<div class="replacement">
    <a class="replaceIcon" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" data-tip-id="${i}" aria-label="${esc(a.ru)}">${rowPic({id:i})}</a>
    <div>
      ${tag(a.url,esc(a.ru),'altTitle','data-tip-id="'+i+'"')}
      <span class="altSource">${esc(hint)} · ${tag(p.url||a.url,esc(p.title))}${g.boss?' · '+esc(g.boss):''}</span>
      <span class="altTags">${esc(st||effect||'Особый эффект')}${altMode>=0?' <em>'+groupText[altMode]+'</em>':''}</span>
      <div class="altCompare"><button class="linkButton" data-compare="${r.key}" data-alt="${i}">Сравнить</button>${lookupButton(i)}${mapLink({id:i})}</div>
      <details class="statFold"><summary>Характеристики</summary>${statBox(i)}${effect&&!effect.toLowerCase().startsWith(st.split(' · ')[0].toLowerCase())?'<p>'+esc(effect)+'</p>':''}</details>
    </div>
  </div>`;
}
function replacementList(r){
  const alts=buildData().alts[mode][r.key];
  let help=r.gid===1?'Это основы под катализатор. Без превращения следите, чтобы осталось четыре части комплекта.':r.key[0]==='t'?'Не надевайте две копии уникального аксессуара. Учитывайте совместимость активных эффектов.':'Сравнивайте вещи близкого уровня. Значения в базе зависят от сложности и ранга улучшения.';
  if(['main','off'].includes(r.key))help='Показаны варианты для этой руки. Не дублируйте уникальное оружие. Проверьте сочетание с аксессуарами.';
  return `<div class="altList"><div class="between"><h3>Чем заменить</h3><span>${alts.length} варианта</span></div>
    <p class="subtext">${help}</p>
    ${alts.map(i=>altLine(r,i)).join('')}
    <p class="subtext">Подбор по типу брони, оружию, другим сборкам и характеристикам. ${sp.role==='dps'?ref('sim','Сравнить в Raidbots ↗'):ref('stat','Проверить характеристики ↗')}</p>
    </div>`;
}
function gemForSlot(r){
  const ench=enchantsFor(r);
  if(!ench.length)return '';
  return '<div class="oneEnchant"><span>Для этого слота</span>'+modChip(ench[0])+'<button class="linkButton" data-go-view="gems">Камни и чары ↗</button></div>';
}
function openDetail(key,stay=false){
  const r=rowFor(key);if(!r)return;
  const prior=stay?$('modal').scrollTop:0;
  show('Характеристики и замены',`<div class="itemPanels"><section>${itemSummary(r)}${gemForSlot(r)}<button class="linkButton viewCharacter" data-paper="${r.key}">${svg('helm')} На персонаже</button></section>${replacementList(r)}</div>`,'itemDialog');
  $('modal').scrollTop=prior;
}
function loadoutView(){
  const at=rowFor(activeSlot)||sets[mode][0];
  const left=['head','neck','shoulder','back','chest','wrist','hands'];
  const right=['waist','legs','feet','r1','r2','t1','t2'];
  const art=hero.art[skinIndex]||hero.art[0];
  function slot(k){
    const r=rowFor(k);if(!r)return '';
    const n=targetOrder.indexOf(r);
    return `<button data-slot="${k}" data-tip-slot="${k}" class="socket${worn(r)?' got':''}"${activeMark(k===activeSlot)} aria-label="${esc(r.slot+' · '+nameFor(r)+(worn(r)?' · Собрано':''))}">
    <span class="socketIcon">${rowPic(r)}${worn(r)?'<em>'+svg('mark')+'</em>':n<3?'<i>'+(n+1)+'</i>':''}</span><span class="slotBrief">${esc(r.slot)}</span></button>`;
  }
  const collected=setsWorn();
  return pageIntro('Персонаж',hero.ru+' · '+sp.ru+' · '+groupText[mode],'<button class="basic" data-go-view="list">'+svg('bag')+'К списку</button>')+
  `<div class="outfitColumns">
   <div><section class="pane figure"><div class="figTop"><div><small>Классовый комплект</small><h3>${esc(hero.setName)}</h3></div><b>${progressText()}</b></div>
    ${wardrobeTabs()}
    <div class="dressStage">
      <div class="paperDoll" style="--fullRatio:${art.width||1600}/${art.height||710}"><img alt="${esc(hero.setName+' · '+art.label)}" src="${asset('img/'+art.file)}"></div>
      ${wardrobeStage()}
      <div class="slotCol leftSlots">${left.map(slot).join('')}</div>
      <div class="slotCol rightSlots">${right.map(slot).join('')}</div>
      <div class="slotHands">${slot('main')+slot('off')}</div>
    </div>
    ${wardrobeControls()}
    <div class="styleChoices">${hero.art.map((v,j)=>'<button data-variant="'+j+'"'+activeMark(j===skinIndex)+'>'+esc(v.label)+'</button>').join('')}</div>
    <div class="figFooter"><span>${svg('mark')} Собрано</span><span><b>1–3</b> Приоритет</span><span>Цвет доспехов</span></div>
   </section>
   <section class="pane bonusPane"><h3>Бонус комплекта</h3>${[2,4].map((n,j)=>'<div class="bonusUnit'+(collected>=n?' ready':'')+'"><b>'+Math.min(collected,n)+'/'+n+'</b><p>'+esc(profile.bonus[j])+'</p></div>').join('')}<small>Считаются отмеченные части текущей сборки. Облик показывает классовый комплект сезона.</small></section></div>
   <section class="pane gearInspect"><div class="between topSlot"><h3>Выбранный слот</h3><span>${esc(goalReason(at))}</span></div>
     ${itemSummary(at)}${gemForSlot(at)}${replacementList(at)}
   </section>
  </div>`;
}
function paperButtons(b){
  const d=b.dataset;
  if(d.slot&&rowFor(d.slot)){
    activeSlot=d.slot;
    keepFocus(()=>{drawPlanner();rememberView(false)},'[data-slot="'+activeSlot+'"]');
    if(matchMedia('(max-width:820px)').matches)openDetail(activeSlot);
  }
  if(d.variant!==undefined&&hero.art[+d.variant]){
    wearArmour(+d.variant);
    keepFocus(drawPlanner,'[data-variant="'+skinIndex+'"]');
  }
  if(b.id==='rankHelp'){
    show('Как выбраны цели','<div class="rich"><p>Сначала учитываем бонусы за 2 и 4 части и завершение пары «Гильотины» с оружием. Затем учитываем оружие, части комплекта, аксессуары, крафт и остальные слоты.</p><p>Порядок автоматически меняется при получении вещей. Он не учитывает уровень вашей экипировки и результаты симуляции. Для одинаковых приоритетов сохраняется порядок слотов.</p><p>Ориентир для крафта · '+esc(statHint())+'.</p></div>');
  }
}
// Tooltips are local. Touch users get the same information in the item panel.
let hoverAnchor=null;
function hideStatCard(){
  hoverAnchor=null;const card=$('hoverCard');if(card)card.hidden=true;
}
function positionTip(el,e){
  const card=$('hoverCard'),box=el.getBoundingClientRect();
  const x=e?.clientX??box.right,y=e?.clientY??box.top;
  const w=card.offsetWidth,h=card.offsetHeight;
  card.style.left=Math.max(8,Math.min(innerWidth-w-8,x+w+21>innerWidth?x-w-17:x+17))+'px';
  card.style.top=Math.max(8,Math.min(innerHeight-h-8,y+13))+'px';
}
function statCard(el,e){
  if(!el||hoverAnchor===el)return;
  const r=el.dataset.tipSlot?rowFor(el.dataset.tipSlot):null;
  const i=r?.id||Number(el.dataset.tipId);
  if(!i||!items[i])return;
  const attr=r?statId(r):i,card=$('hoverCard');
  hoverAnchor=el;
  const parent=$('modal').open?$('modal'):document.body;
  if(card.parentElement!==parent)parent.appendChild(card);
  card.innerHTML=`<div class="lootLead">${rowPic({id:i})}<div><b class="lootName">${esc(items[i].ru)}</b><span class="lootEng">${esc(items[i].en)}</span></div></div>
   ${r?.via==='cat'?'<span class="tierInfo">Основа · '+esc(items[attr].ru)+'</span>':''}
   ${statBox(attr,r?.order,true)}
   ${r?.note||items[attr].desc?'<p>'+esc(r?.note||items[attr].desc)+'</p>':''}
   ${r?'<small>'+esc(places[r.src].title)+'</small>':sourceCopy(i)}`;
  card.hidden=false;positionTip(el,e);
}
const tipHit='[data-tip-slot],[data-tip-id]';
document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||!matchMedia('(hover:hover)').matches)return;
  const el=e.target.closest(tipHit);
  if(el)statCard(el,e);else hideStatCard();
});
document.addEventListener('pointermove',e=>{if(hoverAnchor&&e.pointerType==='mouse')positionTip(hoverAnchor,e)});
document.addEventListener('pointerout',e=>{if(hoverAnchor&&!hoverAnchor.contains(e.relatedTarget))hideStatCard()});
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')&&e.target.matches(tipHit))statCard(e.target)});
document.addEventListener('focusout',hideStatCard);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideStatCard()});
document.addEventListener('pointerdown',hideStatCard);
document.addEventListener('scroll',hideStatCard,true);
window.addEventListener('resize',hideStatCard);
$('modal').addEventListener('close',()=>{hideStatCard();if($('hoverCard').parentElement!==document.body)document.body.appendChild($('hoverCard'))});
