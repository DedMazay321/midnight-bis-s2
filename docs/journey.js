'use strict';
// Extra screens share the original planner, its back/forward history and gear state.
Object.assign(screens,{home:'Главная',players:'Мои персонажи',compare:'Сравнение вещей',vault:'Великое хранилище',
  lookup:'Кому нужен предмет',craft:'Планировщик крафта',stats:'Приоритет характеристик',atlas:'Карты и боссы',
  history:'История BiS',awards:'Достижения'});
const fieldScreens={home:homeView,players:playersView,compare:()=>comparisonView(),vault:()=>vaultView(),
  lookup:()=>lookupView(),craft:()=>craftView(),stats:()=>ratingsView(),atlas:()=>atlasView(),history:()=>historyView(),awards:()=>awardsView()};
const navIcons={home:'home',players:'party',character:'helm',list:'bag',duo:'party',week:'week',gems:'stone',trinkets:'amulet',
  talents:'path',compare:'swap',vault:'vault',lookup:'search',craft:'craft',stats:'chart',atlas:'pin',history:'scroll',awards:'award'};
const fieldButton=(id,label=screens[id],cls='basic')=>`<button class="${cls}" data-go-view="${id}">${svg(navIcons[id])}<span>${esc(label)}</span></button>`;
const op=(id,text,current)=>`<option value="${esc(id)}" ${String(id)===String(current)?'selected':''}>${esc(text)}</option>`;
const fieldImg=s=>`<img src="${asset('img/'+specMeta(s).x.icon)}" alt="">`;
const specLabel=s=>{const {c,x}=specMeta(s);return c.ru+' · '+x.ru};
const jumpLink=(s,m=mode,screen='list')=>esc(planAddress(s,m,{screen}));
const splitCol=(main,side)=>'<div class="fieldColumns"><div>'+main+'</div><div>'+side+'</div></div>';
const meterHTML=(n,total)=>`<div class="meter" role="progressbar" aria-label="Прогресс" aria-valuenow="${Math.min(total,n)}" aria-valuemin="0" aria-valuemax="${total}"><div style="width:${100*Math.min(total,n)/total}%"></div></div>`;
function readJSON(key,initial){
  try{const x=JSON.parse(readPref(key,'null'));if(x&&typeof x==='object'&&Array.isArray(x)===Array.isArray(initial))return x}catch{}
  return initial;
}
const playerList=()=>readJSON('players',[]).filter(p=>p&&/^[a-z0-9]{6,32}$/.test(p.id)&&isSpec(p.spec)&&typeof p.name==='string');
const activePlayer=(s=slug)=>playerList().find(c=>c.id===readPref('active.'+s,'')&&c.spec===s);
const playerKey=(id,s)=>'midnight.s2.hero.'+id+'.'+s+'.gear';
function playerScope(allSpecs=false){
  const c=activePlayer();return c?'hero.'+c.id+(allSpecs?'':'.'+slug):slug;
}
const journalKey=(k,shared=false)=>'journal.'+playerScope(shared)+'.'+k;
const personalRead=(k,defaultValue={},shared=false)=>readJSON(journalKey(k,shared),defaultValue);
function personalWrite(k,value,shared=false){
  if(snapshot){notifySite('Сначала вернитесь к своему списку.');return false}
  setPref(journalKey(k,shared),JSON.stringify(value));return true;
}
const favs=()=>[...new Set(readJSON('favorites',[]).filter(isSpec))];
function favoriteStar(s){
  const yes=favs().includes(s),label=(yes?'Убрать из избранного':'В избранное')+' · '+specLabel(s);
  return `<button type="button" class="favoriteStar" data-favorite="${s}" aria-label="${esc(label)}" title="${esc(label)}"${activeMark(yes)}>${svg('star')}</button>`;
}
function favoriteList(){
  const all=favs();
  return all.length?`<div class="quickFav">${all.map(s=>`<div style="${playerStyle(s)}"><a href="${jumpLink(s)}" data-visit="${s}" title="${esc(specLabel(s))}">${fieldImg(s)}${esc(specMeta(s).x.ru)}</a>${favoriteStar(s)}</div>`).join('')}</div>`:'';
}
function menuDialog(){
  const cards=(label,arr)=>`<section><h3>${label}</h3>${arr.map(s=>fieldButton(s,screens[s],s===area?'here':'')).join('')}</section>`;
  show('Все разделы',`<div class="journeyMenu">
    <div class="menuHeader">${fieldImg(slug)}<div><b>${esc(specLabel(slug))}</b><small>${esc(activePlayer()?.name||'Без персонажа')} · ${progressText()} вещей</small></div>${favoriteStar(slug)}</div>
    ${favoriteList()}
    <div class="menuGrid">${cards('Персонаж и сайт',['home','players','character','awards','history'])}
    ${cards('Экипировка',['list','compare','lookup','stats','craft','gems'])}
    ${cards('Приключения',['week','vault','atlas','duo','trinkets','talents'])}</div>
    <div class="settingLine">${animationOption('menuEffects')}<small>Выбор сохранится в этом браузере.</small></div>
  </div>`,'journeyDialog');
}
function jumpToSpec(s,m=mode,screen='list'){
  if(!isSpec(s))return;
  const opts=new URLSearchParams();opts.set('view',screen);
  activate(s,m,opts);rememberView(true);window.scrollTo({top:0,behavior:'instant'});
}
function readFieldRoute(route){
  readAtlasRoute(route);readEquipmentRoute(route);
  if(area==='character')view3d=route.has('model')?route.get('model')==='3d':readPref('model','2d')==='3d';
}
function writeFieldRoute(q,screen){
  writeAtlasRoute(q,screen);writeEquipmentRoute(q,screen);
  if(screen==='character'&&view3d)q.set('model','3d');
}
function syncJourney(){
  const p=activePlayer(),home=area==='home';
  if(home){
    document.title='Классы и персонажи · WoW Midnight | BiS второго сезона';
    document.querySelector('.brand .season').textContent='2-й сезон';
  }
  $('openCabinet').setAttribute('aria-pressed',String(Object.hasOwn(fieldScreens,area)&&!home));
  const links=[['vault','Хранилище'],['atlas','Карты и боссы'],['craft','Крафт'],['compare','Сравнение'],['lookup','Кому нужно'],['stats','Характеристики']];
  $('journeyNav').firstElementChild.innerHTML=`<div class="miniPlayers">
     <button id="managePlayers" title="Мои персонажи и избранное" aria-haspopup="dialog">${fieldImg(slug)}<span>${esc(p?p.name:'Персонажи')}</span>${svg('down')}</button>${favoriteStar(slug)}</div>
     <div class="journeyLinks">${links.map(([id,n])=>fieldButton(id,n,id===area?'here':'')).join('')}</div>${fieldButton('awards','Достижения',area==='awards'?'here':'')}`;
  if(p&&!snapshot&&!storageUnavailable)$('saver').textContent='Отметки сохраняются в этом браузере для персонажа «'+p.name+'».';

  if(area==='vault')bindVault();
  if(area==='compare')bindCompare();
  if(area==='lookup')bindLookup();
  if(area==='craft')bindCraft();
  if(area==='atlas')bindAtlas();
  if(home)bindHome();
  updateWardrobe();applyEffects();
}
function choosePlayer(id,s=slug){
  if(id){
    const p=playerList().find(q=>q.id===id);if(!p)return;
    s=p.spec;
  }
  setPref('active.'+s,id);
  jumpToSpec(s,mode);
}
function playerProgress(p){
  const rows=library.sets[p.spec][mode];
  const saved=new Set(readJSON('hero.'+p.id+'.'+p.spec+'.gear',[]));
  return [rows.filter(r=>saved.has(r.uid)).length,rows.length];
}
const ilvlText=p=>p.level?' · '+p.level+' ур.':'';
function playerCard(p,edit=false){
  const [count,total]=playerProgress(p),on=activePlayer()?.id===p.id;
  return `<article class="localHero ${on?'isPlayer':''}" style="${playerStyle(p.spec)}">
    <button class="heroPick" data-player="${p.id}">
      ${fieldImg(p.spec)}<span><b>${esc(p.name)}</b><small>${esc(specLabel(p.spec)+ilvlText(p))}</small></span><strong>${count}/${total}</strong>
    </button>${edit?'<button class="editHero linkButton" data-edit-player="'+p.id+'">Изменить</button>':''}
    ${meterHTML(count,total)}</article>`;
}
const newPlayerButton=()=>'<button class="basic" id="newPlayer">'+svg('plus')+'Добавить персонажа</button>';
function playersView(){
  const all=playerList();
  return pageIntro('Мои персонажи','Отметки, хранилище и запасы хранятся на этом устройстве. Имена в ссылки не попадают.',newPlayerButton())+
   `<section class="pane rosterPane"><h3>Персонажей · ${all.length} <small>${esc(groupText[mode])}</small></h3>
   <div class="rosterGrid">${all.map(p=>playerCard(p,true)).join('')||'<p class="subtext">Добавьте первого героя или продолжайте по специализации.</p>'}
   </div><button class="linkButton" data-base-player="1">Открыть «${esc(sp.ru)}» без персонажа ↗</button></section>
   <section class="pane"><h3>${svg('star')}Избранные специализации</h3>${favoriteList()||'<p class="subtext">Нажмите звезду рядом со специализацией на главной.</p>'}
   ${fieldButton('home','Все классы')}</section>
   <section class="pane"><h3>Настройки отображения</h3><div class="settingLine">${animationOption('personalEffects')}</div>
   <p class="subtext">Для каждого героя ведётся своя рейдовая неделя. Списки вещей разных специализаций одного героя разделены. Исходные галочки всегда доступны в режиме «Без персонажа».</p></section>`;
}
function quickPlayers(){
  show('Персонажи и избранное',`<div class="quickPanel">
    ${favoriteList()||'<p>Нажмите звезду рядом с выбранным спеком, чтобы добавить его сюда.</p>'}
    <div class="rosterGrid">${playerList().map(p=>playerCard(p)).join('')}</div>
    <button class="linkButton" data-base-player="1">Без персонажа · ${esc(sp.ru)}</button>
    <div class="rowActions">${newPlayerButton()}${fieldButton('players','Управление')}</div></div>`,'journeyDialog');
}
function playerEditor(id=''){
  const p=playerList().find(v=>v.id===id),s=p?.spec||slug,cid=library.profiles[s].cls;
  const specs=c=>library.classes[c].specs.map(x=>op(x.slug,x.ru,s)).join('');
  show(p?'Изменить персонажа':'Новый персонаж',`<form id="heroForm" class="journeyForm">
   <label>Имя персонажа<input id="heroName" maxlength="32" autocomplete="off" required placeholder="Например, Гром" value="${esc(p?.name||'')}"></label>
   <label>Уровень предметов<input id="heroLevel" inputmode="numeric" type="number" min="1" max="9999" placeholder="Необязательно" value="${esc(p?.level||'')}"></label>
   <label>Класс<select id="heroClass" ${p?'disabled':''}>${classOrder.map(c=>op(c,library.classes[c].ru,cid)).join('')}</select></label>
   <label>Специализация<select id="heroSpec">${specs(cid)}</select></label>
   <small>${p?'Можно сменить спек. Его список и прежние отметки хранятся раздельно.':'Новый персонаж начнёт с чистого списка. Прежний прогресс останется доступен без персонажа.'}</small>
   <div class="rowActions"><button type="submit" class="solid">${p?'Сохранить':'Создать и открыть'}</button>${p?'<button class="bare danger" id="deletePlayer" type="button">Удалить персонажа</button>':''}</div>
  </form>`,'profileDialog');
  $('heroClass').onchange=()=>$('heroSpec').innerHTML=specs($('heroClass').value);
  $('heroName').oninput=()=>$('heroName').setCustomValidity('');
  $('heroForm').onsubmit=e=>{
    e.preventDefault();
    const name=$('heroName').value.trim(),spec=$('heroSpec').value;
    if(!name){$('heroName').setCustomValidity('Введите имя персонажа');$('heroName').reportValidity();return}
    const heroId=p?.id||Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    const record={id:heroId,name,spec,level:Number($('heroLevel').value)||null};
    const all=playerList();
    if(p){all[all.findIndex(v=>v.id===p.id)]=record;if(activePlayer(p.spec)?.id===p.id)setPref('active.'+p.spec,'')}
    else all.push(record);
    setPref('players',JSON.stringify(all));choosePlayer(heroId);
  };
  if(p)$('deletePlayer').onclick=()=>removeHero(p);
  $('heroName').focus();
}
function removeHero(p){
  show('Удалить персонажа?',`<p>Прогресс и настройки «${esc(p.name)}» удалятся в этом браузере для всех его специализаций. Другие персонажи сохранятся.</p>
   <div class="rowActions"><button class="basic" id="keepPlayer">Отмена</button><button class="solid" id="eraseHero">Удалить</button></div>`);
  $('keepPlayer').onclick=()=>playerEditor(p.id);
  $('eraseHero').onclick=()=>{
    if(activePlayer(p.spec)?.id===p.id)setPref('active.'+p.spec,'');
    setPref('players',JSON.stringify(playerList().filter(v=>v.id!==p.id)));
    const belongs=k=>k.startsWith('midnight.s2.')&&k.includes('.hero.'+p.id+'.');
    try{for(const k of Object.keys(localStorage))if(belongs(k))localStorage.removeItem(k)}catch{}
    for(const k of memory.keys())if(belongs(k))memory.delete(k);
    jumpToSpec(slug,mode,'players');
  };
}
function homeGrid(query='',kind='all'){
  const tokens=norm(query).split(/\s+/).filter(Boolean);
  return classOrder.map(k=>{
    const c=library.classes[k];
    const visible=c.specs.filter(x=>{
      if(kind==='fav'?!favs().includes(x.slug):kind!=='all'&&kind!==x.role)return false;
      const terms=norm([c.ru,c.en,c.alias,x.ru,x.en,x.slug,roleWords[x.role],library.profiles[x.slug].nick].join(' '));
      return tokens.every(t=>terms.includes(t));
    });
    if(!visible.length)return '';
    return `<section class="classTile" style="--cc:${classColors[k]};--biome:url(${asset('img/realms/small/'+k+'.webp')})">
      <h3><img alt="" src="${asset('img/'+c.icon)}">${esc(c.ru)}</h3>
      ${visible.map(x=>`<div class="classSpec" style="${playerStyle(x.slug)}">
        <a data-visit="${x.slug}" href="${jumpLink(x.slug)}">${fieldImg(x.slug)}<span>${esc(x.ru)}</span><small>${roleText[x.role]}</small></a>${favoriteStar(x.slug)}</div>`).join('')}
    </section>`;
  }).join('')||'<div class="empty"><h2>Нет подходящих специализаций</h2><button id="allClasses">Сбросить фильтры</button></div>';
}
let homeQuery='',homeFilter='all';
function homeView(){
  const all=playerList(),p=activePlayer();
  return `<div class="welcome">
    <div class="welcomeInfo"><div class="kicker"><b>2-Й СЕЗОН</b><i></i> MIDNIGHT <i></i> 12.1.7</div>
      <h1>Собери свой <em>BiS</em></h1>
      <p>Выбери класс и специализацию. Отмечай добычу и сравнивай вещи для рейдов и ключей.</p>
      <div class="rowActions"><a class="solid continueHero" data-visit="${slug}" href="${jumpLink(slug)}">${fieldImg(slug)}<span>${esc(p?p.name+' · '+sp.ru:specLabel(slug))}</span> →</a>
      ${fieldButton('atlas','Карты и боссы')}</div>
    </div>
    <div class="welcomePlayer"><div class="between"><h2>Мои персонажи</h2>${fieldButton('players','Все','linkButton')}</div>
     ${all.length?'<div class="rosterGrid">'+all.slice(0,2).map(p=>playerCard(p)).join('')+'</div>':'<p>Добавь имя и уровень предметов для отдельного списка экипировки.</p>'}
     ${newPlayerButton()}
    </div></div>
    <div class="waypoints">${[['lookup','Кому нужен предмет'],['compare','Сравнение'],['vault','Хранилище'],['craft','Крафт'],['awards','Достижения'],['history','История BiS']].map(([id,t])=>fieldButton(id,t,'')).join('')}</div>
    <div id="homeFavs">${favoriteList()}</div>
    <section class="choiceHub"><div class="choiceTools"><h2>Классы и специализации</h2>
      <label class="field">${svg('search')}<input type="search" id="classQuery" placeholder="Класс или спек" aria-label="Поиск класса или специализации" value="${esc(homeQuery)}"></label>
      <div class="pills">${['all','tank','heal','dps','fav'].map(k=>`<button data-class-filter="${k}"${activeMark(k===homeFilter)}>${roleText[k]|| (k==='fav'?svg('star')+'<span class="sr">Избранное</span>':'Все')}</button>`).join('')}</div></div>
      <div class="classTiles" id="homeClasses">${homeGrid(homeQuery,homeFilter)}</div>
    </section>
    <div class="settingLine">${animationOption('homeEffects')}<small>13 классов · 40 специализаций · 120 списков</small></div>`;
}
function bindHome(){
  const refresh=()=>{
    $('homeClasses').innerHTML=homeGrid(homeQuery,homeFilter);
    document.querySelectorAll('[data-class-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.classFilter===homeFilter)));
  };
  $('classQuery').oninput=e=>{homeQuery=e.target.value;refresh()};
  $('classQuery').onkeydown=e=>{
    if(e.key==='Enter'&&document.querySelectorAll('#homeClasses [data-visit]').length===1)document.querySelector('#homeClasses [data-visit]').click();
  };
  document.querySelector('.choiceHub').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.id==='allClasses'){homeFilter='all';homeQuery=$('classQuery').value='';refresh()}
    if(b.dataset.classFilter){homeFilter=b.dataset.classFilter;refresh()}
  };
}
$('homeBtn').onclick=()=>{homeQuery='';homeFilter='all';jumpToSpec(slug,mode,'home')};
$('openCabinet').onclick=menuDialog;
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-visit]');
  if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
    e.preventDefault();jumpToSpec(a.dataset.visit,a.dataset.build!==undefined?Number(a.dataset.build):mode,a.dataset.screen||'list');
    if(a.dataset.inspect&&rowFor(a.dataset.inspect)){
      openDetail(a.dataset.inspect);
      const alt=$('modalBody').querySelector('[data-alt="'+a.dataset.itemId+'"]')?.closest('.replacement');
      if(alt){alt.classList.add('matchAlt');alt.scrollIntoView({block:'center'})}
    }
    return;
  }
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.favorite&&isSpec(d.favorite)){
    const old=favs(),s=d.favorite;
    setPref('favorites',JSON.stringify(old.includes(s)?old.filter(x=>x!==s):[s,...old]));
    const dialog=$('modal').open,menu=dialog&&document.querySelector('.journeyMenu');
    const y=scrollY,top=$('modal').scrollTop;
    drawPlanner();
    if(dialog){if(menu)menuDialog();else quickPlayers();$('modal').scrollTop=top}
    const sel=(dialog?'#modalBody ':area==='home'?'#homeClasses ':'#journeyNav ')+'[data-favorite="'+s+'"]';
    document.querySelector(sel)?.focus({preventScroll:true});scrollTo({top:y,behavior:'instant'});
  }
  if(b.id==='managePlayers')quickPlayers();
  if(b.id==='newPlayer'||d.editPlayer)playerEditor(d.editPlayer);
  if(d.player)choosePlayer(d.player);
  if(d.basePlayer)choosePlayer('');
});
