'use strict';
const resetRules={
  eu:{label:'Европа',day:3,hour:4,caption:'Ср, 04:00 UTC'},
  us:{label:'Америка и Океания',day:2,hour:15,caption:'Вт, 15:00 UTC'},
  asia:{label:'Корея и Тайвань',day:3,hour:23,caption:'Ср, 23:00 UTC'}
};
const difficulties={lfr:'Поиск рейда',normal:'Обычный',heroic:'Героический',mythic:'Эпохальный'};
const regionKey=()=>Object.hasOwn(resetRules,readPref('region','eu'))?readPref('region','eu'):'eu';
const difficulty=()=>Object.hasOwn(difficulties,readPref('difficulty','heroic'))?readPref('difficulty','heroic'):'heroic';
const sevenDays=604800000;
function weekStart(now=Date.now(),region=regionKey()){
  const {day,hour}=resetRules[region];
  const anchor=Date.UTC(1970,0,4+day,hour);
  return anchor+Math.floor((now-anchor)/sevenDays)*sevenDays;
}
const weekKey=(d=difficulty())=>('midnight.s2.week.'+playerScope(true)+'.'+regionKey()+'.'+d);
function killedNow(d=difficulty()){
  try{
    const v=JSON.parse(readPref(weekKey(d).slice('midnight.s2.'.length),'{}'));
    if(v.start===weekStart()&&Array.isArray(v.ids))return new Set(v.ids.filter(k=>raidIds.includes(k)));
  }catch{}
  return new Set();
}
function updateWeek(k,value){
  if(!raidIds.includes(k)||snapshot)return;
  const start=weekStart(),ids=killedNow();
  if(value)ids.add(k);else ids.delete(k);
  setPref(weekKey().slice('midnight.s2.'.length),JSON.stringify({start,ids:[...ids]}));
}
const zoneName=k=>[places[k].title,places[k].encounter].filter(Boolean).join(' · ');
function zoneTitle(k,compact=false){
  const p=places[k];
  const txt=p.type==='raid'?[p.encounter,p.sub,p.no].filter(Boolean).join(' · '):p.type==='dungeon'?'М+ · Сундук в конце подземелья':p.type==='delve'?'Награда за вылазку':'Заказ мастеру';
  return `<div class="zoneTitle ${p.type}${compact?' short':''}">${sourceIcon(k)}<div>
   ${p.url?tag(p.url,esc(p.title)):esc(p.title)}<small>${esc(txt)}</small></div></div>`;
}
function asSelect(id,label,opts,value){
  return '<label class="formSelect"><span>'+label+'</span><select id="'+id+'">'+Object.entries(opts).map(([v,n])=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
}
function switchCheck(id,label,yes){
  return '<label class="missing"><input id="'+id+'" type="checkbox" '+(yes?'checked':'')+'><span>'+label+'</span></label>';
}
function weekView(){
  const record=killedNow(),reset=weekStart()+sevenDays,region=regionKey(),diff=difficulty();
  const local=new Intl.DateTimeFormat('ru-RU',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(reset);
  const target=mode===1?2:mode;
  const remaining=sets[target].filter(r=>raidIds.includes(r.src)&&!record.has(r.src)&&!worn(r));
  const rows=raidIds.filter(k=>(!weekOnlyAlive||!record.has(k))&&(!weekNeeded||sets[target].some(r=>r.src===k&&!worn(r))));
  const titles={};
  rows.forEach(k=>(titles[places[k].sub]??=[]).push(k));
  return pageIntro('Рейдовая неделя',hero.ru+' · '+sp.ru+' · Отметки убийств хранятся отдельно для каждой сложности.','<button class="basic" data-go-view="vault">'+svg('vault')+'Великое хранилище</button>')+
  `<section class="pane weekSettings"><div class="weeklyCount"><span class="over">ПОБЕЖДЕНО</span><strong>${record.size}<small> / ${raidIds.length}</small></strong><div class="meter"><div style="width:${100*record.size/raidIds.length}%"></div></div></div>
    <div class="period"><b>${svg('week')} Следующий сброс</b><time datetime="${new Date(reset).toISOString()}">${esc(local)}</time><small>${resetRules[region].caption} · регион игры</small></div>
    ${asSelect('regionPicker','Регион',Object.fromEntries(Object.entries(resetRules).map(([k,v])=>[k,v.label])),region)}
    ${asSelect('diffPicker','Сложность',difficulties,diff)}
  </section>
  <div class="weekTools"><div><b>${remaining.length}</b> целей у оставшихся боссов · ${groupText[target]}</div>
  ${switchCheck('weekLoot','С нужным лутом',weekNeeded)}${switchCheck('weekAlive','Только непобеждённые',weekOnlyAlive)}</div>
  ${mode===1?'<p class="noteBox">Для недельного списка показаны цели из «Рейды и крафт». В наборе М+ рейдовая добыча не требуется.</p>':''}
  ${Object.entries(titles).map(([title,ids])=>`<section class="weeklyGroup"><h3>${esc(title)}</h3><div class="weekCards">${ids.map(k=>{
    const drops=sets[target].filter(r=>r.src===k),done=record.has(k);
    return `<article class="bossCard${done?' killed':''}">${weeklyArt(k)}<div class="bossPanel">${zoneTitle(k,true)}
    <label class="killToggle"><input type="checkbox" data-kill="${k}" ${snapshot?'disabled':''} aria-label="Побеждён · ${esc(places[k].title)}" ${done?'checked':''}><span>${svg('mark')}</span><b>${done?'Побеждён':snapshot?'Просмотр':'Отметить'}</b></label></div>
    <div class="bossLoot">${drops.length?drops.map(r=>`<button class="bossDrop${worn(r)?' got':''}" ${target===mode?'data-detail':'data-raid-item'}="${r.key}" title="${esc(nameFor(r))}">${rowPic(r)}${esc(r.slot)}${worn(r)?svg('mark'):''}</button>`).join(''):'<small>Нет целей в выбранной сборке</small>'}</div></article>`;
  }).join('')}</div></section>`).join('')||'<section class="empty"><h2>Подходящих боёв не осталось</h2><button id="weekClear">Снять фильтры</button></section>'}
  <p class="subtext">Список обновится автоматически. Вещи останутся отмеченными. Отметка подтверждает победу, право на добычу проверяйте в игре. ${tag('https://worldofwarcraft.blizzard.com/en-us/news/24294369/','Сезон 2 ↗')} · ${tag('https://epiccarry.com/blogs/wow-reset-times/','Расписание сбросов ↗')}</p>`;
}
function playerPick(s,partner=false){
  const {c,x}=specMeta(s),completed=library.sets[s][mode].filter(r=>(partner?hisGear:acquired).has(r.uid)).length;
  return `<button type="button" class="playerPick" id="${partner?'selectMate':'selectSelf'}" aria-haspopup="dialog" style="${playerStyle(s)}">
    <img alt="" src="${asset('img/'+x.icon)}"><span>
    <small>${partner?'Друг':'Вы'} · ${esc(c.ru)}</small>
    <b>${esc(x.ru)}</b><small>${completed} / ${library.sets[s][mode].length} вещей</small>
    </span>${svg('down')}</button>`;
}
function pickMate(s,marks=null){
  if(!isSpec(s))return;
  if(mate!==s||marks){
    mate=s;hisGear=marks||new Set();mateSnapshot=!!marks;
    duoZone='';
  }
  setPref('mate.'+slug,mate);
  drawPlanner();rememberView(false);
  $('selectMate')?.focus({preventScroll:true});
}
function importMate(){
  show('Список друга',`<p>Вставьте ссылку, которую друг скопировал через «Поделиться». Если он включил отметки, собранные вещи исчезнут из его целей.</p>
    <div class="copyBlock"><input id="friendURL" type="url" autocomplete="off" placeholder="https://…" aria-label="Ссылка на сборку друга"><button class="solid" id="useFriend">Сравнить</button></div>
    <p class="subtext" id="friendError" role="status">При сравнении откроется вкладка сборки друга. Ваши вещи останутся на месте.</p>`);
  $('friendURL').focus();
  $('friendURL').onkeydown=e=>{if(e.key==='Enter')$('useFriend').click()};
  $('useFriend').onclick=()=>{
    try{
      const url=new URL($('friendURL').value.trim());
      const validPath=(url.origin===location.origin&&url.pathname===location.pathname)||(url.origin==='https://dedmazay321.github.io'&&url.pathname==='/midnight-bis-s2/');
      if(!validPath||!['https:','http:'].includes(url.protocol))throw new Error();
      const p=url.searchParams.get('spec'),[tab,options]=url.hash.slice(1).split('?');
      if(!isSpec(p)||!keys.includes(tab))throw new Error();
      const route=new URLSearchParams(options);
      const marked=route.has('p')?unpackProgress(p,route.get('p')):null;
      if(route.has('p')&&!marked)throw new Error();
      $('modal').close();mode=keys.indexOf(tab);contextMode=Number(mode===1);resetFilter();hideUndo();
      mate=p;hisGear=marked||new Set();mateSnapshot=!!marked;duoZone='';duoNeeded=true;
      setPref('mate.'+slug,p);
      render();rememberView(false);
      notifySite(marked?'Отметки друга загружены':'Загружена сборка без отметок');
    }catch{$('friendError').textContent='Нужна полная ссылка на сборку с этого сайта. Проверьте адрес и отметки.'}
  };
}
function harvestGroups(){
  const pools=[sets[mode],library.sets[mate][mode]].map((rows,index)=>rows.filter(r=>
    ['raid','dungeon','delve'].includes(places[r.src].type)&&(!duoNeeded||!(index?hisGear:acquired).has(r.uid))));
  const zoneKeys=[...new Set(pools.flat().map(r=>r.src))];
  const groups=zoneKeys.map(k=>{
    const [left,right]=pools.map(rows=>rows.filter(r=>r.src===k));
    const same=new Set(left.map(dropId).filter(i=>right.some(r=>dropId(r)===i)));
    return {k,left,right,same,both:Boolean(left.length&&right.length),count:left.length+right.length};
  });
  return groups.sort((a,b)=>Number(b.both)-Number(a.both)||b.count-a.count||b.same.size-a.same.size||places[a.k].rank-places[b.k].rank);
}
function partyItem(r,them,same){
  const has=(them?hisGear:acquired).has(r.uid),shared=same.has(dropId(r));
  const base=(r.via==='cat'||r.via==='token')?items[r.drop]:null;
  const type=r.via==='token'?'Жетон':r.via==='cat'?'Основа':'';
  return `<div class="partyItem${has?' got':''}">
   <a class="piPic" href="${esc(items[r.id].url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(nameFor(r))}">${rowPic(r)}</a>
   <div><small>${esc(r.slot)}${shared?' <em>'+svg('party')+' Обоим</em>':''}</small>
   ${item(r.id,null,'partyName')}
   ${base?'<div class="partyBase">'+type+' · '+item(r.drop)+'</div>':''}
   </div>${rowCheck(r,'',them,true)}</div>`;
}
function partyView(){
  const groups=harvestGroups(),both=groups.filter(g=>g.both),shared=both.reduce((n,g)=>n+g.same.size,0);
  const candidates=duoFilter==='shared'?both:groups;
  if(duoZone&&!candidates.some(v=>v.k===duoZone))duoZone='';
  const shown=candidates.filter(v=>!duoZone||v.k===duoZone);
  const labels=[specMeta(slug),specMeta(mate)];
  return pageIntro('Фарм вдвоём','Выберите два спека. Вверху будут места, где больше всего целей для вас обоих.','<button class="basic" id="importFriend">'+svg('share')+'Ссылка друга</button>')+
  `<div class="partyHeader pane">${playerPick(slug)}<span class="duoPlus">${svg('party')}</span>${playerPick(mate,true)}
  <div class="duoMetrics"><div><b>${both.length}</b><small>Общих мест</small></div><div><b>${shared}</b><small>Совпадений</small></div></div></div>
  <div class="duoTools">
   <div class="pills"><button data-pool="shared"${activeMark(duoFilter==='shared')}>Для обоих · ${both.length}</button><button data-pool="all"${activeMark(duoFilter==='all')}>Все места · ${groups.length}</button></div>
   ${asSelect('chooseZone','Место',Object.fromEntries([['','Все места'],...candidates.map(g=>[g.k,zoneName(g.k)])]),duoZone)}
   ${switchCheck('duoNeed','Только нужное',duoNeeded)}</div>
   <p class="duoNote">${svg('party')}<span>«Обоим» — одна и та же вещь, основа или жетон. ${mateSnapshot?'Показан снимок прогресса друга.':'Отмечайте вещи друга в его столбце.'} Сохранить отметки друга можно через «Поделиться».</span></p>
  ${shown.map(g=>`<section class="partyZone">
    <div class="pairTitle">${zoneTitle(g.k)}<div class="pairCount"><b>Цели · ${g.left.length} + ${g.right.length}</b><small>${g.same.size?'Совпадений · '+g.same.size:'Без совпадений'}</small></div></div>
    <div class="partyBody">${[g.left,g.right].map((rows,i)=>`<div class="partyCol" style="${playerStyle(i?mate:slug)}">
      <div class="partyCaption"><img src="${asset('img/'+labels[i].x.icon)}" alt="">${i?'Друг':'Вы'} · ${esc(labels[i].x.ru)}</div>
      ${rows.map(r=>partyItem(r,!!i,g.same)).join('')||'<p class="subtext">Здесь для вас нет целей</p>'}
    </div>`).join('')}</div>
  </section>`).join('')||'<div class="empty"><h2>'+(duoFilter==='shared'&&groups.length?'Общих целей не осталось':'Нет целей по этим фильтрам')+'</h2><button id="allDuo">Показать все места и вещи</button></div>'}
  <p class="subtext">В списке только места добычи. Крафт и украшения доступны в разделе «Экипировка». В М+ показано подземелье целиком.</p>`;
}
function partyChanges(el){
  const {id,value,checked}=el;
  if(el.dataset.kill){
    const key=el.dataset.kill;
    keepFocus(()=>{updateWeek(key,checked);drawPlanner()},'[data-kill="'+key+'"]');
    return;
  }
  if(id==='regionPicker'&&Object.hasOwn(resetRules,value))setPref('region',value);
  else if(id==='diffPicker'&&Object.hasOwn(difficulties,value))setPref('difficulty',value);
  else if(id==='chooseZone')duoZone=value;
  else if(id==='duoNeed')duoNeeded=checked;
  else if(id==='weekAlive')weekOnlyAlive=checked;
  else if(id==='weekLoot')weekNeeded=checked;
  else return;
  keepFocus(()=>{drawPlanner();rememberView(false)},'#'+id);
}
function partyButtons(b){
  if(b.id==='selectSelf')openSpecs();
  if(b.id==='selectMate')openSpecs('mate');
  if(b.id==='importFriend')importMate();
  if(b.id==='weekClear'){weekOnlyAlive=weekNeeded=false;drawPlanner()}
  if(b.dataset.raidItem){setMode(2);openDetail(b.dataset.raidItem)}
  if(b.dataset.pool||b.id==='allDuo'){
    duoFilter=b.dataset.pool||'all';duoZone='';
    if(!b.dataset.pool)duoNeeded=false;
    drawPlanner();rememberView(false);
  }
}
function refreshLockouts(){
  if((area==='week'||area==='vault')&&currentMoment!==weekStart()){
    drawPlanner();notifySite('Началась новая рейдовая неделя.');
  }
}
window.addEventListener('focus',refreshLockouts);
document.addEventListener('visibilitychange',refreshLockouts);
setInterval(refreshLockouts,15000);
