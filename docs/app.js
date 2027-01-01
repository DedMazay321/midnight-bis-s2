'use strict';
const {items,places}=library;
const {groups}=data;
let slug,profile,hero,sp,sets,tier,storage,refs,valid,acquired,mode,selected='',undo=null,timer;
const fslug='fury-warrior';
const asset=p=>globalThis.localAsset?globalThis.localAsset(p):p;
const $=id=>document.getElementById(id);
const svg=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const tag=(url,label,cls='',attributes='')=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" class="'+cls+'" '+attributes+'>'+label+'</a>';
const item=(id,title,cls='')=>tag(items[id].url,title||esc(items[id].ru),cls,'title="'+esc(items[id].en)+' · Wowhead"');
const pic=id=>'<img alt="" src="'+asset(items[id].img)+'">';
const mini=id=>item(id,pic(id)+' '+esc(items[id].ru),'mini');
const ref=(k,label)=>tag(refs[k][1],label||refs[k][0]);

const keys=['bis','mplus','raid'];

const read=()=>{try{return new Set(JSON.parse(readLocal(storage,'[]')).filter(x=>valid.has(x)))}catch{return new Set()}};

const groupCount=(rows)=>rows.filter(r=>acquired.has(r.uid)).length;
const bySource=()=>[...new Set(sets[mode].map(r=>r.src))].sort((a,b)=>places[a].rank-places[b].rank);
const typ={dungeon:'key',raid:'raid',craft:'craft',delve:'bag'};
const via={cat:'В катализатор',token:'Жетон',craft:'Украшение'};
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/['’‘ʼ"\u00ad-]/g,'').trim();
const slots={main:'main mainhand основная рука оружие',off:'off offhand оружие левая рука',t1:'trinket 1 триня аксессуар',t2:'trinket 2 триня аксессуар',head:'helm head шлем',shoulder:'shoulders наплечники',chest:'chest нагрудник',hands:'gloves hands перчатки руки',back:'back cloak плащ',wrist:'wrist bracers наручи',waist:'waist belt ремень',legs:'legs штаны поножи',feet:'feet boots обувь сапоги',neck:'neck necklace ожерелье',r1:'ring 1 палец',r2:'ring 2 палец'};
function searchIndex(){
  sets.forEach(rows=>rows.forEach(r=>{
    const p=places[r.src],b=items[r.drop],a=items[r.id];
    r.index=norm([a.ru,a.en,r.id,b?.ru,b?.en,r.drop||'',r.slot,slots[r.key],r.note,r.order,b?.desc,a.desc,r.boss,p.title,p.encounter,p.aliases,p.sub,p.en,p.no,p.type==='raid'&&r.boss?'босс боссы бой '+p.no.split('/')[0]:'',via[r.via],r.gid===1?'комплект сет tier '+hero.setName:'',r.via==='cat'?'катализатор catalyst':'',({dungeon:'м+ m+ подземелье ключи',raid:'рейд',craft:'крафт заказ мастер '+(r.src==='craft'?'кузнец':''),delve:'вылазка сундук delve'})[p.type]].join(' '));
  }));
}
const sourceURL=r=>places[r.src].url||items[r.id].url;
const encounterLabel=p=>p.encounter?'<span class="encounter">'+esc(p.encounter)+'</span>':'';
function tokenRows(){
  return tier.map(([i,src,t],n)=>{
    const p=places[src],slot=['Голова','Плечи','Грудь','Кисти рук','Ноги'][n];
    return '<div class="tokenrow">'+tag(items[i].url,pic(i),'','aria-label="'+esc(items[i].ru)+'"')+
      '<span>'+slot+item(t)+'</span><span class="tokenBoss">'+tag(p.url,esc(p.title))+
      '<small>'+esc(p.encounter||p.sub)+' · '+esc(p.no)+'</small></span></div>';
  }).join('');
}
const orderLabel=r=>r.id===251513?'Встроенное украшение':'Заказ · '+r.order;
function save(){
  if(snapshot){rememberView(false);return}
  storeLocal(storage,JSON.stringify([...acquired]));
}
function line(r){
  const a=items[r.id],p=places[r.src],done=acquired.has(r.uid),kind=p.type;
  const detail=r.drop?item(r.drop,pic(r.drop)+'<span>'+via[r.via]+' · '+esc(items[r.drop].ru)+'</span>','get '+r.via):'<span class="note">'+esc(r.note)+'</span>';
  const lower=kind==='raid'?encounterLabel(p)+esc(p.sub)+' · '+esc(p.no):kind==='dungeon'?'М+ · '+esc(r.boss):kind==='craft'?esc(orderLabel(r)):esc(p.sub);
  const tooltip=kind==='raid'&&r.boss?p.title+' · '+(p.encounter?p.encounter+' · ':'')+p.en+' · Атлас подземелий':p.en;
  const picture=tag(a.url,pic(r.id),'picture','aria-label="'+esc(a.ru)+' на Wowhead" data-tip-slot="'+r.key+'"');
  return '<article class="line'+(done?' done':'')+'" data-key="'+r.uid+'">'+picture+
    '<div class="itemBlock"><span class="slot">'+esc(r.slot)+priorityFlag(r)+'</span>'+tag(a.url,esc(a.ru),'title','data-tip-slot="'+r.key+'"')+detail+'</div>'+
    '<div class="source '+kind+'">'+tag(sourceURL(r),sourceIcon(r.src)+'<span>'+esc(p.title)+'</span>','placeTitle','title="'+esc(tooltip)+'"')+
    '<span class="m">'+lower+'</span></div><button class="alternates" data-detail="'+r.key+'" aria-label="'+esc('Характеристики и замены · '+a.ru)+'" title="Характеристики и 3 замены">'+svg('swap')+'<span>Замены</span></button><label class="check" title="Отметить полученный предмет"><input aria-label="'+esc(r.slot+' · '+a.ru)+'" type="checkbox" data-uid="'+r.uid+'" '+(done?'checked':'')+'>'+svg('mark')+'</label></article>';
}
function routes(){
  return bySource().map(code=>{
    const p=places[code],r=sets[mode].filter(x=>x.src===code),n=groupCount(r);
    const extra=p.type==='raid'?'<small>'+esc(p.encounter||p.sub)+'</small>':'';
    return '<button class="farm '+p.type+(r.length===n?' full':'')+'" data-zone="'+code+'" aria-pressed="'+(code===selected)+'" aria-label="'+esc([p.title,p.encounter,p.sub].filter(Boolean).join(' · '))+' · собрано '+n+' из '+r.length+'" title="Показать добычу">'+sourceIcon(code)+'<span>'+esc(p.title)+extra+'</span><span>'+n+'/'+r.length+'</span></button>';
  }).join('');
}
function totals(){
  const total=sets[mode].length,n=groupCount(sets[mode]),pct=n/total*100;
  $('denominator').textContent='/ '+total;
  $('count').textContent=n;$('pc').textContent=Math.round(pct)+'%';
  $('meter').style.width=$('smallMeter').style.width=pct+'%';
  $('smallProgress').textContent='Собрано '+n+' из '+total;
  $('reset').disabled=!n;$('farmList').innerHTML=routes();
}
function render(){
  rankNeeds();
  hideStatCard();
  const term=norm($('query').value).split(/\s+/).filter(Boolean);
  const byPlace=$('sort').value==='place',need=$('needed').checked;
  const match=sets[mode].filter(r=>(!selected||selected===r.src)&&(!need||!acquired.has(r.uid))&&term.every(t=>r.index.includes(t)));
  const byPriority=$('sort').value==='priority';
  const cats=byPriority?[['В первую очередь',0],['Затем',1],['Остальные слоты',2],['Уже собрано',3]]:byPlace?bySource().map(k=>[places[k].title,k]):groups.map((g,n)=>[g[0],n]);
  const category=r=>byPriority?rankGroup(r):byPlace?r.src:r.gid;
  if(byPriority)match.sort((a,b)=>targetOrder.indexOf(a)-targetOrder.indexOf(b));
  let body='';
  for(const [label,k] of cats){
    const visible=match.filter(r=>category(r)===k);
    if(!visible.length)continue;
    const all=sets[mode].filter(r=>category(r)===k&&(!selected||selected===r.src)&&term.every(t=>r.index.includes(t)));
    body+='<section class="gear"><div class="groupHeader"><h2>'+esc(label)+'</h2><span>'+groupCount(all)+' / '+all.length+'</span></div>'+visible.map(line).join('')+'</section>';
  }
  $('notice').innerHTML=(selected?'<button class="filterChip" data-clear-zone>'+esc(places[selected].title)+svg('close')+'</button>':'')+((selected||term.length||need)?'<span>Показано '+match.length+' из '+sets[mode].length+'</span>':'');
  if(!match.length){
    const done=need&&groupCount(sets[mode])===sets[mode].length;
    body='<div class="empty"><h2>'+(done?'Все вещи собраны':(need&&!term.length?'Все вещи по этому фильтру собраны':'Ничего не найдено'))+'</h2><button id="clear" type="button">Показать весь комплект</button></div>';
  }
  $('inventoryRows').innerHTML=body;
  $('status').textContent='Показано '+match.length+' из '+sets[mode].length+'. Отмечено '+groupCount(sets[mode])+'.';
  totals();
  document.querySelectorAll('[data-set]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===mode)));
  $('first').innerHTML=slug!==fslug?farmHint():[
    '<p><strong>Зул\'джан и Малакрасс</strong> на Спиральном алтаре дают 5 вещей, включая топор Мейз-роа и «Гильотинную атаку Зул\'джина». Вместе они дают удар по второй цели.</p><p>Затем идите к Ула\'тек за сердцем и к Кит\'иксу за вторым двуручником.</p>',
    '<p><strong>Алтарь Клыков</strong> — 4 вещи, включая глефу и аксессуар. Ещё 3 можно получить в Закоулке душегубов.</p><p>Босс указан по атласу. В М+ добыча выдаётся из сундука после прохождения.</p>',
    '<p><strong>Мор\'захи и его группа</strong> дают жетон на плечи за бой «Потерявшиеся исследователи». Кольцо можно получить с Вашника Тлетворного.</p><p>Зул\'джан и Малакрасс на Спиральном алтаре дают топор и аксессуар, которые вместе усиливают «Гильотину».</p>'
  ][mode];
  drawPlanner();
}
function resetFilter(){
  selected='';$('query').value='';$('needed').checked=false;
}
function setMode(m){
  if(mode===m){resetFilter();render();rememberView(false);return}
  mode=m;contextMode=m===1?1:0;resetFilter();hideUndo();render();
  rememberView(false);
}
function choosePlace(z){
  const next=selected===z?'':z;
  selected=next;$('query').value='';area='list';render();rememberView(false);
  if($('modal').open)$('modal').close();
  if($('inventory').getBoundingClientRect().top<0) $('inventory').scrollIntoView({block:'start'});
}
function hideUndo(){clearTimeout(timer);$('undo').hidden=true;undo=null}
function offerUndo(message,callback){
  hideUndo();undo=callback;$('undo').firstElementChild.textContent=message;
  $('undo').hidden=false;timer=setTimeout(hideUndo,5200);
}
$('undoBtn').onclick=()=>{if(undo){undo();hideUndo();save();render()}};
$('inventoryRows').addEventListener('change',ev=>{
  const id=ev.target.dataset.uid;if(!id)return;
  const checked=ev.target.checked;
  if(checked)celebrate(id);
  if(checked)acquired.add(id);else acquired.delete(id);
  hideUndo();save();
  if(checked&&$('needed').checked)offerUndo('Предмет получен',()=>acquired.delete(id));
  render();
  const next=document.querySelector('[data-uid="'+id+'"]');
  if(next)next.focus({preventScroll:true});
});
$('query').addEventListener('input',render);
$('sort').addEventListener('change',render);
$('needed').addEventListener('change',render);
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-set'))setMode(Number(b.dataset.set));
  if(b.dataset.zone)choosePlace(b.dataset.zone);
  if(b.hasAttribute('data-clear-zone')){selected='';render();rememberView(false)}
  if(b.id==='clear'){resetFilter();render();rememberView(false)}
  if(b.dataset.style){wearArmour(Number(b.dataset.style));selectArt(skinIndex)}
});
window.addEventListener('storage',e=>{if(e.key===storage&&!snapshot){acquired=read();render()}else if(e.key?.startsWith('midnight.s2.week.')&&['week','vault'].includes(area))drawPlanner()});
window.addEventListener('hashchange',routeFromAddress);
window.addEventListener('popstate',routeFromAddress);
function show(title,html,cls=''){
  hideStatCard();
  $('modalBody').onclick=null;
  $('modal').className=cls;$('modalTitle').textContent=title;$('modalBody').innerHTML=html;
  $('modal').showModal();$('modal').scrollTop=0;
}
$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{
  if(e.target!==$('modal'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('modal').close();
};
$('reset').onclick=()=>{
  show('Сбросить отметки?','<div class="rich"><p>'+(snapshot?'Сброс затронет только открытый снимок. Ваши личные отметки сохранятся.':'Будут сняты отметки со всех вещей этого списка. Общие вещи также будут сняты в других сборках этого спека. Остальные спеки сохранят прогресс.')+'</p></div><div class="guideactions"><button id="noReset" class="basic">Отмена</button><button id="yesReset" class="solid">Сбросить</button></div>');
  $('noReset').onclick=()=>$('modal').close();
  $('yesReset').onclick=()=>{
    const old=sets[mode].filter(r=>acquired.has(r.uid)).map(r=>r.uid);
    old.forEach(k=>acquired.delete(k));$('modal').close();save();render();
    offerUndo('Отметки сняты',()=>old.forEach(k=>acquired.add(k)));
  };
};
$('mobileFarm').onclick=()=>show('Где фармить',routes());
function guide(){
  if(slug!==fslug){specGuide();return}
  const tokens=tokenRows();
  show('Комплект и крафт','<div class="rich">'+
    '<h3>Владычество нефритового полководца</h3><p>Соберите любые 4 из 5 частей. Две усиливают «Яростный выпад» и продлевают «Безрассудство». Четыре усиливают «Кровожадность» и повышают шанс критического удара во время «Безрассудства».</p>'+
    '<h3>Как превратить обычную броню в сет</h3><p>Отнесите вещь из строки «В катализатор» в Луносвет, к точке <code>40.6, 64.6</code>. При превращении сохраняются вторичные характеристики и особые эффекты. В описании готовой вещи на Wowhead могут быть указаны базовые характеристики.</p>'+
    '<p>Если нужной части пока нет, в катализатор подойдут и ноги, например '+mini(273776)+' из Алтаря Клыков.</p>'+
    '<h3>Жетоны из Отравленной бездны</h3>'+tokens+
    '<p>'+mini(270909)+' выпадает с Ула\'тек. Обменяйте её у Кираны рядом с катализатором на любую часть комплекта.</p>'+
    '<h3>Что заказать у кузнеца</h3><p>Если уже есть два хороших двуручника, закажите '+mini(237834)+' и '+mini(237828)+'. Для обеих вещей подойдут скорость и искусность. В каждый заказ добавьте реагент '+mini(240167)+'.</p>'+
    '<p>Если нужен двуручник, подойдёт '+mini(237846)+' с реагентом '+mini(273060)+'. Пока носите этот меч, оставьте подкладку только на наручах. Одновременно можно надеть две вещи с украшениями.</p>'+
    '<h3>Добыча в ключах</h3><p>В М+ босс указан для поиска по атласу. Добыча выдаётся в конце подземелья. С +10 в Великом хранилище и за бонусный бросок можно получить вещи «Легенда» 1/6. Обычный сундук за +10 даёт «Героя» 3/6.</p>'+
    '<h3>Если нужные аксессуары не выпали</h3><p>В рейде присмотритесь к заменам.</p>'+[['sent',270165],['lost',270164],['ula',270168]].map(([k,i])=>'<p>'+tag(places[k].url,esc(places[k].title))+' — '+mini(i)+'</p>').join('')+
    '<h3>Как составлен список</h3><p>Общий BiS сверён по '+ref('wh')+' и '+ref('iv')+'. Для М+ использован набор Icy Veins с большим шлемом искушения из Закоулка душегубов. Рейдовые замены плеч и кольца взяты из '+ref('me')+'. У конкретного воина лучшая вещь зависит от уровня и других предметов. Проверьте замену в '+ref('sim')+'.</p>'+
    '<p>Отмечайте готовые вещи галочкой. Одинаковые предметы отмечаются во всех трёх сборках фури-воина. Части с разными исходниками учитываются отдельно, поскольку у них отличаются характеристики.</p></div>');
}
$('openGuide').onclick=$('more').onclick=guide;
function selectArt(n){
  const v=hero.art[n];
  $('armour').src=asset('img/'+v.file);$('armour').alt=hero.setName+' · '+v.label;
  document.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===String(n))));
}
$('appearance').onclick=()=>{
  show(hero.setName,'<img id="armour" alt="Доспехи"><div class="picker">'+hero.art.map((v,n)=>'<button data-style="'+n+'">'+esc(v.label)+'</button>').join('')+'</div><p>'+esc(hero.ru)+' · 2-й сезон. Выбранный облик сохранится для этого спека. '+ref('looks','Источник изображений')+'.</p>','gallery');
  selectArt(skinIndex);
};
$('openSpecs').onclick=openSpecs;
$('modal').addEventListener('close',()=>{if(!$('modal').open&&location.hash==='#specs')rememberView(false)});
// The planner starts when all view modules have loaded.
