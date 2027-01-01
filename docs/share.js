'use strict';
// A link is a snapshot, never a remote write. Use stable IDs (including catalyst
// bases and the second copy of a weapon), not offsets into the current table.
function packProgress(target,m,set){
  const ids=library.sets[target][m].filter(r=>set.has(r.uid)).map(r=>r.uid);
  return '1.'+ids.map(uid=>uid.split('-').map(x=>Number(x).toString(36)).join('_')).join('.');
}
function unpackProgress(s,raw){
  if(typeof raw!=='string'||raw.length>640||!/^1\.(?:[0-9a-z_]+(?:\.[0-9a-z_]+)*)?$/.test(raw))return null;
  const allowed=new Set(library.sets[s].flat().map(r=>r.uid));
  if(raw==='1.')return new Set();
  const ids=raw.slice(2).split('.').map(k=>k.split('_').map(v=>parseInt(v,36)).join('-'));
  if(ids.length>48||ids.some(i=>!allowed.has(i)))return null;
  return new Set(ids);
}
function planAddress(target,m,opts={}){
  const base=location.protocol==='file:'&&opts.public?'https://dedmazay321.github.io/midnight-bis-s2/':location.href;
  const u=new URL(base);u.search='';u.hash='';
  const q=new URLSearchParams(),screen=opts.screen||'list';
  if(screen==='home'){u.hash='home';return u.href}
  if(u.protocol!=='file:')u.searchParams.set('spec',target);
  if(screen!=='list')q.set('view',screen);
  if(opts.compact&&screen==='list')q.set('compact','1');
  if(screen==='character'&&activeSlot!=='main'&&rowFor(activeSlot))q.set('slot',activeSlot);
  if(screen==='duo'&&opts.withMate){
    const partner=opts.partner||mate;
    q.set('with',partner);
    if(duoFilter==='all')q.set('show','all');
    if(!duoNeeded)q.set('everything','1');
    if(duoZone)q.set('zone',duoZone);
    if(opts.includeMate)q.set('b',packProgress(partner,m,hisGear));
  }
  if(opts.filters&&screen==='list'){
    if(selected)q.set('zone',selected);
    if($('needed').checked)q.set('need','1');
    if($('sort').value!=='slot')q.set('sort',$('sort').value);
  }
  if((screen==='talents'||screen==='trinkets')&&contextMode!==Number(m===1))q.set('context',contextMode?'key':'raid');
  if(screen==='trinkets'){
    if(trinketSource!=='all')q.set('from',trinketSource);
    if(trinketSystem==='guide')q.set('basis','guide');
    if(trinketHero)q.set('tree','1');
  }
  writeFieldRoute(q,screen);
  if(opts.progress)q.set('p',packProgress(target,m,acquired));
  u.hash=(u.protocol==='file:'?target+'/':'')+keys[m]+(q.toString()?'?'+q.toString():'');
  return u.href;
}
function ownAddress(){
  return planAddress(slug,mode,{screen:area,compact:smallMode,withMate:true,filters:true,progress:snapshot,includeMate:mateSnapshot});
}
async function copyTextField(box,button,message){
  const old=button.innerHTML;
  try{
    await navigator.clipboard.writeText(box.value);
    button.textContent='Скопировано';message.textContent='Скопировано в буфер обмена.';
  }catch{
    box.focus({preventScroll:true});box.select();box.setSelectionRange(0,box.value.length);
    let ok=false;
    try{ok=document.execCommand('copy')}catch{}
    message.textContent=ok?'Скопировано в буфер обмена.':'Текст выделен. Выберите «Копировать» в меню браузера.';
    if(ok)button.textContent='Скопировано';
  }
  setTimeout(()=>{if(button.isConnected)button.innerHTML=old},2600);
}
function shareBuild(){
  const both=area==='duo',filtered=area==='list'&&(selected||$('needed').checked||$('sort').value!=='slot');
  const label=hero.ru+' · '+sp.ru;
  show('Поделиться сборкой',`<div class="shareContent">
    <div class="summary"><img src="${asset('img/'+sp.icon)}" alt=""><div><strong>${esc(label)}</strong><small>${esc(screens[area])} · ${esc(groupText[mode])}</small></div></div>
    <div class="shareChoices">
      <label><input id="includeProgress" type="checkbox"> Включить отметки вещей (${progressText()})</label>
      ${both?'<label><input id="includeMate" type="checkbox"> Включить отметки друга ('+library.sets[mate][mode].filter(x=>hisGear.has(x.uid)).length+' / '+library.sets[mate][mode].length+')</label>':''}
      ${filtered?'<label><input id="includeFilter" type="checkbox" checked> Сохранить место, фильтр «Только нужное» и порядок</label>':''}
    </div>
    <p id="privacy"></p>
    <div class="copyBlock"><input id="publicLink" readonly aria-label="Ссылка на сборку"><button class="solid" id="copyLink">Копировать</button></div>
    <p role="status" id="afterCopy" class="afterCopy"></p>
  </div>`,'shareDialog');
  const box=$('publicLink'),button=$('copyLink'),labelEl=$('afterCopy');
  function refresh(){
    const prog=$('includeProgress').checked,second=!!$('includeMate')?.checked;
    box.value=planAddress(slug,mode,{public:true,screen:area,compact:smallMode,withMate:both,progress:prog,includeMate:second,filters:!!$('includeFilter')?.checked});
    $('privacy').textContent=prog||second?'Любой, у кого есть ссылка, увидит выбранные отметки этой сборки. Это снимок на момент отправки. Отметки боссов останутся у вас.':'По ссылке откроется выбранная сборка. У каждого игрока свои отметки в браузере.';
    labelEl.textContent='';button.textContent='Копировать';
  }
  document.querySelectorAll('.shareChoices input').forEach(el=>el.onchange=refresh);
  refresh();
  box.onclick=()=>box.select();
  button.onclick=()=>copyTextField(box,button,labelEl);
}
function previewMessage(){
  return `<div><b>${svg('share')} Сборка по ссылке · ${progressText()}</b>
  <span>Изменения видны только в этом просмотре. Ваш список сохранён отдельно.</span></div>
  <div class="rowActions"><button class="basic" id="duoFromLink">Сравнить с моей</button>
  <button class="basic" id="addSnapshot">Добавить к моим</button><button class="bare" id="closeSnapshot">Мой список</button></div>`;
}
function shareButtons(b){
  if(!snapshot)return;
  if(b.id==='duoFromLink'){
    const fromSlug=slug,fromMarks=new Set(acquired);
    const saved=readPref('lastSpec','');
    const mine=isSpec(saved)?saved:defaultMate(slug);
    activate(mine,mode);area='duo';smallMode=false;
    mate=fromSlug;hisGear=fromMarks;mateSnapshot=true;duoFilter='shared';duoZone='';duoNeeded=true;
    render();rememberView(false);return;
  }
  if(b.id==='closeSnapshot'){
    acquired=read();snapshot=false;hideUndo();render();rememberView(false);return;
  }
  if(b.id==='addSnapshot'){
    const own=read(),more=[...acquired].filter(k=>!own.has(k));
    show('Добавить отметки к моим?',`<div class="rich"><p>Будет добавлено отметок для «${esc(sp.ru)}» — ${more.length}. Уже собранные вещи и недельный прогресс сохранятся.</p></div><div class="guideactions"><button id="leavePreview" class="basic">Отмена</button><button id="mergeProgress" class="solid">Добавить</button></div>`);
    $('leavePreview').onclick=()=>$('modal').close();
    $('mergeProgress').onclick=()=>{
      const saved=read(),merged=[...acquired].filter(k=>!saved.has(k));
      snapshot=false;acquired=new Set([...saved,...merged]);hideUndo();
      $('modal').close();save();render();rememberView(false);
      if(merged.length)offerUndo('Отметки добавлены',()=>merged.forEach(k=>acquired.delete(k)));
    };
  }
}
routeFromAddress();
