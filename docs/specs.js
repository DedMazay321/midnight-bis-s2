'use strict';
const roleText={dps:'Урон',tank:'Танк',heal:'Лечение'};
const groupText=['Общий BiS','М+ и крафт','Рейды и крафт'];
const roleWords={dps:'урон боец дд дпс damage dps',tank:'танк tank',heal:'лечение хил целитель healer'};
const classColors={'death-knight':'#ff768c','demon-hunter':'#ce86ff',druid:'#ff984d',evoker:'#6fdabc',hunter:'#abd473',mage:'#69ccf0',monk:'#54ffbe',paladin:'#f58cba',priest:'#fff',rogue:'#fff569',shaman:'#71b7ff',warlock:'#b39af8',warrior:'#d5a77e'};
const classOrder=Object.keys(library.classes).sort((a,b)=>library.classes[a].ru.localeCompare(library.classes[b].ru,'ru'));
const getSpec=target=>Object.hasOwn(library.profiles,target)?target:fslug;
function linkFor(target,m){
  const u=new URL(location.href);
  u.searchParams.set('spec',target);u.hash=keys[m];
  // On disk, file origins can reject changing the search string.
  if(u.protocol==='file:'){u.searchParams.delete('spec');u.hash=target+'/'+keys[m]}
  return u.href
}
function rememberView(push){
  try{history[push?'pushState':'replaceState'](null,'',linkFor(slug,mode))}catch{}
}
function routeFromAddress(){
  const url=new URL(location.href),fr=url.hash.slice(1).split('/');
  const next=getSpec(fr.length>1?fr[0]:url.searchParams.get('spec')),m=Math.max(0,keys.indexOf(fr.at(-1)));
  if(next!==slug||(keys.includes(fr.at(-1))&&m!==mode))activate(next,m);
  if(url.hash==='#specs'&&!$('modal').open)openSpecs()
}
function activate(target,m){
  slug=getSpec(target);profile=library.profiles[slug];hero=library.classes[profile.cls];
  sp=hero.specs.find(v=>v.slug===slug);sets=library.sets[slug];tier=hero.tier;mode=m;
  valid=new Set(sets.flat().map(x=>x.uid));
  storage=slug===fslug?'fury-midnight-s2-12.1.7.v1':'midnight-s2.12.1.7.'+slug+'.v1';
  hideUndo();acquired=read();resetFilter();searchIndex();
  if($('modal').open)$('modal').close();
  const url='https://www.method.gg/guides/'+slug+'/';
  refs={...data.refs,iv:['Icy Veins',profile.iv],me:['Method',url+'gearing'],stat:['Характеристики',url+'stats-races-and-consumables'],
    grotto:['Приливный грот',places.grotto.url],looks:['Облики',hero.artSource],class:[hero.ru,hero.source]};
  const role=roleText[sp.role];
  document.title=hero.ru+' · '+sp.ru+' | BiS · WoW Midnight, 2-й сезон';
  document.querySelector('link[rel=icon]').href=asset('img/'+sp.icon);
  document.body.dataset.cls=profile.cls;
  document.body.classList.toggle('notFury',slug!==fslug);
  document.documentElement.style.setProperty('--classcolor',classColors[profile.cls]);
  $('currentIcon').src=asset('img/'+sp.icon);
  $('openSpecs').setAttribute('aria-label','Выбрать спек. Сейчас '+hero.ru+' — '+sp.ru);
  $('kicker').innerHTML='<b>'+esc(hero.ru.toUpperCase())+'</b><i></i> '+(slug===fslug?'НЕИСТОВСТВО':role.toUpperCase())+' <i></i> '+(slug===fslug?'':'<span class="shortBis">BiS</span>')+'PvE';
  $('pageTitle').innerHTML=slug===fslug?'BiS для фури-воина':'<span class="leadBis">BiS · </span>'+esc(sp.ru);
  $('pageTitle').classList.toggle('longName',sp.ru.length>13);
  $('pageTitle').classList.toggle('longWord',sp.ru.split(' ').some(n=>n.length>=14));
  $('heroArt').src=asset('img/'+hero.art[0].file);
  $('credits').innerHTML=[...(slug===fslug?['wh']:[]),'iv','me','stat','va','ki','grotto','mp','cat','looks'].map(k=>ref(k)).join('');
  $('footnote').innerHTML='Ориентир для PvE во втором сезоне. '+(sp.role==='heal'?'Для лекаря учитывайте урон группы, потребность в мане и формат боя. Сравните '+ref('stat','характеристики')+' перед заказом.':sp.role==='tank'?'Для танка важны и урон, и выживаемость. При смене уровня экипировки сверяйте '+ref('stat','характеристики')+'.':'При разнице в уровне вещей проверьте свой комплект в '+ref('sim')+'.');
  render();
}
function openSpecs(){
  const markup='<div class="specTools"><label class="field">'+svg('search')+'<input type="search" enterkeyhint="search" autocomplete="off" placeholder="Класс или спек, например ШП" aria-label="Найти специализацию" id="findSpec"></label><div class="filters">'+
   ['all','dps','tank','heal'].map((r,i)=>'<button data-role="'+r+'" aria-pressed="'+(i===0)+'">'+(roleText[r]||'Все')+'</button>').join('')+
   '</div></div><div class="findCount" id="findCount" role="status"></div><div class="classGrid" id="classGrid"></div>';
  show('Класс и специализация',markup,'specDialog');
  let role='all';
  const compact=s=>norm(s).replace(/[\s_«»·]/g,'');
  function filter(){
    const tokens=norm($('findSpec').value).split(/[\s,./]+/).filter(Boolean);
    let shown=0,count=0;
    $('classGrid').innerHTML=classOrder.map(id=>{
      const c=library.classes[id];
      const available=c.specs.filter(s=>{
        if(role!=='all'&&s.role!==role)return false;
        const names=compact([c.ru,c.en,c.alias,s.ru,s.en,s.slug,library.profiles[s.slug].nick,roleWords[s.role]].join(' '));
        return tokens.every(word=>names.includes(compact(word)))
      });
      if(!available.length)return '';
      shown+=available.length;count++;
      return '<section class="choice" style="--cc:'+classColors[id]+'"><h3><img alt="" src="'+asset('img/'+c.icon)+'">'+esc(c.ru)+'</h3>'+available.map(s=>
        '<a href="'+esc(linkFor(s.slug,mode))+'" data-spec="'+s.slug+'" '+(slug===s.slug?'aria-current="true"':'')+'><img alt="" src="'+asset('img/'+s.icon)+'"><span>'+esc(s.ru)+'</span><small>'+roleText[s.role]+'</small></a>'
      ).join('')+'</section>';
    }).join('');
    $('findCount').textContent='Классы '+count+' / 13     ·     Специализации '+shown+' / 40';
    if(!shown)$('classGrid').innerHTML='<div class="empty"><h2>Спек не найден</h2><button id="allSpecs">Сбросить фильтры</button></div>';
  }
  $('findSpec').oninput=filter;
  $('findSpec').onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing&&document.querySelectorAll('[data-spec]').length===1){
      e.preventDefault();e.stopPropagation();document.querySelector('[data-spec]').click()
    }
  };
  $('modalBody').onclick=e=>{
    const button=e.target.closest('[data-role],#allSpecs'),a=e.target.closest('[data-spec]');
    if(button){
      if(button.id==='allSpecs')$('findSpec').value='';
      role=button.dataset.role||'all';
      document.querySelectorAll('[data-role]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.role===role)));
      $('modal').scrollTop=0;filter();
    }
    if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
      e.preventDefault();const next=a.dataset.spec;
      const push=next!==slug&&location.hash!=='#specs';
      activate(next,mode);rememberView(push);
      window.scrollTo({top:0,behavior:'instant'});
      $('openSpecs').focus({preventScroll:true});
    }
  };
  filter();
  if(matchMedia('(pointer:fine)').matches)$('findSpec').focus({preventScroll:true});
}
function farmHint(){
  const rows=sets[mode];
  const sorted=bySource().filter(k=>places[k].type!=='craft').map(k=>{
    const all=rows.filter(r=>r.src===k),need=all.filter(r=>!acquired.has(r.uid));
    return {k,all,need}
  }).sort((a,b)=>b.need.length-a.need.length||b.all.length-a.all.length);
  const target=sorted[0];
  let hint;
  if(!target||!target.need.length){
    hint=groupCount(rows)===rows.length?'Весь список собран. Можно переключиться на другую сборку.':'Добыча собрана. Остались заказы мастерам.';
  }else{
    hint='<strong>'+esc(places[target.k].title)+'</strong><br>Осталось получить '+target.need.length+' из '+target.all.length+'. '+target.need.map(r=>r.slot).join(', ')+'.';
  }
  const main=rows.find(r=>r.key==='main'),off=rows.find(r=>r.key==='off');
  const more=main.id===off?.id?'Понадобятся две копии оружия. Каждую руку можно отметить отдельно.':mode===1?'В М+ босс указан по атласу. Добычу вы получите из сундука после прохождения.':rows.some(r=>r.src==='trash')?'Вещь с рядовых противников можно также найти на аукционе.':rows.filter(r=>r.gid===1).length===5?'Бонус активен уже с четырьмя частями. Пятый заряд катализатора можно сберечь.':'Сначала соберите четыре части комплекта. Загляните в гайд за списком жетонов и советами по крафту.';
  return '<p>'+hint+'</p><p>'+more+'</p>';
}
function specGuide(){
  const rows=sets[mode],craftRows=rows.filter(r=>places[r.src].type==='craft');
  const tokens=tier.map(([i,src,t],n)=>'<div class="tokenrow">'+tag(items[i].url,pic(i),'','aria-label="'+esc(items[i].ru)+'"')+'<span>'+['Голова','Плечи','Грудь','Кисти рук','Ноги'][n]+item(t)+'</span><span>'+tag(places[src].url,esc(places[src].title))+' <small>· '+places[src].no+'</small></span></div>').join('');
  const crafting=craftRows.length?craftRows.map(r=>'<div class="order"><div>'+mini(r.id)+'</div><small>'+esc(places[r.src].title)+' · '+esc(r.order)+'</small>'+(r.drop?'<div class="mats">Добавьте '+mini(r.drop)+'</div>':'')+'</div>').join(''):'<p>В этом варианте все вещи можно добыть без крафта. Если какого-то слота не хватает, варианты для заказа есть в '+ref('me','гайде Method')+'.</p>';
  const main=rows.find(r=>r.key==='main'),off=rows.find(r=>r.key==='off');
  const intro=main.id===off?.id?'<p>Соберите две копии предмета «'+mini(main.id)+'», по одной для каждой руки. Отмечайте их отдельно.</p>':rows.some(r=>r.id===270173)&&[268209,268213].includes(main.id)?'<p>Сочетание «'+mini(main.id)+'» и «'+mini(270173)+'» позволяет «Гильотине» задевать вторую цель.</p>':'';
  const rem=sp.role==='dps'?'Сравните замены для своего уровня вещей в '+ref('sim')+'.':'Сверяйте '+ref('stat','приоритет характеристик')+' с талантами и задачами группы.';
  const relevant=!(mode===1&&['balance-druid','subtlety-rogue','guardian-druid','restoration-druid'].includes(slug));
  const extra=profile.tip&&relevant?'<p>'+esc(profile.tip)+'</p>':'';
  show(hero.ru+' · '+sp.ru,'<div class="rich"><h3>'+esc(hero.setName)+'</h3>'+
    '<p><b>2 части.</b> '+esc(profile.bonus[0])+'</p><p><b>4 части.</b> '+esc(profile.bonus[1])+'</p>'+
    '<p>Для полного бонуса достаточно четырёх из пяти частей. '+ref('set','Все бонусы сезона')+'.</p>'+
    '<h3>Сборка «'+groupText[mode]+'»</h3>'+intro+extra+
    '<p>Метка «В катализатор» показывает исходную вещь. Отнесите её в Луносвет, к точке <code>40.6, 64.6</code>. При превращении сохраняются её характеристики и особые эффекты. В карточке готового комплекта на Wowhead могут быть указаны базовые значения.</p>'+
    '<h3>Жетоны из Отравленной бездны</h3>'+tokens+
    '<p>С Ула’тек также выпадает '+mini(270909)+'. Обменяйте её у Кираны рядом с катализатором на любую часть комплекта.</p>'+
    '<h3>Что заказать у мастеров</h3>'+crafting+
    (craftRows.length?'<p>Одновременно можно носить две вещи с украшениями. Пары характеристик и реагенты даны как ориентир. '+rem+'</p>':'')+
    '<h3>Где искать добычу</h3><p>Для М+ указан босс из атласа. Сундук с добычей открывается в конце прохождения. С ключа +10 в Великом хранилище или за бонусный бросок можно получить «Легенду» 1/6. Обычный сундук за +10 даёт «Героя» 3/6.</p>'+
    '<p>В «М+ и крафт» нет обязательных рейдов. В «Рейды и крафт» нет обязательных ключей. Название и иконка открывают карточку предмета, строка под ним — исходный предмет или реагент.</p>'+
    '<h3>Как составлен список</h3><p>Наборы основаны на '+ref('iv')+' для патча 12.1.7. Варианты крафта, характеристик и замен сверены с '+ref('me')+'. Источники проверены по предметам в Wowhead и атласу. Ваш результат зависит от уровня вещей, талантов и боя.</p>'+
    '<p>Галочки общие для одинаковых вещей в трёх списках одного спека. Детали с разными основами для катализатора учитываются отдельно. При смене спека сохраняется его собственный прогресс.</p></div>');
}

