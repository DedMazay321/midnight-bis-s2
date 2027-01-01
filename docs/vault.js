'use strict';
const vaultThresholds=[[2,4,6],[1,4,8],[2,4,8]];
const dungeonLevels={heroic:'Героическое / путешествие во времени',base:'Эпохальное 0'};
const worldLevels={outdoor:'Задание в мире',prey1:'Охота · обычная',prey2:'Охота · сложная',prey3:'Охота · кошмар',ritual:'Место ритуала'};
for(let n=2;n<=20;n++)dungeonLevels['k'+n]='Ключ +'+n+(n===20?' и выше':'');
for(let n=1;n<=8;n++)worldLevels['d'+n]='Вылазка · '+n+(n===8?'+':'');
const dungeonReward=k=>{
  if(k==='heroic')return 0;
  if(k==='base')return 302;
  const n=+k.slice(1);
  return n>=10?318:n>=7?315:n>=6?311:n>=4?308:305;
};
const worldReward=k=>({outdoor:279,prey1:279,prey2:292,prey3:305,ritual:0})[k]??[0,279,282,285,289,292,298,302,305][+k.slice(1)];
let lastDungeon='k10',lastWorld='d8';
const vaultKey=()=>'vault.'+regionKey();
function readVault(){
  const start=weekStart(),saved=personalRead(vaultKey(),{},true);
  if(saved.start!==start)return {start,dungeons:[],world:[],offers:[]};
  return {start,dungeons:(saved.dungeons||[]).filter(k=>Object.hasOwn(dungeonLevels,k)),world:(saved.world||[]).filter(k=>Object.hasOwn(worldLevels,k)),
    offers:(saved.offers||[]).filter(o=>items[o.id]).slice(0,9)};
}
function bestRaids(){
  const wins=new Map();
  for(const d of Object.keys(difficulties))for(const id of killedNow(d))wins.set(id,d);
  return [...wins].sort((a,b)=>Object.keys(difficulties).indexOf(b[1])-Object.keys(difficulties).indexOf(a[1]));
}
function vaultProgress(v){
  const raids=bestRaids();
  const levels=keys=>keys.slice().sort((a,b)=>dungeonReward(b)-dungeonReward(a));
  const order=levels(v.dungeons),world=v.world.slice().sort((a,b)=>worldReward(b)-worldReward(a));
  const rows=[
    {label:'Рейды',icon:'raid',runs:raids,detail:n=>difficulties[raids[n-1][1]]},
    {label:'Подземелья',icon:'key',runs:order,detail:n=>{const lv=dungeonReward(order[n-1]);return lv?'Ур. '+lv:'Героическое'}},
    {label:'Мир',icon:'all',runs:world,detail:n=>{const lv=worldReward(world[n-1]);return world.includes('ritual')?'Сверьтесь в игре':lv?'Ур. '+lv:'В игре'}}
  ];
  rows.forEach((r,i)=>{
    r.thresholds=vaultThresholds[i];r.open=r.thresholds.filter(n=>r.runs.length>=n).length;
  });
  return rows;
}
function vaultTrack(r){
  return `<article class="pane vaultRow"><div class="between"><h3>${svg(r.icon)}${r.label}</h3><span>${r.runs.length} / ${r.thresholds[2]}</span></div>
    <div class="vaultSlots">${r.thresholds.map(n=>{
      const open=r.runs.length>=n;
      return `<div class="vaultSlot ${open?'unlocked':''}"><span>${svg(open?'vault':'stone')}</span>
        <b>${open?'Открыто':'Ещё '+(n-r.runs.length)}</b><small>${open?r.detail(n):'Порог · '+n}</small></div>`;
    }).join('')}</div>${meterHTML(r.runs.length,r.thresholds[2])}</article>`;
}
function vaultEntry(r,k,levels){
  const dungeon=k==='dungeons';
  const tally={};
  for(const level of r.runs)tally[level]=(tally[level]||0)+1;
  return `<section class="pane vaultEntry"><h3>${dungeon?'Пройденные подземелья':'Активности в мире'}</h3>
    <div class="manualEntry">${asSelect('select-'+k,'Сложность',levels,dungeon?lastDungeon:lastWorld)}
      <button class="basic" data-add-run="${k}" ${snapshot?'disabled':''}>${svg('plus')}Добавить</button></div>
    <div class="runChips">${Object.entries(tally).map(([v,n])=>`<button data-remove-run="${k}" data-level="${v}" title="Убрать одно прохождение" ${snapshot?'disabled':''}>${esc(levels[v])} × ${n}${svg('close')}</button>`).join('')}</div>
    <small>${dungeon?'Считаются лучший результат, четвёртый и восьмой по уровню. Пройденные ключи вне таймера тоже подходят.':'Добавляйте зачтённые в игре цели. Квест в мире считается первым уровнем. Для мест ритуала сверяйте уровень в игре.'}</small></section>`;
}
function offerRank(o){
  const allowed=sets[mode];
  const direct=allowed.filter(r=>(r.id===o.id||dropId(r)===o.id)&&places[r.src].type!=='craft');
  const alt=allowed.filter(r=>buildData().alts[mode][r.key].includes(o.id));
  const row=direct.find(r=>!worn(r))||direct[0]||alt.find(r=>!worn(r))||alt[0];
  const current=row&&equippedFor(row.key),old=Number(current?.level)||0;
  const delta=o.level&&old?o.level-old:null;
  const tier=direct.length&&row.gid===1&&!worn(row)&&[1,3].includes(setsWorn());
  const name=tier?'Бонус за '+(setsWorn()+1)+' части':direct.length?(worn(row)?'Уже отмечено':goalReason(row)):alt.length?'Замена · '+row.slot:'Вне списка';
  const score=tier?0:direct.length&&!worn(row)?1:delta>0?2:alt.length&&!worn(row)?3:4;
  return {o,row,name,delta,score};
}
function offerPanel(v){
  const offers=v.offers.map((o,i)=>({...offerRank(o),i})).sort((a,b)=>a.score-b.score||(b.delta??-999)-(a.delta??-999));
  return `<section class="pane offers">
    <div class="between"><h3>${svg('vault')}Какую вещь забрать</h3><b>${offers.length} / 9</b></div>
    <p class="subtext">После сброса внесите реальные варианты из хранилища. Сначала показаны бонусы 2/4 и недостающие BiS, затем рост уровня и замены.</p>
    <div class="offerControls">
      <label class="formSelect"><span>Предмет из хранилища</span><input id="offerSearch" type="search" placeholder="Найти по названию или ID" autocomplete="off"></label>
      <label class="formSelect"><span>Уровень</span>${numberField('','','Уровень награды',9999).replace('<input','<input id="offerLevel"')}</label>
    </div>
    <div class="manualEntry"><select id="offerItem" aria-label="Выбрать награду"></select><button class="basic" id="addOffer" ${snapshot||offers.length===9?'disabled':''}>${svg('plus')}В список</button></div>
    <div class="offerResults">${offers.map(({o,row,name,delta,score,i},j)=>`<div class="offerEntry ${!j&&score<4?'recommended':''}">${rowPic(o)}
      <div>${item(o.id)}<small>${esc(name)}${o.level?' · ур. '+o.level:''}${delta===null?'':' · '+(delta>0?'+':'')+delta+' ур.'}</small>
       ${row?`<button class="linkButton" data-compare="${row.key}" data-alt="${dropId(row)===o.id?statId(row):o.id}">Сравнить</button>`:lookupButton(o.id)}</div>
       <button class="close" data-remove-offer="${i}" aria-label="Убрать награду" ${snapshot?'disabled':''}>${svg('close')}</button></div>`).join('')}</div>
    <small>Уровень сравнивается с надетой вещью из «Сравнения». Эффекты и характеристики проверьте отдельно. За неделю выбирается одна награда.</small>
  </section>`;
}
function vaultView(){
  const v=readVault(),progress=vaultProgress(v),open=progress.reduce((n,r)=>n+r.open,0);
  const local=new Date(v.start+sevenDays).toLocaleString('ru-RU',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZoneName:'short'});
  return pageIntro('Великое хранилище',(activePlayer()?.name||specLabel(slug))+' · Сброс '+local,asSelect('regionPicker','Регион',Object.fromEntries(Object.entries(resetRules).map(([k,r])=>[k,r.label])),regionKey()))+
    `<div class="vaultTop"><h3>Вариантов награды · ${open} / 9</h3>${meterHTML(open,9)}<small>Забрать можно один предмет</small></div>
     <div class="vaultGrid">${progress.map(vaultTrack).join('')}</div>
      ${splitCol(`<section class="pane raidSummary"><div class="between"><h3>Победы в рейдах</h3>${fieldButton('week','Отметить боссов')}</div>
        <p class="subtext">Один босс учитывается один раз по самой высокой отмеченной сложности.</p>
        ${progress[0].runs.map(([k,d])=>`<div>${sourceIcon(k)}<span>${esc(places[k].title)}</span><small>${difficulties[d]}</small></div>`).join('')}</section>`+
        vaultEntry(progress[1],'dungeons',dungeonLevels)+vaultEntry(progress[2],'world',worldLevels),
        offerPanel(v)+`<section class="pane ratingGuide"><h3>Недельный сброс</h3><p>Победы берутся из раздела «Неделя». Подземелья, активности и награды отмечайте вручную. Этот счётчик обновится при сбросе выбранного региона.</p>
        <p>Порог и уровень наград ориентировочные. Сверяйте результат с хранилищем в игре. ${tag('https://www.icy-veins.com/wow/great-vault-guide/','Таблицы наград ↗')}</p></section>`)}`;
}
function bindVault(){
  const v=readVault(),el=$('offerItem');
  function filterOffers(){
    const query=$('offerSearch').value;
    const allow=i=>!fieldData.recipes[i]&&!!(placesByDrop.has(i)||seasonData.gear[i]?.tier||seasonData.gear[i]?.src==='delve');
    let all=findGear(query,allow);
    if(!query.trim())all=[...new Set([...sets[mode].flatMap(r=>[r.id,dropId(r)]).filter(allow),...all])];
    el.innerHTML=all.map(i=>op(i,items[i].ru+' · '+i,null)).join('')||'<option value="">Не найдено</option>';
    $('addOffer').disabled=!!(snapshot||v.offers.length===9||!all.length);
  }
  $('offerSearch').oninput=filterOffers;filterOffers();
  $('select-dungeons').onchange=e=>lastDungeon=e.target.value;
  $('select-world').onchange=e=>lastWorld=e.target.value;
  if(snapshot)return;
  const save=sel=>{if(weekStart()===v.start)personalWrite(vaultKey(),v,true);keepFocus(drawPlanner,sel)};
  document.querySelectorAll('[data-add-run]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.addRun;
    if(v[k].length>=200){notifySite('Достигнут предел записей за неделю');return}
    v[k].push($('select-'+k).value);save('[data-add-run="'+k+'"]');
  });
  document.querySelectorAll('[data-remove-run]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.removeRun,i=v[k].indexOf(b.dataset.level);
    if(i>=0)v[k].splice(i,1);
    save('[data-add-run="'+k+'"]');
  });
  $('addOffer').onclick=()=>{
    if(!el.value||!$('offerLevel').reportValidity()||v.offers.length>=9)return;
    const goal={id:+el.value,level:+$('offerLevel').value};
    if(v.offers.some(x=>x.id===goal.id&&x.level===goal.level)){notifySite('Этот вариант уже есть в списке');return}
    v.offers.push(goal);save('#offerSearch');
  };
  document.querySelectorAll('[data-remove-offer]').forEach(b=>b.onclick=()=>{
    v.offers.splice(+b.dataset.removeOffer,1);save('#offerSearch');
  });
}
