'use strict';
function collectionMilestones(owned=acquired){
  const rows=sets[mode],have=r=>owned.has(r.uid),total=rows.filter(have).length;
  const subset=(name,icon,desc,fn,count)=>{
    const rowsFor=rows.filter(fn),goal=count||rowsFor.length,done=Math.min(goal,rowsFor.filter(have).length);
    return {name,icon,desc,goal,done};
  };
  const stages=[
    subset('Первая находка','spark','Получить первый предмет из списка.',()=>true,1),
    subset('К бою готов','axes','Собрать оружие и предметы для обеих рук по списку.',r=>r.key==='main'||r.key==='off'),
    subset('Начало комплекта','helm','Активировать бонус за две части.',r=>r.gid===1,2),
    subset('Сила комплекта','stone','Собрать четыре части классового набора.',r=>r.gid===1,4),
    subset('Пара на удачу','amulet','Получить оба аксессуара.',r=>r.key[0]==='t'),
    subset('Властелин колец','all','Собрать оба кольца.',r=>r.key[0]==='r'),
    subset('Работа мастера','craft','Закрыть все слоты крафта в этой сборке.',r=>places[r.src].type==='craft'),
    subset('На полпути','up','Закрыть половину слотов.',()=>true,Math.ceil(rows.length/2)),
    subset('С головы до ног','bag','Найти всю броню, включая плащ.',r=>!['main','off','r1','r2','t1','t2','neck'].includes(r.key)),
    {name:'Полный BiS',icon:'award',desc:'Собрать все предметы выбранного списка.',goal:rows.length,done:total}
  ];
  return stages.filter(x=>x.goal>0);
}
function awardsView(){
  const stages=collectionMilestones(),n=stages.filter(x=>x.done===x.goal).length;
  return pageIntro('Достижения',specLabel(slug)+' · '+groupText[mode]+' · '+(snapshot?'Снимок':activePlayer()?.name||'Без персонажа'),fieldButton('list','К вещам'))+
  `<section class="pane milestoneBanner"><div class="rewardSeal">${svg('award')}</div>
    <div><h3>${n===stages.length?'Все достижения открыты':'Достижений открыто · '+n+' из '+stages.length}</h3>${meterHTML(n,stages.length)}
    <small>Засчитываются текущие галочки. Если убрать отметку, прогресс достижения тоже изменится.</small></div></section>
  <div class="rewardGrid">${stages.map(x=>`<article class="pane reward ${x.done===x.goal?'won':''}"><div class="rewardSeal">${svg(x.icon)}</div>
     <div><h3>${esc(x.name)}</h3><small>${esc(x.desc)}</small>${meterHTML(x.done,x.goal)}
     <span>${x.done===x.goal?'Открыто':'В процессе'} · ${x.done} / ${x.goal}</span></div></article>`).join('')}</div>`;
}
// Compare stable slot IDs, including the base used to catalyse a tier piece.
// Only the last observed catalogue plus actual changes are stored on this device.
const historyKey='catalogue.12.1';
function updateHistory(){
  const old=readJSON(historyKey,{}),changes=[],next={};
  for(const [s,tabs] of Object.entries(library.sets)){
    next[s]=tabs.map((rows,i)=>Object.fromEntries(rows.map(r=>{
      const stamp=[r.id,r.drop,r.src,r.order||'',r.boss||''],before=old[s]?.[i]?.[r.key];
      if(Array.isArray(before)&&JSON.stringify(before)!==JSON.stringify(stamp))
        changes.push({s,i,slot:r.slot,before,after:stamp});
      return [r.key,stamp];
    })));
  }
  const compact=JSON.stringify(next);
  if(compact===JSON.stringify(old))return;
  if(changes.length){
    const archive=readJSON('gearHistory',[]);
    archive.unshift({date:new Date().toISOString(),changes});
    setPref('gearHistory',JSON.stringify(archive.slice(0,20)));
  }
  setPref(historyKey,compact);
}
function historyView(){
  const raids=sets[mode].filter(r=>raidIds.includes(r.src)),repo='https://github.com/DedMazay321/midnight-bis-s2/commit/';
  const releases=[
    ['1 января 2027','Инструменты персонажа','Добавлены карты с добычей, сравнение вещей, крафт, хранилище и достижения. Набор рекомендаций 12.1.7 не менялся.',''],
    ['1 января 2027','Оформление всех специализаций','Появились 13 пейзажей классов и 40 тем со своими цветами и эмблемами.','f66e2ce'],
    ['1 января 2027','Замены для каждого слота','Добавлены по три альтернативы, характеристики, камни, чары, таланты и отметки рейдовой недели.','8113200'],
    ['30 декабря 2026','Уточнение источников','Для рейдовых вещей указаны имена боссов и ссылки на атлас.','06ae657'],
    ['30 декабря 2026','Первый список сезона','Опубликованы общий BiS, М+ и рейдовые сборки для 40 специализаций.','4c5087b']
  ];
  const rows=readJSON('gearHistory',[]).map(h=>{
    const diff=h.changes?.filter(c=>c.s===slug&&c.i===mode);
    if(!diff?.length)return '';
    const display=([id,drop,src,order,boss])=>esc([items[id]?.ru||'ID '+id,drop?(items[drop]?.ru||'ID '+drop):'',places[src]?.title,boss!==places[src]?.title?boss:'',order].filter(Boolean).join(' · '));
    return `<article class="gearChange"><b>${esc(new Date(h.date).toLocaleDateString('ru-RU'))} · при открытии сайта</b>${diff.map(c=>`<div><b>${esc(c.slot)}</b><del>${display(c.before)}</del><span>${display(c.after)}</span></div>`).join('')}</article>`;
  }).join('');
  return pageIntro('История BiS',specLabel(slug)+' · '+groupText[mode],fieldButton('list','Экипировка'))+
  splitCol(`<section class="pane"><h3>Изменения вещей · 12.1.7</h3>
    ${rows||'<p class="subtext">С момента первой публикации и до этой версии замены основных предметов не было. Когда изменится список, здесь появятся прежние и новые рекомендации по слотам.</p>'}
    <p class="subtext">Браузер сверяет версии каталога при открытии сайта. История сохраняется на этом устройстве. Ваши галочки на неё не влияют.</p>
    ${raids.length?'<details class="historyDetails"><summary>Уточнённые источники · '+raids.length+'</summary>'+raids.map(r=>'<div>'+rowPic(r)+'<span>'+esc(r.slot)+'<b>'+esc(places[r.src].title)+'</b></span>'+mapLink(r)+'</div>').join('')+'</details>':''}
    <p class="subtext">Гайды по спеку · ${ref('iv')} · ${ref('me')}</p></section>`,
    `<section class="pane"><h3>Обновления сайта</h3><div class="releaseLog">${releases.map(([date,title,blurb,hash])=>`<article><small>${date} ${hash?tag(repo+hash,'Версия ↗'):''}</small><b>${title}</b><p>${blurb}</p></article>`).join('')}</div></section>`);
}
updateHistory();
