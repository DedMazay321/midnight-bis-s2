'use strict';
const talentURL=s=>'https://www.method.gg/guides/'+s+'/talents';
const ivURL=(s,name)=>library.profiles[s].iv.replace('gear-best-in-slot',name);
const labelFirst=s=>s[0].toLocaleUpperCase('ru')+s.slice(1);
function modChip(id){
  const [name,full,desc]=seasonData.mods[id];
  const link='https://www.wowhead.com/ru/'+(id<0?'spell=':'item=')+Math.abs(id);
  return tag(link,`<img loading="lazy" alt="" src="${asset('img/mods/'+id+'.jpg')}"><span><strong>${esc(labelFirst(name))}</strong>${desc?'<small>'+esc(desc)+'</small>':''}</span>`,'modChip','title="'+esc(full)+'"');
}
function enchantsFor(r){
  if(r.key==='off'&&!seasonData.gear[r.id].weapon)return [];
  const key=r.key[0]==='r'?'ring':r.key;
  const list=buildData().enchants[key]||[];
  if(slug==='frost-death-knight'&&key==='main'&&mode===1)return [...list].reverse();
  return list;
}
function enchantNote(key){
  if(slug==='frost-death-knight'&&key==='main')return 'Для «Дыхания Синдрагосы» берите каменную горгулью, для Frostbane — режущий лёд.';
  if(slug==='blood-death-knight'&&key==='main')return 'Для San’layn — полнокровие. Для Deathbringer выбор зависит от числа целей.';
  if(slug==='blood-death-knight'&&key[0]==='r')return 'Упорство для Deathbringer, гнев природы для San’layn.';
  if(key==='legs')return 'Накладки или нить для ног';
  if(key==='r1')return 'На каждое из двух колец';
  return '';
}
function gemView(){
  const data=buildData(),right=sets[mode].filter(r=>enchantsFor(r).length&&r.key!=='r2');
  const exclude=sets[mode].filter(r=>!enchantsFor(r).length);
  return pageIntro('Камни и чары',hero.ru+' · '+sp.ru+' · '+groupText[mode]+' · '+statHint(),tag(ivURL(slug,'gems-enchants-consumables'),'Гайд Icy Veins ↗','linkButton'))+
  `<div class="modLayout"><section class="pane enchantPane">
    <h3>${svg('spark')} Улучшения по слотам</h3>
    ${right.map(r=>{
      const list=enchantsFor(r),note=enchantNote(r.key);
      return `<article class="modLine">
      <button data-detail="${r.key}" data-tip-slot="${r.key}" class="equippedSmall">${rowPic(r)}<span><strong>${esc(r.key==='r1'?'Оба кольца':r.slot)}</strong><small>${esc(r.key==='r1'?'Кольцо 1 и кольцо 2':nameFor(r))}</small></span></button>
      <div>${modChip(list[0])}${list.length>1?'<details class="otherMods"><summary>Другие варианты · '+(list.length-1)+'</summary>'+list.slice(1).map(modChip).join('')+'</details>':''}${note?'<p>'+esc(note)+'</p>':''}</div>
      </article>`;
    }).join('')}
    <small class="modException">Для остальных слотов в гайде нет отдельных постоянных чар. ${esc(exclude.map(r=>r.slot).join(', '))}. Самоцветы подходят только для вещей с гнёздами.</small>
    </section>
    <div><section class="pane socketChoices"><h3>${svg('stone')} Один особый алмаз</h3><p class="subtext">Выберите один талассийский алмаз на весь комплект.</p>
    ${data.diamonds.map(modChip).join('')}</section>
    <section class="pane socketChoices"><h3>Остальные гнёзда</h3><p class="subtext">Выбирайте самоцвет под нужные вторичные характеристики. Значения зависят от качества.</p>
    ${data.stones.map(modChip).join('')}</section>
    <p class="subtext">При нескольких вариантах чар на один слот выберите один. ${ref('stat','Сверить характеристики ↗')}</p></div>
    </div>`;
}
function contextSwitch(){
  return '<div class="pills modeChips" role="group" aria-label="Формат боя">'+['Рейд','М+'].map((l,i)=>'<button data-context="'+i+'"'+activeMark(i===contextMode)+'>'+svg(i?'key':'raid')+l+'</button>').join('')+'</div>';
}
function talentView(){
  const rows=buildData().builds[contextMode],second=contextMode===1;
  return pageIntro('Таланты',hero.ru+' · '+sp.ru+' · Патч 12.1.7',contextSwitch())+
  `<div class="talentLayout"><section class="talentCards">
    ${rows.map(([name,code,iv],idx)=>{
      const link=iv?ivURL(slug,'spec-builds-talents'):talentURL(slug);
      return `<article class="pane talentCard"><div class="talentLead">
        <img src="${asset('img/'+sp.icon)}" alt=""><div><small>${second?'М+':'Рейд'} · ${esc(sp.ru)}</small><h3>${esc(name)}</h3></div>
        ${tag(link,(iv?'Icy Veins':'Method')+' ↗','linkButton')}</div>
        <div class="codeRow"><input id="talentCode${idx}" aria-label="Код импорта · ${esc(name)}" readonly value="${esc(code)}" spellcheck="false">
        <button class="solid copyTalent" data-copycode="${idx}">${svg('copy')} Копировать код</button></div>
        <div role="status" id="codeState${idx}" class="codeState"></div>
        </article>`;
    }).join('')}
   </section>
   <div><section class="pane howTo"><h3>Как импортировать</h3><ol>
     <li>Выберите формат боя и скопируйте код.</li>
     <li>В игре выберите специализацию «${esc(sp.ru)}» и откройте «Таланты».</li>
     <li>В меню наборов нажмите «Импорт», вставьте код и придумайте название.</li>
     <li>Загрузите набор и примените изменения.</li>
   </ol><p>Код относится к версии 12.1.7. После изменений дерева сверьтесь с гайдом у нужного билда.</p></section>
   <section class="pane"><h3>Экипировка</h3><p class="subtext">Сравните аксессуары и чары под эти таланты.</p>
    <div class="rowActions"><button class="basic" data-go-view="trinkets">Аксессуары</button><button class="basic" data-go-view="gems">Камни и чары</button></div></section></div></div>`;
}
let trinketSystem='combat';
const tierSequence=['S','A','B','C','D','E','F','Z','?'];
const rankNames={S:'Лучшие',A:'Сильные',B:'Хорошие',C:'Ситуативные',D:'Запасные',E:'Низкий приоритет',F:'Последний выбор',Z:'Для защиты','?':'Без оценки'};
function gradeToday(){
  const q=buildData();
  const idx=q.kind==='mode'?contextMode:q.kind==='hero'?trinketHero:0;
  const grades={...q.tiers[idx]};
  for(const [a,b] of q.logs[contextMode?'mythic-plus':'raid'].pairs){grades[a]??='?';grades[b]??='?'}
  return grades;
}
function trinketTile(i,sim,leaders){
  const a=items[i],g=seasonData.gear[i],already=sets[mode].find(t=>t.id===i);
  return `<div class="trinkTile">
   <div class="trinkName"><a href="${esc(a.url)}" data-tip-id="${i}" target="_blank" rel="noopener noreferrer">${rowPic({id:i})}<span>${esc(a.ru)}</span></a>
   ${sim[i]?'<div class="simGain">+'+String(sim[i]).replace('.',',')+'% DPS</div>':''}
   ${leaders.includes(i)?'<span class="logLeader">В самой частой паре</span>':''}
   ${already?'<button data-detail="'+already.key+'" class="inSet">'+(worn(already)?'Собрано':'В сборке')+'</button>':''}</div>
   ${sourceCopy(i)}
   <small>${esc(a.desc|| (g.use?'По нажатию':'Пассивный эффект'))}</small>
   <details class="statFold"><summary>Характеристики</summary>${statBox(i)}</details></div>`;
}
function trinketView(){
  const q=buildData(),isKey=contextMode===1;
  const meta=q.logs[isKey?'mythic-plus':'raid'],leaders=meta.pairs[0].slice(0,2);
  const hasSim=Object.keys(q.sim[contextMode]).length>0;
  const bySim=hasSim&&trinketSystem==='combat';
  const sim=bySim?q.sim[contextMode]:{};
  const table=gradeToday();
  const ordered=Object.keys(sim).map(Number).sort((a,b)=>sim[b]-sim[a]);
  if(bySim){
    Object.keys(table).forEach(i=>table[i]='?');
    for(const id of ordered){
      const rank=ordered.findIndex(t=>sim[t]===sim[id])+1;
      table[id]=rank<=3?'S':rank<=6?'A':rank<=10?'B':'C';
    }
  }
  const simURL='https://mythicsim.com/best-trinkets/'+slug+'?style='+(isKey?'cleave':'patchwerk');
  const simName=isKey?'Бой с 3 целями':'Бой с 1 целью';
  const list=Object.keys(table).map(Number).filter(i=>trinketSource==='all'||places[seasonData.gear[i].src].type===trinketSource);
  const ratingText=q.kind==='mode'?(isKey?'Оценки для М+':'Оценки для рейдов'):q.kind==='hero'?'Общие оценки для выбранной ветки героя':'Общие оценки для рейдов и М+';
  return pageIntro('Аксессуары',hero.ru+' · '+sp.ru+' · Патч 12.1.7',contextSwitch())+
   `<section class="pane pairLogs"><div class="pairLogsTitle"><div><h3>Частые пары · ${isKey?'М+':'Рейд'}</h3>
     <p class="subtext">Процент показывает долю боевых логов с этой парой. Сила эффекта зависит от боя.</p></div>
     ${tag(meta.url,'SeeMeta'+(meta.patch?' · '+meta.patch:'')+' ↗','linkButton')}</div>
     <div class="logGrid">${meta.pairs.map(([a,b,n],j)=>`<div class="logPair"><div class="logNumber"><span>№ ${j+1}</span><b>${String(n).replace('.',',')}%</b></div>
       ${[a,b].map(i=>tag(items[i].url,rowPic({id:i})+'<span>'+esc(items[i].ru)+'</span>','pairPiece','data-tip-id="'+i+'"')).join('<span class="plus">+</span>')}
       <div class="logMeter"><i style="width:${n}%"></i></div></div>`).join('')}</div>
   </section>
   <div class="tierIntro"><div><h3>Тир-лист · ${isKey?'М+':'Рейд'}</h3><small>${bySim?simName+' · '+tag(simURL,'MythicSim ↗'):esc(ratingText)+' · '+ref('iv','Icy Veins ↗')}</small></div>
   <div class="rowActions">
   ${hasSim?asSelect('tierSystem','Основа рейтинга',{combat:simName,guide:'Гайд Icy Veins'},trinketSystem):''}
   ${q.kind==='hero'?asSelect('tierHero','Герой',{0:'Aldrachi Reaver',1:'Annihilator'},String(trinketHero)):''}
   ${asSelect('tierSource','Где добыть',{all:'Все источники',raid:'В рейде',dungeon:'В М+'},trinketSource)}</div></div>
   ${bySim?'<p class="rankMethod">Сравнение на уровне 334. Проценты — прирост урона относительно пустого слота в тесте MythicSim. '+(isKey?'Три цели — ориентир для паков в М+. ':'Одна цель — ориентир для одиночного босса. ')+'S — первые три места среди показанных в справочнике, A — 4–6, B — 7–10, C — остальные. Фильтр добычи оценки не меняет.</p>':'<p class="rankMethod">Сначала внутри каждого тира показаны вещи из самой частой пары для '+(isKey?'ключей':'рейда')+'. '+(q.kind==='mode'?'У этой специализации гайд даёт отдельные оценки по формату боя.':'Оценки из гайда общие. Популярность сочетаний взята из логов отдельно для каждого режима.')+'</p>'}
   <div class="tierRows">${tierSequence.map(grade=>{
    const ids=list.filter(i=>table[i]===grade).sort((a,b)=>bySim?(sim[b]||0)-(sim[a]||0):Number(leaders.includes(b))-Number(leaders.includes(a)));
    if(!ids.length)return '';
    return `<section class="tierRow" data-grade="${grade}"><div class="gradeLabel"><b>${grade==='Z'?svg('helm'):grade}</b><small>${rankNames[grade]}</small></div><div class="tierGear">${ids.map(i=>trinketTile(i,sim,leaders)).join('')}</div></section>`;
   }).join('')}</div>
   <p class="subtext">Рейтинг охватывает рейдовые аксессуары и добычу из подземелий сезона. Рейдовые вещи можно использовать в ключах, а вещи из ключей — в рейдах. Популярность пары и оценка отдельного предмета могут различаться. ${sp.role==='dps'?ref('sim','Сравнить в Raidbots ↗'):ref('me','Гайд по экипировке ↗')}</p>`;
}
function adviceButtons(b){
  if(b.dataset.context!==undefined){
    contextMode=Number(b.dataset.context);
    keepFocus(()=>{drawPlanner();rememberView(false)},'[data-context="'+contextMode+'"]');
  }
  if(b.dataset.copycode!==undefined){
    const j=b.dataset.copycode;
    copyTextField($('talentCode'+j),b,$('codeState'+j));
  }
}
$('planView').addEventListener('change',ev=>{
  if(ev.target.id==='tierSource')trinketSource=ev.target.value;
  else if(ev.target.id==='tierSystem')trinketSystem=ev.target.value;
  else if(ev.target.id==='tierHero')trinketHero=Number(ev.target.value);
  else return;
  keepFocus(()=>{drawPlanner();rememberView(false)},'#'+ev.target.id);
});
$('planView').addEventListener('click',ev=>{if(ev.target.matches('.codeRow input'))ev.target.select()});
