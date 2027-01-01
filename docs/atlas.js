'use strict';
const zones=fieldData.zones;
const atlasFiles=(name)=>asset('img/atlas/'+name+'.jpg');
const placesByDrop=new Map(),bossKeys={};
for(const [id,[ru,en,source]] of Object.entries(fieldData.extra)){
  const [src,pos]=source.split(':');
  items[id]={ru,en,img:'img/'+id+'.jpg',url:'https://www.wowhead.com/ru/item='+id,desc:''};
  seasonData.gear[id]={src,boss:zones[src]?.bosses[Number(pos)]?.name};
}
for(const [k,v] of Object.entries(zones)){
  v.bosses.forEach((b,j)=>{
    bossKeys[b.key]=[k,j];
    b.drops.forEach(id=>placesByDrop.set(id,[k,j]));
  });
}
fieldData.trash.forEach(id=>placesByDrop.set(id,['abyss',-1]));
function mapLink(r){
  const pair=placesByDrop.get(dropId(r));
  return pair?mapButton(...pair):'';
}
function mapButton(k,j,text='Карта'){
  return `<button type="button" class="linkButton mapButton" data-map="${k}" data-encounter="${j}">${svg('pin')}${esc(text)}</button>`;
}
function weeklyArt(k){
  const [z,j]=bossKeys[k],b=zones[z].bosses[j];
  return `<button class="bossPanorama" data-map="${z}" data-encounter="${j}">
  <img loading="lazy" src="${atlasFiles(z+'-inside')}" alt="" style="object-position:50% ${20+8*j}%">
  <span>${svg('pin')} Карта и добыча · ${b.drops.length}</span></button>`;
}
let atlasZone='',encounter=0,atlasLayer='',atlasQuery='',atlasKind='all';
const zoneValid=z=>Object.hasOwn(zones,z);
function setEncounter(k,n=0){
  if(!zoneValid(k)){atlasZone='';return}
  atlasZone=k;
  encounter=n===-1&&k==='abyss'?-1:(Number.isInteger(n)&&zones[k].bosses[n]?n:0);
  atlasLayer=encounter===-1?'entrance':String(zones[k].bosses[encounter].pin[0]);
}
function readAtlasRoute(q){
  setEncounter(q.get('map'),Number(q.get('boss')));
  if(atlasZone&&['inside','entrance'].includes(q.get('layer')))atlasLayer=q.get('layer');
}
function writeAtlasRoute(q,screen){
  if(screen==='atlas'&&atlasZone){
    q.set('map',atlasZone);q.set('boss',encounter);
    if(['inside','entrance'].includes(atlasLayer))q.set('layer',atlasLayer);
  }
}
function locIndex(k,v){
  return norm([v.title,places[k]?.en,...v.bosses.flatMap(b=>[b.name,places[b.key]?.en,places[b.key]?.aliases,places[b.key]?.encounter,...b.drops.map(id=>[id,items[id].ru,items[id].en].join(' '))])].join(' '));
}
const zoneIndices=Object.fromEntries(Object.entries(zones).map(([k,v])=>[k,locIndex(k,v)]));
function atlasCards(){
  const words=norm(atlasQuery).split(/\s+/).filter(Boolean);
  return [true,false].filter(a=>atlasKind==='all'||(atlasKind==='raid')===a).map(raid=>{
    const shown=Object.entries(zones).filter(([k,v])=>v.raid===raid&&words.every(w=>zoneIndices[k].includes(w)));
    if(!shown.length)return '';
    return `<section class="atlasGroup"><h3>${svg(raid?'raid':'key')}${raid?'Рейды и логово':'Подземелья М+'} · ${shown.length}</h3>
      <div class="locationGrid">${shown.map(([k,v])=>{
        const i=Math.max(0,v.bosses.findIndex(b=>words.length&&words.every(w=>norm([b.name,places[b.key]?.aliases,places[b.key]?.encounter,...b.drops.map(id=>[id,items[id].ru,items[id].en].join(' '))].join(' ')).includes(w))));
        return `<button class="locTile" data-map="${k}" data-encounter="${i}"><img loading="lazy" src="${atlasFiles(k+'-inside')}" alt="">
         <span class="locCaption"><span>${v.title}</span><small>Боссов ${v.bosses.length} · Этажей ${v.maps.length}</small></span>${svg('pin')}</button>`;
      }).join('')}</div></section>`;
  }).join('')||'<div class="empty"><h2>Локация не найдена</h2><button id="clearAtlas">Сбросить фильтры</button></div>';
}
const activeBoss=()=>encounter===-1?{name:'Рядовые противники',key:'trash',drops:fieldData.trash}:zones[atlasZone].bosses[encounter];
function mapFigure(big=false){
  const v=zones[atlasZone],inside=atlasLayer==='inside',door=atlasLayer==='entrance';
  const file=inside||door?atlasZone+'-'+atlasLayer:v.maps[+atlasLayer];
  const pins=inside||door?'':v.bosses.map((b,j)=>{
    const [floor,x,y]=b.pin;
    if(floor!==+atlasLayer)return '';
    return `<button class="mapPoint" style="left:${x}%;top:${y}%" data-place-boss="${j}" ${activeMark(j===encounter)} aria-label="${esc(b.name)}" title="${esc(b.name)}">${j+1}</button>`;
  }).join('');
  return `<div class="mapImage ${big?'bigMap':''}">
    <img alt="${esc(v.title)} · ${inside?'Локация':door?'Вход':'Схема этажа '+(+atlasLayer+1)}" src="${atlasFiles(file)}">${pins}
    ${big?'':'<button id="expandMap" aria-label="Увеличить карту" title="Увеличить">'+svg('search')+'</button>'}</div>`;
}
function mapControls(){
  const v=zones[atlasZone];
  return `<div class="pills floorTabs">${[['entrance','Вход'],['inside','Вид'],...v.maps.map((_,n)=>[String(n),'Этаж '+(n+1)])].map(([l,label])=>`<button data-floor="${l}" ${activeMark(l===atlasLayer)}>${label}</button>`).join('')}</div>`;
}
function portalGuide(){
  const v=zones[atlasZone],labels=atlasZone==='ki'?['Вход в зону','Переход','Вход в рейд']:[atlasZone==='grotto'?'Вход под водой':'Вход'];
  return `<div class="coordinates">${v.ways.map((w,j)=>`<button class="coordinate" data-way="${j}" title="Скопировать команду /way">
    ${svg('copy')}<span>${labels[j]}</span><b>${w.split(' ').slice(1).join(' · ')}</b></button>`).join('')}</div>`;
}
function bossChoice(b,j){
  const v=zones[atlasZone],f=j<0?'BoE':'Этаж '+(b.pin[0]+1);
  return `<button class="chooseFight" data-place-boss="${j}" ${activeMark(j===encounter)}>
    ${v.raid&&j>=0?sourceIcon(b.key):'<span class="bossNumber">'+(j<0?'✦':j+1)+'</span>'}
    <span><b>${esc(b.name)}</b><small>${f} · Предметов ${b.drops.length}</small></span></button>`;
}
function lootCard(b){
  const v=zones[atlasZone],p=places[b.key];
  const picks=id=>sets[mode].filter(r=>dropId(r)===id);
  const itemsHere=[...b.drops].sort((a,b)=>picks(b).length-picks(a).length);
  return `<section class="pane lootCard">
   <div class="fightBanner"><img src="${atlasFiles(atlasZone+'-inside')}" loading="lazy" alt=""><div>
     ${v.raid&&encounter!==-1?sourceIcon(b.key):svg(v.raid?'raid':'key')}<div><small>${esc(p?.encounter||v.title)}</small><h3>${esc(b.name)}</h3></div></div></div>
   <div class="between"><b>Добыча · ${b.drops.length}</b>${tag(p?.url||places[atlasZone].url,'Атлас Wowhead ↗','linkButton')}</div>
   <p class="subtext">${v.raid?(encounter===-1?'Добыча вне боёв с боссами.':'Значок звезды отмечает вещи, основы и жетоны из вашего списка.'):'В М+ добыча выдаётся в конце подземелья. Имена боссов указаны по атласу.'}</p>
   <div class="dropGrid">${itemsHere.map(id=>{
     const list=picks(id),r=list[0];
     return `<div class="dropItem${r?' myDrop':''}">${rowPic({id})}
        <div>${tag(items[id].url,esc(items[id].ru),'','data-tip-id="'+id+'"')}
        <small>${r?svg('star')+esc([r.slot,r.via==='cat'?'Основа':r.via==='token'?'Жетон':'BiS'].join(' · ')):'ID '+id}</small></div>
        <div>${r?'<button class="linkButton" data-detail="'+r.key+'">Мой слот</button>':''}${lookupButton(id)}</div></div>`;
   }).join('')}</div></section>`;
}
function atlasView(){
  const v=zones[atlasZone];
  if(!v)return pageIntro('Карты и боссы','8 подземелий и 3 рейдовые локации · 38 боёв. Найдите вход, выберите этаж и откройте добычу босса.',fieldButton('week'))+
    `<div class="atlasTools">
      <label class="field">${svg('search')}<input type="search" placeholder="Локация, босс, предмет или ID" id="atlasQuery" value="${esc(atlasQuery)}" aria-label="Поиск по атласу"></label>
      <div class="pills">${[['all','Все'],['raid','Рейды'],['dungeon','М+']].map(([k,n])=>`<button data-locations="${k}"${activeMark(k===atlasKind)}>${n}</button>`).join('')}</div>
    </div><div id="atlasResults">${atlasCards()}</div>`;
  const b=activeBoss();
  return pageIntro(v.title,(v.raid?'Рейдовая локация':'Подземелье М+')+' · Боссов '+v.bosses.length+' · Этажей '+v.maps.length, '<button class="basic" id="allMaps">← Все карты</button>')+
    `<div class="atlasTop"><section class="pane mapCard">
       ${mapControls()}${mapFigure()}${portalGuide()}
       <small>Метки боёв ориентировочные. Нажмите номер, чтобы открыть добычу. Координаты входа копируются в формате /way. ${tag(v.ref,'Как добраться ↗')}</small>
      </section><section class="pane fightList"><h3>${svg(v.raid?'raid':'key')}Боссы</h3>
      ${v.bosses.map(bossChoice).join('')}${atlasZone==='abyss'?bossChoice({name:'Рядовые противники',drops:fieldData.trash},-1):''}
      </section></div>${lootCard(b)}`;
}
function bindAtlas(){
  if($('atlasQuery'))$('atlasQuery').oninput=e=>{atlasQuery=e.target.value;$('atlasResults').innerHTML=atlasCards()};
}
function enlargeMap(){
  const b=activeBoss();
  show(zones[atlasZone].title,mapControls()+mapFigure(true)+'<div class="between"><b>'+esc(b.name)+'</b><button class="basic" id="toLoot">Добыча · '+b.drops.length+'</button></div>','atlasDialog');
}
async function clipCommand(text,title){
  try{await navigator.clipboard.writeText(text);notifySite('Скопировано в буфер обмена')}
  catch{
    show(title,'<div class="journeyForm"><textarea id="clipboardArea" aria-label="Текст для копирования" readonly>'+esc(text)+'</textarea><button class="solid" id="copyAgain">Копировать</button><small id="clipResult">Скопируйте выделенный текст.</small></div>');
    $('clipboardArea').select();$('copyAgain').onclick=()=>copyTextField($('clipboardArea'),$('copyAgain'),$('clipResult'));
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.map&&zoneValid(d.map)){
    const old=area;
    setEncounter(d.map,Number(d.encounter));
    if(old!=='atlas')setArea('atlas');else{if($('modal').open)$('modal').close();drawPlanner()}
    if(old==='atlas')rememberView(true);
    document.querySelector('.pageIntro')?.scrollIntoView({block:'start'});return;
  }
  if(area!=='atlas')return;
  if(d.locations||b.id==='clearAtlas'){
    atlasKind=d.locations||'all';if(!d.locations)atlasQuery='';
    drawPlanner();return;
  }
  if(b.id==='allMaps'){atlasZone='';drawPlanner();rememberView(true);return}
  if(!atlasZone)return;
  if(b.id==='expandMap'){enlargeMap();return}
  if(b.id==='toLoot'){$('modal').close();document.querySelector('.lootCard').scrollIntoView({block:'start'});return}
  if(d.way!==undefined){clipCommand('/way #'+zones[atlasZone].ways[+d.way],'Координаты');return}
  if(d.placeBoss!==undefined||d.floor!==undefined){
    const wasOpen=$('modal').open;
    if(d.placeBoss!==undefined)setEncounter(atlasZone,+d.placeBoss);
    else if(['inside','entrance'].includes(d.floor))atlasLayer=d.floor;
    else if(atlasLayer!==d.floor)setEncounter(atlasZone,zones[atlasZone].bosses.findIndex(x=>x.pin[0]===+d.floor));
    const top=scrollY;drawPlanner();rememberView(false);
    if(wasOpen)enlargeMap();
    else if(d.placeBoss!==undefined&&matchMedia('(max-width:860px)').matches)document.querySelector('.lootCard').scrollIntoView({block:'start'});
    else window.scrollTo({top,behavior:'instant'});
  }
});
