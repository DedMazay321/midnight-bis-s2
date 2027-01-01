'use strict';
const craftRanks={base:'Без гербов · до 305',hero:'Герой · до 318',myth:'Легенда · до 331'};
const reagentNames={...fieldData.materials,hero:'Гербы героя',myth:'Гербы легенды'};
const reagentName=k=>reagentNames[k]||items[k]?.ru||String(k);
function reagentLink(k){
  if(k==='spark')return tag('https://www.wowhead.com/ru/item=274476',reagentName(k));
  return /^\d+$/.test(k)?tag('https://www.wowhead.com/ru/item='+k,esc(reagentName(k))):esc(reagentName(k));
}
const craftListKey=()=>'orders.'+mode;
const craftSettings=()=>personalRead(craftListKey());
const orderExtra=r=>r.via==='craft'&&r.drop;
const orderPriority=r=>r.key==='main'||r.key==='off'?0:orderExtra(r)||r.id===251513?1:2;
function craftOrder(){
  const cfg=craftSettings();
  const plans=sets[mode].filter(r=>!!fieldData.recipes[r.id]).sort((a,b)=>orderPriority(a)-orderPriority(b));
  const rows=plans.map(r=>({...r,code:r.key}));
  for(const [id,q] of Object.entries(cfg.more||{})){
    if(fieldData.recipes[id]&&q>0)rows.push({id:+id,code:'extra'+id,slot:'Свой заказ',src:fieldData.recipes[id].prof,extra:true,qty:q});
  }
  return rows.map(r=>{
    const rank=cfg[r.code]?.rank,done=!r.extra&&worn(r);
    const select=Object.hasOwn(craftRanks,rank)?rank:'base';
    const list=[...fieldData.recipes[r.id].mats];
    if(orderExtra(r))list.push([r.drop,1]);
    if(select!=='base')list.push([select,80]);
    return {...r,rank:select,done,enabled:!done&&cfg[r.code]?.use!==false,mats:list};
  });
}
function totalsForCraft(rows){
  const amounts=new Map();
  for(const r of rows.filter(x=>x.enabled))for(const [id,n] of r.mats){
    const key=String(id);amounts.set(key,(amounts.get(key)||0)+n*(r.qty||1));
  }
  return [...amounts].sort(([a],[b])=>Number(isNaN(+a)===false)-Number(isNaN(+b)===false)||reagentName(a).localeCompare(reagentName(b),'ru'));
}
const craftStock=()=>personalRead('stock',{},true);
const numberField=(value,attr,label,max=99999)=>`<input type="number" min="0" max="${max}" inputmode="numeric" ${attr} aria-label="${esc(label)}" value="${esc(value||'')}" placeholder="0">`;
function materialsPane(rows){
  const totals=totalsForCraft(rows),stock=craftStock();
  if(!totals.length)return '<section class="pane"><h3>Материалы</h3><p class="subtext">Включите заказ в расчёт или добавьте свой рецепт. Отмеченные готовые вещи исключаются автоматически.</p></section>';
  return `<section class="pane supplyPane"><div class="between"><h3>Материалы</h3><button class="linkButton" id="copyMats">${svg('copy')}Копировать</button></div>
    <p class="subtext">Укажите запасы на персонаже. Общие реагенты всех активных заказов суммируются.</p>
    <div class="matRow matLabels"><b>Реагент</b><span>Нужно</span><span>Есть</span><span>Ещё</span></div>
    ${totals.map(([key,n])=>`<div class="matRow">
      <div>${reagentLink(key)}</div><span>${n}</span>
      ${numberField(stock[key],'data-stock="'+key+'"','Есть · '+reagentName(key))}
      <b id="need-${key}" class="${stock[key]>=n?'enough':''}">${Math.max(n-(stock[key]||0),0)}</b></div>`).join('')}
    <small id="inventoryHint" role="status">${snapshot?'Чтобы изменить запасы, вернитесь к своему списку.':'Гербы учтены по выбранному рангу. Цена работы мастера в расчёт не входит.'}</small></section>`;
}
function recipeCard(r,first){
  const v=fieldData.recipes[r.id],title=places[r.src].title;
  return `<article class="orderCard ${r.done?'completeOrder':''}">
    <div class="orderHead">${rowPic(r)}<div>
      <small>${r.done?'Готово':r===first&&!r.extra?'Первый заказ':esc(r.slot)} · ${esc(title)}</small>${item(r.id)}
    </div>${r.extra?'<button class="close" aria-label="Убрать свой заказ" data-remove-recipe="'+r.id+'">'+svg('close')+'</button>':rowCheck(r,'Готово',false,true)}</div>
    ${r.order?'<p>'+esc(r.id===251513?'Встроенное украшение':r.order)+'</p>':''}
    ${orderExtra(r)?'<p>Украшение · '+mini(r.drop)+'</p>':''}
    <div class="orderControls">
      <label class="formSelect"><span>Уровень крафта</span><select data-rank="${r.code}">${Object.entries(craftRanks).map(([v,n])=>op(v,n,r.rank)).join('')}</select></label>
      ${r.extra?'<label>Шт. '+numberField(r.qty,'data-quantity="'+r.id+'"','Количество предметов',50)+'</label>':''}
      ${r.done?'':`<label class="missing"><input type="checkbox" data-use-order="${r.code}" ${r.enabled?'checked':''}><span>В расчёт</span></label>`}
    </div>
    <details class="recipeInfo"><summary>Состав одного заказа</summary>
      ${r.mats.map(([k,n])=>'<div class="between">'+reagentLink(String(k))+'<b>× '+n+'</b></div>').join('')}
      ${tag('https://www.wowhead.com/ru/spell='+v.spell,'Рецепт на Wowhead ↗','linkButton')}</details>
  </article>`;
}
function craftView(){
  const rows=craftOrder(),plans=rows.filter(r=>!r.extra),first=plans.find(r=>r.enabled);
  const docs=Object.entries(fieldData.recipes).sort(([a],[b])=>items[a].ru.localeCompare(items[b].ru,'ru'));
  const suffix=first?'<p class="craftFirst">Сначала закажите '+item(first.id)+'. '+(orderPriority(first)===0?'Это оружие или предмет для левой руки.':orderPriority(first)===1?'Этот предмет даёт эффект украшения.':'Это следующий незакрытый слот в списке.')+'</p>':
    '<p class="subtext">'+(!plans.length?'В этой сборке нет обязательных заказов. Можно посчитать материалы для отдельного рецепта.':plans.every(x=>x.done)?'Все заказы сборки готовы.':'В расчёте нет заказов из этой сборки.')+'</p>';
  return pageIntro('Планировщик крафта',specLabel(slug)+' · '+groupText[mode]+' · '+plans.filter(r=>r.done).length+' из '+plans.length+' готово',fieldButton('stats','Характеристики'))+
    splitCol(`<section class="pane workshop"><h3>${svg('craft')}Заказы мастерам</h3>${suffix}${rows.map(r=>recipeCard(r,first)).join('')}
       <div class="addRecipe"><label class="formSelect"><span>Свой заказ · 18 рецептов</span><select id="extraRecipe">${docs.map(([id,rec])=>op(id,places[rec.prof].title+' · '+items[id].ru,'')).join('')}</select></label>
       <button class="basic" id="addRecipe">${svg('plus')}Добавить</button></div>
       <small>В свой заказ входит базовый рецепт. Для сборки автоматически добавляется рекомендованное украшение.</small></section>`,
      materialsPane(rows)+`<section class="pane ratingGuide"><h3>Улучшения</h3><p>Две искры приливов дают уровень 292–305. При максимальном качестве 80 гербов героя дают до 318, а 80 гербов легенды — до 331.</p>
      <p>Уровень зависит от качества работы. Перековка уже созданного предмета требует другого набора материалов. Здесь рассчитывается новый заказ.</p>
      <p>Одновременно можно надеть две вещи с украшениями, включая встроенные. Необязательные реагенты на характеристики и услуги мастера уточняйте при заказе.</p>
      ${tag('https://www.icy-veins.com/wow/spark-crafting-guide/','Уровни и гербы · Icy Veins ↗','linkButton')}</section>`);
}
function bindCraft(){
  const cfg=craftSettings(),stock=craftStock(),orders=craftOrder(),totals=totalsForCraft(orders);
  const scope=document.querySelector('.workshop');
  const saveOrders=(sel)=>{
    personalWrite(craftListKey(),cfg);keepFocus(drawPlanner,sel);
  };
  scope.onchange=e=>{
    const el=e.target,d=el.dataset,code=d.rank||d.useOrder;
    if(code&&orders.some(v=>v.code===code)){
      const opt=cfg[code]??={};
      if(d.rank)opt.rank=el.value;else opt.use=el.checked;
      saveOrders(d.rank?'[data-rank="'+code+'"]':'[data-use-order="'+code+'"]');
    }
    if(d.quantity){
      cfg.more[d.quantity]=Math.min(50,Math.max(1,Math.floor(+el.value||1)));
      saveOrders('[data-quantity="'+d.quantity+'"]');
    }
  };
  scope.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    cfg.more??={};
    if(b.id==='addRecipe'){
      const id=$('extraRecipe').value;
      cfg.more[id]=Math.min(50,(cfg.more[id]||0)+1);
      cfg['extra'+id]={...cfg['extra'+id],use:true};
      saveOrders('#addRecipe');$('extraRecipe').value=id;
    }else if(b.dataset.removeRecipe){delete cfg.more[b.dataset.removeRecipe];saveOrders('#addRecipe')}
  };
  const supply=document.querySelector('.supplyPane');if(!supply)return;
  supply.oninput=e=>{
    const id=e.target.dataset.stock;if(!id)return;
    if(!e.target.validity.valid){$('inventoryHint').textContent='Допустимы целые числа от 0 до 99 999.';return}
    if(snapshot)return;
    stock[id]=+e.target.value;
    const goal=totals.find(([k])=>k===id)[1],b=$('need-'+id);
    b.textContent=Math.max(goal-stock[id],0);b.classList.toggle('enough',stock[id]>=goal);
    personalWrite('stock',stock,true);$('inventoryHint').textContent='Запасы сохранены на этом устройстве.';
  };
  $('copyMats').onclick=()=>{
    const missing=totals.filter(([k,n])=>n>(stock[k]||0)).map(([k,n])=>reagentName(k)+' × '+(n-(stock[k]||0)));
    clipCommand(['Крафт · '+specLabel(slug),...orders.filter(r=>r.enabled).map(r=>nameFor(r)+' × '+(r.qty||1)+' · '+craftRanks[r.rank]),'Осталось получить',...missing.length?missing:['Всё собрано']].join('\n'),'Список материалов');
  };
  if(snapshot)supply.querySelectorAll('input').forEach(x=>x.disabled=true);
}
