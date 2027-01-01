'use strict';
// A drop can be a finished piece, a catalyst base, a class token or a fallback.
// Only count each specialization once even when both ring/weapon slots match.
const itemUsage=new Map(),lootKeywords=new Map();
function addUse(id,s,m,type,row){
  if(!id||!items[id])return;
  if(!itemUsage.has(id))itemUsage.set(id,new Map());
  const all=itemUsage.get(id);
  if(!all.has(s))all.set(s,[]);
  const arr=all.get(s);
  if(!arr.some(hit=>hit.m===m&&hit.type===type&&hit.key===row.key))
    arr.push({m,type,key:row.key,slot:row.slot});
}
for(const [s,tabs] of Object.entries(library.sets)){
  tabs.forEach((rows,m)=>rows.forEach(r=>{
    addUse(r.id,s,m,'goal',r);
    if(r.drop)addUse(r.drop,s,m,r.via,r);
    for(const id of seasonData.spec[s].alts[m][r.key])addUse(id,s,m,'alt',r);
    const token=library.classes[library.profiles[s].cls].tier.find(([i])=>r.id===i);
    if(token){
      addUse(token[2],s,m,'tokenAlt',r);
      addUse(270909,s,m,'universal',r);
    }
  }));
}
const searchIds=Object.keys(items).map(Number).sort((a,b)=>(itemUsage.get(b)?.size||0)-(itemUsage.get(a)?.size||0)||items[a].ru.localeCompare(items[b].ru,'ru'));
for(const id of searchIds){
  const a=items[id],g=seasonData.gear[id],p=places[g?.src];
  lootKeywords.set(id,norm([a.ru,a.en,id,g?.boss,p?.title,p?.sub,p?.en,p?.aliases].filter(Boolean).join(' ')));
}
function findGear(input,allow=()=>true){
  const q=norm(input),link=q.match(/(?:item[=:]|\/item\/)(\d+)/),parts=q.split(/\s+/).filter(Boolean);
  if(link&&items[+link[1]])return allow(+link[1])?[+link[1]]:[];
  return searchIds.filter(id=>allow(id)&&parts.every(w=>lootKeywords.get(id).includes(w))).sort((a,b)=>Number(String(b)===q)-Number(String(a)===q));
}
let lookupId=0,lookupText='',strictMatch=false,lookupLimit=16;
let compareSlot='main',targetItem=0;
function readEquipmentRoute(q){
  lookupId=items[Number(q.get('item'))]?Number(q.get('item')):0;lookupText='';lookupLimit=16;
  strictMatch=q.get('exact')==='1';
  compareSlot=rowFor(q.get('slot'))?.key||'main';
  targetItem=Number(q.get('target'))||0;
}
function writeEquipmentRoute(q,screen){
  if(screen==='lookup'&&lookupId){q.set('item',lookupId);if(strictMatch)q.set('exact','1')}
  if(screen==='compare'){q.set('slot',compareSlot);if(targetItem)q.set('target',targetItem)}
}
const lookupButton=(id,label='Кому нужно')=>`<button class="linkButton" data-lookup="${id}" title="Кому нужен предмет">${esc(label)}</button>`;
const useLabels={goal:'BiS',cat:'Основа',craft:'Украшение',token:'Жетон',tokenAlt:'Другой путь к сету',universal:'Обмен на сет',alt:'Замена'};
const directUse=h=>['goal','cat','craft','token'].includes(h.type);
const findUse=(id,exact=false)=>[...(itemUsage.get(id)||[])].map(([s,hits])=>[s,hits.filter(h=>!exact||directUse(h))]).filter(([,arr])=>arr.length);
function itemListResults(){
  const hits=findGear(lookupText),any=hits.slice(0,lookupLimit);
  return `<div class="between"><small>Найдено · ${hits.length}</small><small>Спеки</small></div>
    ${any.map(id=>`<button class="foundItem" data-lookup="${id}" ${activeMark(id===lookupId)}>${rowPic({id})}
      <span>${esc(items[id].ru)}<small>${id} · ${esc(items[id].en)}</small></span><b>${itemUsage.get(id)?.size||0}</b></button>`).join('')||'<p class="subtext">Ничего не найдено. Проверьте название или введите ID предмета.</p>'}
    ${hits.length>any.length?'<button class="basic" id="moreGear">Показать ещё</button>':''}`;
}
function showUsage(){
  const id=lookupId;
  if(!id)return '<p class="subtext">Выберите предмет в результатах поиска.</p>';
  const list=findUse(id,strictMatch);
  const pair=placesByDrop.get(id);
  list.sort(([a,x],[b,y])=>Number(y.some(directUse))-Number(x.some(directUse))||Number(b===slug)-Number(a===slug)||specLabel(a).localeCompare(specLabel(b),'ru'));
  const detail=([s,hits])=>{
    const ref=specMeta(s),kind=hits.some(directUse);
    const all=[...new Set(hits.filter(h=>!kind||directUse(h)).map(h=>useLabels[h.type]))].join(' · ');
    const options=[...new Set(hits.map(h=>h.m))].sort();
    return `<div class="specUse" style="${playerStyle(s)}">
      ${fieldImg(s)}<div><b>${esc(ref.c.ru+' · '+ref.x.ru)}</b><small>${esc(all)} · ${esc([...new Set(hits.map(h=>h.slot))].join(', '))}</small></div>
      <div class="sourceModes">${options.map(n=>{
        const exact=hits.some(h=>h.m===n&&directUse(h)),type=[...new Set(hits.filter(h=>h.m===n).map(h=>useLabels[h.type]))].join(' · ');
        return `<a class="${exact?'exact':''}" href="${jumpLink(s,n)}" title="${esc(groupText[n]+' · '+type)}" data-visit="${s}" data-build="${n}" data-item-id="${id}" data-inspect="${hits.find(h=>h.m===n&&directUse(h))?.key||hits.find(h=>h.m===n).key}">${['Общий','М+','Рейд'][n]}</a>`;
      }).join('')}</div>
    </div>`;
  };
  return `<div class="lootLead">${rowPic({id})}<div>${item(id,null,'lootName')}<span class="lootEng">${esc(items[id].en)} · ID ${id}</span></div></div>
    <div class="itemSourceRow">${sourceCopy(id)}${pair?mapButton(...pair,'К боссу'):''}</div>
    <div class="lookupSummary"><h3>${list.length} из 40 специализаций</h3>${switchCheck('strictMatch','Только из списков',strictMatch)}</div>
    <small>Цветом выделены списки, где предмет указан напрямую. Остальные ссылки ведут к заменам или другому способу получить комплект.</small>
    ${list.map(detail).join('')||'<p class="subtext">В выбранных списках совпадений нет. Предмет всё ещё может пригодиться при другом уровне экипировки.</p>'}`;
}
function lookupView(){
  if(!lookupId)lookupId=sets[mode][0].id;
  return pageIntro('Кому нужен предмет','Проверка по 120 спискам, заменам, основам и жетонам. Можно вставить ссылку Wowhead.',fieldButton('atlas'))+
   `<div class="lookupLayout">
    <section class="pane gearSearch"><label class="field">${svg('search')}<input id="findGear" aria-label="Поиск предмета" placeholder="Название, ID, босс" type="search" value="${esc(lookupText)}"></label>
     <div id="gearResults">${itemListResults()}</div></section>
    <section class="pane itemUsage" id="itemUsage">${showUsage()}</section>
   </div>`;
}
function bindLookup(){
  $('findGear').oninput=e=>{
    lookupLimit=16;lookupText=e.target.value;
    const matches=findGear(lookupText);lookupId=matches[0]||0;
    $('gearResults').innerHTML=itemListResults();$('itemUsage').innerHTML=showUsage();rememberView(false);
  };
  $('findGear').onkeydown=e=>{if(e.key==='Enter')$('gearResults').querySelector('[data-lookup]')?.click()};
  $('itemUsage').onchange=e=>{
    if(e.target.id!=='strictMatch')return;
    strictMatch=e.target.checked;$('itemUsage').innerHTML=showUsage();rememberView(false);
    $('strictMatch')?.focus({preventScroll:true});
  };
}
function itemQuickActions(r){
  return `<div class="itemQuick">
    <button class="linkButton" data-compare="${r.key}">${svg('swap')}Сравнить</button>${lookupButton(r.id)}
    ${mapLink(r)}${fieldData.recipes[r.id]?fieldButton('craft','Рецепт','linkButton'):''}
    ${r.drop?lookupButton(r.drop,r.via==='cat'?'Кому нужна основа':r.via==='token'?'Кому нужен жетон':'Кому нужен реагент'):''}</div>`;
}
function ratingGroups(){
  const special={
    'blood-death-knight':['Вестник смерти','Сан’лейн'],
    'preservation-evoker':['Исцеление','Урон в М+'],
    'beast-mastery-hunter':['Одна цель','Несколько целей'],
    'survival-hunter':['Одна цель','Несколько целей'],
    'subtlety-rogue':['Плут','Ловчий смерти'],
    'elemental-shaman':['Предсказатель','Вестник бури']
  };
  const tables=fieldData.priorities[slug].split('/');
  const names=special[slug]||(tables.length>1?['Рейд','М+']:['Основной ориентир']);
  return tables.map((t,i)=>({name:names[i],groups:t.split(' ')}));
}
function priorityGraph(entry){
  const noRank=slug==='feral-druid';
  return `<div class="statGraph"><h3>${esc(entry.name)}</h3>
    ${entry.groups.map((group,i)=>[...group].map(k=>`<div class="statRank">
     <strong>${noRank?'•':i+1}</strong><span>${statNames[k]}</span><div class="ratingTrack"><i style="width:${100-i*22}%"></i></div></div>`).join('')).join('')}
     <small>${noRank?'Устойчивого порядка нет. Учитывайте ловкость, уровень предметов и симуляцию.':'Одинаковый номер означает близкий приоритет. Длина полос показывает очерёдность. Точный прирост зависит от экипировки.'}</small></div>`;
}
function ratingsView(){
  const entries=ratingGroups();
  return pageIntro('Приоритет характеристик',specLabel(slug)+' · Основная характеристика — '+classPrimary().toLowerCase()+'.',fieldButton('compare','Сравнить вещи'))+
  `<div class="statGraphs">${entries.map(entry=>'<section class="pane">'+priorityGraph(entry)+'</section>').join('')}
  <section class="pane ratingGuide"><h3>${svg('stone')}Как использовать</h3><p>При близком уровне вещей смотрите на порядок вторичных характеристик. Учитывайте таланты, эффекты и бонусы за 2 и 4 части.</p>
    <p>${sp.role==='tank'?'Для танка урон и выживаемость могут требовать разного набора.':sp.role==='heal'?'Для лекаря учитывайте ману, урон группы и долю собственного урона.':'Для точного сравнения урона проверьте обе вещи в '+ref('sim','Raidbots')+'.'}</p>
    <p>${ref('stat','Приоритет Method для этого спека ↗')}</p><div class="rowActions">${fieldButton('gems')}${fieldButton('craft','Крафт')}</div></section></div>`;
}
// Comparison uses literal tooltip values. A change to item level alone never
// scales ratings: players can replace every number with the in-game value.
const compareKeys=()=>({level:'Уровень',primary:classPrimary(),stam:'Выносливость',armor:'Броня',...statNames,min:'Урон мин.',max:'Урон макс.'});
const compareOptions=r=>[...new Set([statId(r),...buildData().alts[mode][r.key],...sets.flat().filter(x=>x.key===r.key).map(statId)])];
const equippedFor=k=>personalRead('worn.'+k);
const targetKey=(k,id)=>'target.'+k+'.'+id;
function templateValues(id){
  const g=seasonData.gear[id]||{};
  return {id,name:items[id]?.ru||'',level:g.level??'',primary:g.primary??0,stam:g.stam??0,armor:g.armor??0,
   ...Object.fromEntries(Object.keys(statNames).map(key=>[key,g.random?'':g.stats?.[key]??0])),
   min:g.dmg?.[0]??'',max:g.dmg?.[1]??''};
}
function diffText(a,b){
  if(a===''||a==null||b===''||b==null)return '<span class="neutral">—</span>';
  const diff=+b-(+a);
  if(!Number.isFinite(diff))return '—';
  return `<span class="${diff>0?'plus':diff<0?'minus':'neutral'}">${(diff>0?'+':'')+diff}</span>`;
}
function compareFields(r,current,wanted){
  const cell=(key,side,vals)=>`<input type="number" inputmode="numeric" min="0" max="9999999" aria-label="${side==='a'?'Надето':'Цель'} · ${esc(compareKeys()[key])}" data-stat="${key}" data-side="${side}" value="${esc(vals[key]??'')}" placeholder="—">`;
  return Object.entries(compareKeys()).filter(([k])=>!['min','max'].includes(k)||['main','off'].includes(r.key)).map(([k,label])=>`<div class="compareField"><span>${label}</span>${cell(k,'a',current)}${cell(k,'b',wanted)}<b id="delta-${k}">${diffText(current[k],wanted[k])}</b></div>`).join('');
}
function comparisonView(){
  if(!rowFor(compareSlot))compareSlot='main';
  const r=rowFor(compareSlot),ids=compareOptions(r);
  if(!ids.includes(targetItem))targetItem=ids[0];
  const current=equippedFor(compareSlot),wanted={...templateValues(targetItem),...personalRead(targetKey(compareSlot,targetItem))};
  const label=i=>i===statId(r)?(r.via==='cat'?'Основа BiS · ':'BiS · ')+items[i].ru:items[i].ru;
  const options=ids.map(i=>op(i,label(i),targetItem)).join('');
  const place=placesByDrop.get(targetItem);
  const g=seasonData.gear[targetItem];
  return pageIntro('Сравнение вещей','Выберите слот, впишите характеристики надетой вещи или подставьте их из каталога.',fieldButton('stats','Приоритеты'))+
    splitCol(`<section class="pane comparison">
    <div class="chooseSlot">${asSelect('cmpSlot','Слот',Object.fromEntries(sets[mode].map(v=>[v.key,v.slot])),compareSlot)}
      <label class="formSelect"><span>Цель · BiS и замены</span><select id="cmpTarget">${options}</select></label></div>
    <div class="itemSourceRow">${rowPic({id:targetItem})}<div>${item(targetItem)}${sourceCopy(targetItem)}</div>${place?mapButton(...place):''}</div>
    ${targetItem===statId(r)&&r.via==='cat'?'<p class="subtext">После катализатора · '+item(r.id)+'. Использованы значения основы.</p>':''}
    <div class="chooseSlot"><label class="formSelect"><span>Сейчас надето</span><select id="cmpWorn">${op('','Ввести вручную',current.id)}${[...new Set([...ids,...(current.id&&items[current.id]?[current.id]:[])])].map(i=>op(i,items[i].ru,current.id)).join('')}</select></label>
    <label class="formSelect"><span>Название надетой вещи</span><input id="cmpName" maxlength="120" placeholder="Необязательно" value="${esc(current.name||'')}"></label></div>
    <div class="compareHead"><b>Параметр</b><b>Надето</b><b>Цель</b><b>Разница</b></div>
    <div id="compareFields">${compareFields(r,current,wanted)}</div>
    <div class="compareActions"><button class="linkButton" id="clearWorn">Очистить надетое</button><button class="linkButton" id="restoreTarget">Вернуть данные базы</button></div>
    <small id="cmpSaved" role="status">${snapshot?'Снимок в режиме просмотра. Ввод не сохранится.':'Данные сохраняются для этого слота в браузере.'}</small></section>`,
    `<section class="pane ratingGuide"><h3>${svg('swap')}Как читать разницу</h3>
      <p>Справа показано, сколько добавит или уберёт цель. Пустое поле оставляет разницу неизвестной. Если параметра нет, впишите 0.</p>
      <p>Значения из базы даны для примера. Введите числа своей сложности и ранга в обеих колонках. Изменение уровня само по себе не пересчитывает статы.</p>
      ${g.random?'<p>У крафта вторичные характеристики зависят от заказа. Введите их вручную.</p>':''}
      <p>Действия аксессуаров, эффекты и бонусы сета проверьте отдельно. ${sp.role==='dps'?ref('sim','Симуляция в Raidbots ↗'):ref('stat','Гайд Method ↗')}</p>
      <div class="rowActions"><button class="basic" data-detail="${r.key}">Карточка BiS</button>${lookupButton(targetItem)}</div></section>
      <section class="pane">${ratingGroups().map(priorityGraph).join('')}</section>`);
}
function bindCompare(){
  const k=compareSlot,id=targetItem,section=document.querySelector('.comparison');
  function rerun(sel){keepFocus(()=>{drawPlanner();rememberView(false)},'#'+sel)}
  $('cmpSlot').onchange=e=>{compareSlot=e.target.value;targetItem=0;rerun('cmpSlot')};
  $('cmpTarget').onchange=e=>{targetItem=+e.target.value;rerun('cmpTarget')};
  function useWorn(i){
    const value=i?templateValues(i):{};
    $('cmpName').value=value.name||'';
    $('cmpWorn').value=i||'';
    section.querySelectorAll('[data-side="a"]').forEach(el=>el.value=value[el.dataset.stat]??'');
    update('a');
  }
  $('cmpWorn').onchange=e=>useWorn(+e.target.value);
  $('clearWorn').onclick=()=>useWorn(0);
  $('restoreTarget').onclick=()=>{
    const initial=templateValues(id);
    section.querySelectorAll('[data-side="b"]').forEach(el=>el.value=initial[el.dataset.stat]??'');
    update('b');
  };
  function update(side){
    const pair={a:{name:$('cmpName').value.trim(),id:+$('cmpWorn').value||0},b:{}};
    for(const el of section.querySelectorAll('[data-stat]')){
      if(!el.validity.valid){$('cmpSaved').textContent='Допустимы целые числа от 0 до 9 999 999.';return}
      pair[el.dataset.side][el.dataset.stat]=el.value;
    }
    for(const stat of Object.keys(compareKeys()))if($('delta-'+stat))$('delta-'+stat).innerHTML=diffText(pair.a[stat],pair.b[stat]);
    if(!snapshot&&personalWrite(side==='a'?'worn.'+k:targetKey(k,id),pair[side]))$('cmpSaved').textContent='Сохранено в этом браузере.';
  }
  section.oninput=e=>{
    if(e.target.id==='cmpName')update('a');
    else if(e.target.dataset.stat)update(e.target.dataset.side);
  };
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.lookup&&items[d.lookup]){
    lookupId=+d.lookup;
    if(area!=='lookup'){
      lookupText='';lookupLimit=16;strictMatch=false;setArea('lookup');
    }else{
      const y=$('gearResults').scrollTop;
      $('itemUsage').innerHTML=showUsage();$('gearResults').innerHTML=itemListResults();$('gearResults').scrollTop=y;rememberView(false);
    }
    if(matchMedia('(max-width:820px)').matches)$('itemUsage').scrollIntoView({block:'start'});
  }
  if(b.id==='moreGear'){
    const y=$('gearResults').scrollTop;
    lookupLimit+=24;$('gearResults').innerHTML=itemListResults();$('gearResults').scrollTop=y;
  }
  if(d.compare&&rowFor(d.compare)){
    compareSlot=d.compare;targetItem=Number(d.alt)||0;setArea('compare');
  }
});
