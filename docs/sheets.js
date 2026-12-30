'use strict';
// In a downloaded ZIP each file may have a separate opaque origin. Use
// the inline icons only for local image export, never for normal web visits.
let offlineArtwork;
function printIcons(){
  if(location.protocol!=='file:')return Promise.resolve({});
  if(!offlineArtwork)offlineArtwork=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='download-icons.js';
    script.onload=()=>resolve(window.bisPrintIcons);
    script.onerror=()=>{offlineArtwork=null;reject(new Error('Missing local illustrations'))};
    document.head.appendChild(script);
  });
  return offlineArtwork;
}
function fileList(){
  const files=[{type:'PDF',file:'pdf/'+slug+'.pdf',text:'Все три сборки',info:'3 страницы с активными ссылками'}];
  if(slug===fslug)files.push({type:'PDF',file:'Fury-Midnight-S2.pdf',text:'Подробный гайд для фури',info:'комплект, крафт и замены для аксессуаров'});
  const info=['рейды, ключи и заказы мастерам','без рейдов','без ключей'];
  for(let m=0;m<3;m++)files.push({type:'PNG',mode:m,file:slug===fslug&&m!==2?['Fury-BiS.png','Fury-Mythic-Plus.png'][m]:null,text:groupText[m],info:info[m]});
  return files;
}
function downloadName(m){return 'Midnight-S2-'+slug+'-'+keys[m]+'.png'}
function saveGraphic(canvas,filename){
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
    if(!blob){reject(new Error('PNG'));return}
    const href=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=href;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(href),30000);resolve()
  },'image/png'));
}
async function sheet(m,button){
  const filename=downloadName(m),rows=sets[m],cl=hero,specialty=sp;
  const status=$('fileStatus');
  status.textContent='Готовим изображение…';button.disabled=true;
  const images={};
  try{
    const imgKeys=[...new Set(['img/'+specialty.icon,...rows.flatMap(r=>[items[r.id].img,...(r.drop?[items[r.drop].img]:[])])])];
    const embedded=await printIcons();
    await Promise.all(imgKeys.map(async p=>{const im=new Image();im.src=embedded[p]||asset(p);await im.decode();images[p]=im}));
    const w=1480,rh=118,head=206,gh=59,h=head+4*gh+rows.length*rh+127,canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d',{alpha:false});
    const box=(x,y,b,d,bg)=>{c.fillStyle=bg;c.fillRect(x,y,b,d)};
    function line(t,x,y,size,color,weight=400,max=2000,family='Segoe UI, Arial, sans-serif'){
      let f=size;
      do{c.font=weight+' '+f+'px '+family;f--}while(c.measureText(t).width>max&&f>16);
      c.fillStyle=color;c.fillText(t,x,y,max)
    }
    function icon(p,x,y,d){
      c.save();c.beginPath();c.roundRect(x-2,y-2,d+4,d+4,10);c.fillStyle='#9860bd';c.fill();
      c.beginPath();c.roundRect(x,y,d,d,9);c.clip();c.drawImage(images[p],x,y,d,d);c.restore();
    }
    box(0,0,w,h,'#101115');const g=c.createLinearGradient(0,0,w,0);
    g.addColorStop(0,'#2c2020');g.addColorStop(1,'#15141c');box(0,0,w,head-16,g);
    box(0,0,w,6,'#fa8354');icon('img/'+specialty.icon,48,54,78);
    line('WORLD OF WARCRAFT   /   MIDNIGHT   /   2-Й СЕЗОН   /   12.1.7',155,59,23,'#ffb48c',700);
    line(cl.ru+' · '+specialty.ru,153,124,57,'#fff2e4',700,920,'Georgia, serif');
    line(groupText[m],1100,81,39,'#ffd3ae',700,340);
    line('PvE   ·   '+rows.length+' слотов',1100,124,27,'#c7c7d4',500);
    let y=head;
    const colors={craft:'#f0c77e',dungeon:'#82e8ce',raid:'#ffad85',delve:'#a9c5fa'};
    for(let k=0;k<4;k++){
      const filtered=rows.filter(r=>r.gid===k);
      box(36,y,w-72,gh,'#292a33');box(36,y,6,gh,'#ff935e');
      line(groups[k][0].toUpperCase(),60,y+39,24,'#fbebdd',700);
      if(k===1)line('Бонус за 4 части',990,y+39,23,'#d7b4ee',600);
      else if(k===0)line('ГДЕ ДОБЫТЬ',990,y+39,23,'#fbebdd',650);
      y+=gh;
      for(const r of filtered){
        const p=places[r.src],a=items[r.id];
        const src=p.type==='craft'?orderLabel(r):p.type==='raid'?p.sub+' · '+p.no:p.type==='dungeon'?'М+ · '+r.boss:p.sub;
        box(36,y,w-72,rh-1,'#191a21');box(36,y+rh-2,w-72,2,'#30323b');
        icon(a.img,62,y+24,69);line(r.slot,158,y+30,22,'#acafbf',500);
        line(a.ru,157,y+65,31,'#fffaf5',650,795);
        let x=158;
        if(r.drop){icon(items[r.drop].img,158,y+79,24);x+=35}
        line(r.drop?via[r.via]+' · '+items[r.drop].ru:r.note,x,y+100,23,r.drop?(r.via==='craft'?'#f0c77e':'#d7b4ee'):'#bec1ce',400,950-x);
        line(p.title,990,y+(p.encounter?35:52),28,colors[p.type],650,431);
        if(p.encounter)line(p.encounter,990,y+67,23,'#e3d7cb',500,431);
        line(src,990,y+(p.encounter?98:87),23,'#c6c8d3',400,431);
        y+=rh
      }
    }
    line(m===1?'М+  ·  Босс указан по атласу. Добыча выдаётся из сундука после прохождения.':'Катализатор  ·  Луносвет 40.6, 64.6. Характеристики и эффекты исходной вещи сохраняются.',45,y+47,25,'#f1ded1',600,1390);
    line('Icy Veins   /   Method   /   Wowhead      ·      Изображения © Blizzard Entertainment',45,y+92,23,'#aaaeba',400);
    await saveGraphic(canvas,filename);status.textContent='Изображение готово.'
  }catch{status.textContent='Не удалось подготовить PNG. Попробуйте ещё раз или скачайте PDF.'}
  finally{button.disabled=false}
}
$('openDownloads').onclick=()=>{
  const files=fileList();
  show('Скачать памятки','<p class="down-note">'+esc(hero.ru+' · '+sp.ru)+' · 2-й сезон</p><div class="downloads">'+files.map(f=>{
    const inner=svg('download')+'<span>'+f.text+'<small>'+f.type+' · '+f.info+'</small></span>';
    return f.file?'<a href="'+esc(asset(f.file))+'" download="'+f.file.split('/').pop()+'">'+inner+'</a>':'<button data-sheet="'+f.mode+'">'+inner+'</button>';
  }).join('')+'</div><div id="fileStatus" role="status"></div>');
  document.querySelectorAll('[data-sheet]').forEach(b=>b.onclick=()=>sheet(Number(b.dataset.sheet),b));
};

