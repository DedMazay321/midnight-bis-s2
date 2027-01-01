'use strict';
// Keep original per-spec keys alongside the optional local character profiles.
const screens={list:'Экипировка',character:'Персонаж',duo:'Фарм вдвоём',week:'Неделя',gems:'Камни и чары',trinkets:'Аксессуары',talents:'Таланты'};
const raidIds=Object.keys(library.atlas);
const statNames={C:'Критический удар',M:'Искусность',H:'Скорость',V:'Универсальность'};
const buildData=()=>seasonData.spec[slug];
const rowFor=key=>sets[mode].find(r=>r.key===key);
const specMeta=s=>{
  const c=library.classes[library.profiles[s].cls];
  return {c,x:c.specs.find(v=>v.slug===s),color:classColors[library.profiles[s].cls]};
};
const rowPic=(r,cls='lootIcon')=>'<img class="'+cls+'" alt="" src="'+asset(items[r.id].img)+'">';
const sourceIcon=k=>raidIds.includes(k)?'<img alt="" class="bossFace" src="'+asset('img/boss/'+k+'.jpg')+'">':svg(typ[places[k].type]);
const activeMark=(yes)=>' aria-pressed="'+Boolean(yes)+'"';
const isSpec=s=>typeof s==='string'&&Object.hasOwn(library.profiles,s);
const defaultMate=s=>s==='retribution-paladin'?fslug:'retribution-paladin';
const worn=(r)=>acquired.has(r.uid);
const nleft=rows=>rows.filter(r=>!worn(r));
const progressText=()=>groupCount(sets[mode])+' / '+sets[mode].length;
let storageUnavailable=false;
let area='list',smallMode=false,contextMode=0,activeSlot='main',skinIndex=0;
let snapshot=false,mate='',hisGear=new Set(),mateSnapshot=false,duoZone='',duoFilter='shared',duoNeeded=true;
let trinketSource='all',trinketHero=0,weekNeeded=false,weekOnlyAlive=false;
let targetOrder=[],toastId,previousSpec='',currentMoment=0;
const memory=new Map();
function readLocal(k,fallback){
  if(memory.has(k))return memory.get(k);
  try{return localStorage.getItem(k)??fallback}catch{return fallback}
}
function storeLocal(k,value){
  try{localStorage.setItem(k,value);memory.delete(k)}
  catch{
    memory.set(k,value);storageUnavailable=true;
    notifySite('Браузер запретил сохранение. Данные останутся до перезагрузки.');
  }
}
function readPref(k,fallback){return readLocal('midnight.s2.'+k,fallback)}
function setPref(k,v){storeLocal('midnight.s2.'+k,v)}
function notifySite(message){
  clearTimeout(toastId);
  const el=$('toast');
  el.textContent=message;el.hidden=false;toastId=setTimeout(()=>el.hidden=true,3200);
}
function getSlugKey(s){const id=activePlayer(s)?.id;return id?playerKey(id,s):s===fslug?'fury-midnight-s2-12.1.7.v1':'midnight-s2.12.1.7.'+s+'.v1'}
function changeItem(uid,checked){
  if(!valid.has(uid))return;
  hideUndo();
  if(checked)celebrate(uid);
  if(checked)acquired.add(uid);else acquired.delete(uid);
  save();render();
}
function rowCheck(r,label='Получено',mateRow=false,small=false){
  const checked=(mateRow?hisGear:acquired).has(r.uid);
  return '<label class="claim'+(small?' tiny':'')+(checked?' claimed':'')+'"><input type="checkbox" '+(mateRow?'data-theirs':'data-mine')+'="'+r.uid+'" aria-label="'+esc((mateRow?'У друга · ':'У меня · ')+r.slot+' · '+items[r.id].ru)+'" '+(checked?'checked':'')+'><span>'+svg('mark')+'</span>'+(small?'':esc(label))+'</label>';
}
function pageIntro(title,summary,tools=''){
  return '<div class="pageIntro"><div class="pageHeading"><i class="crest" aria-hidden="true"></i><div><h2>'+esc(title)+'</h2><p>'+esc(summary)+'</p></div></div><div class="pageActions">'+tools+'<button class="shareBuild basic shareSmall" aria-label="Поделиться" aria-haspopup="dialog">'+svg('share')+'</button></div></div>';
}
function restorePlan(options){
  const changed=previousSpec!==slug;
  const route=options||new URLSearchParams();
  if(options){
    const val=route.get('view');
    area=val&&Object.hasOwn(screens,val)?val:'list';
    smallMode=route.get('compact')==='1'&&area==='list';
  }
  snapshot=false;
  const payload=route.get('p');
  if(payload!==null){
    const ids=unpackProgress(slug,payload);
    if(ids){acquired=ids;snapshot=true}
    else notifySite('Ссылка с отметками повреждена. Показаны ваши данные.');
  }
  if(changed||options){
    activeSlot=route.get('slot')||'main';
    trinketSource=['raid','dungeon'].includes(route.get('from'))?route.get('from'):'all';
    trinketHero=route.get('tree')==='1'?1:0;
    trinketSystem=route.get('basis')==='guide'?'guide':'combat';
    weekNeeded=false;weekOnlyAlive=false;
    const saved=readPref('mate.'+slug,'');
    if(options||!mate){
      mate=isSpec(route.get('with'))?route.get('with'):isSpec(saved)?saved:defaultMate(slug);
      const his=route.has('b')?unpackProgress(mate,route.get('b')):null;
      hisGear=his||new Set();mateSnapshot=!!his;
      if(route.has('b')&&!his)notifySite('Не удалось прочитать отметки друга.');
    }
    duoFilter=route.get('show')==='all'?'all':'shared';
    duoNeeded=route.get('everything')!=='1';
    duoZone=area==='duo'&&Object.hasOwn(places,route.get('zone'))?route.get('zone'):'';
  }
  if(options&&area==='list'){
    if(sets[mode].some(r=>r.src===route.get('zone')))selected=route.get('zone');
    $('needed').checked=route.get('need')==='1';
    $('sort').value=['slot','place','priority'].includes(route.get('sort'))?route.get('sort'):'slot';
  }
  contextMode=route.get('context')==='key'?1:route.get('context')==='raid'?0:Number(mode===1);
  if(options)readFieldRoute(route);
  if(!snapshot&&area!=='home'&&readPref('lastSpec','')!==slug)setPref('lastSpec',slug);
  previousSpec=slug;
}
function loadPlan(){
  const url=new URL(location.href);
  if(['#inventory','#planView'].includes(url.hash)&&slug){$(area==='list'?'inventory':'planView').focus();rememberView(false);return}
  const [addr,opts='']=url.hash.slice(1).split('?');
  const fr=addr.split('/'),route=new URLSearchParams(opts);
  const home=addr==='home'||(!addr&&!url.searchParams.has('spec'));
  const chosen=getSpec(home?readPref('lastSpec',fslug):fr.length>1?fr[0]:url.searchParams.get('spec'));
  if(home){for(const k of [...route.keys()])route.delete(k);route.set('view','home')}
  const m=Math.max(0,keys.indexOf(fr.at(-1)));
  activate(chosen,m,route);
  if(url.hash==='#specs')openSpecs();
}
function setArea(next,tight=false){
  if(!Object.hasOwn(screens,next))return;
  const before=area;
  const fromTop=scrollY<document.querySelector('.workbar').offsetTop+3;
  area=next;smallMode=next==='list'&&tight;
  if($('modal').open)$('modal').close();
  hideUndo();render();rememberView(before!==area);
  if(before==='home'||area==='home'||fromTop||smallMode)window.scrollTo({top:0,behavior:'instant'});
  else document.querySelector('.workbar').scrollIntoView({block:'start'});
}
function drawPlanner(){
  const listing=area==='list';
  if(!rowFor(activeSlot))activeSlot='main';
  document.body.dataset.view=area;
  document.querySelector('.brand .season').textContent=listing?'2-й сезон':hero.ru+' · '+sp.ru;
  document.title=hero.ru+' · '+sp.ru+' | '+(listing?'BiS':screens[area])+' · WoW Midnight, 2-й сезон';
  document.body.classList.toggle('compact',smallMode&&listing);
  document.querySelectorAll('.worklinks [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===area&&!smallMode)));
  $('compact').setAttribute('aria-pressed',String(smallMode));
  $('compact').title=smallMode?'Вернуть полный список и навигацию':'Компактный список для второго монитора';
  $('compact').querySelector('span').textContent=smallMode?'Развернуть':'Компактно';
  $('listView').hidden=!listing;$('planView').hidden=listing;
  $('smallProgress').dataset.caption=hero.ru+' · '+sp.ru;
  document.querySelector('.jump').href=listing?'#inventory':'#planView';
  document.querySelector('.jump').textContent=listing?'К списку вещей':'К содержимому';
  $('saver').textContent=snapshot?'Вы редактируете снимок. Личные отметки сохранены отдельно.':storageUnavailable?'Браузер запретил сохранение. Отметки останутся до перезагрузки.':'Отметки сохраняются для каждого спека в этом браузере.';
  $('previewStrip').hidden=!snapshot;
  $('previewStrip').innerHTML=snapshot?previewMessage():'';
  $('planView').innerHTML=listing?'':({...fieldScreens,character:loadoutView,duo:partyView,week:weekView,gems:gemView,trinkets:trinketView,talents:talentView})[area]();
  if(listing)displayPriority();
  else $('planView').querySelector('.pageIntro h2')?.setAttribute('aria-level','1');
  $('planCredits').innerHTML='Таланты и улучшения по '+tag(talentURL(slug),'Method')+' и '+tag(ivURL(slug,'gems-enchants-consumables'),'Icy Veins')+'. Статистика сочетаний аксессуаров по '+tag('https://seemeta.com/en/wow/raid','SeeMeta')+'. Вкладки «М+ и крафт» и «Рейды и крафт» ограничивают источники основного списка. У замен всегда указано своё место добычи.';
  if(area==='week'||area==='vault')currentMoment=weekStart();
  syncJourney();
}
function keepFocus(fn,select){
  const y=scrollY;
  fn();
  const el=document.querySelector(select);
  if(el)el.focus({preventScroll:true});
  if(Math.abs(scrollY-y)>2)scrollTo({top:y,behavior:'instant'});
}
document.addEventListener('change',ev=>{
  const d=ev.target.dataset;
  if(d.mine){
    const slot=sets[mode].find(r=>r.uid===d.mine)?.key;
    if(!slot)return;
    const dialog=$('modal').open&&$('modal').classList.contains('itemDialog');
    keepFocus(()=>{changeItem(d.mine,ev.target.checked);if(dialog)openDetail(slot,true)},(dialog?'#modalBody ':'#planView ')+'[data-mine="'+d.mine+'"]');
  }
  if(d.theirs){
    if(!library.sets[mate][mode].some(r=>r.uid===d.theirs))return;
    if(ev.target.checked)hisGear.add(d.theirs);else hisGear.delete(d.theirs);
    keepFocus(()=>{drawPlanner();if(mateSnapshot)rememberView(false)},'[data-theirs="'+d.theirs+'"]');
  }
  if(ev.target.id==='needed'||ev.target.id==='sort')rememberView(false);
  partyChanges(ev.target);
});
document.addEventListener('click',ev=>{
  const b=ev.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.view)setArea(d.view);
  if(b.id==='compact')setArea('list',!smallMode);
  if(d.detail&&rowFor(d.detail))openDetail(d.detail);
  if(d.paper&&rowFor(d.paper)){activeSlot=d.paper;setArea('character')}
  if(d.goView==='home')$('homeBtn').click();
  else if(d.goView)setArea(d.goView);
  if(d.focusZone){
    selected=d.focusZone;$('query').value='';$('needed').checked=true;setArea('list');
  }
  if(d.showRank){
    $('sort').value='priority';$('needed').checked=true;selected='';$('query').value='';setArea('list');
  }
  if(b.classList.contains('shareBuild'))shareBuild();
  partyButtons(b);adviceButtons(b);paperButtons(b);shareButtons(b);
});
