'use strict';
function shareBuild(){
  // Share only the public page, the spec slug and the selected mode.
  const link=location.protocol==='file:'
    ? new URL('https://dedmazay321.github.io/midnight-bis-s2/')
    : new URL('./',window.location.href);
  link.searchParams.set('spec',slug);
  link.hash=keys[mode];
  const title=hero.ru+' · '+sp.ru;
  show('Поделиться сборкой','<div class="shareContent"><div class="summary"><img src="'+asset('img/'+sp.icon)+'" alt=""><div><strong>'+esc(title)+'</strong><small>'+esc(groupText[mode])+' · 2-й сезон</small></div></div>'+
    '<p>По ссылке откроется выбранная сборка. У каждого игрока свои отметки в браузере.</p>'+
    '<div class="copyBlock"><input id="publicLink" readonly aria-label="Ссылка на сборку"><button class="solid" id="copyLink">Копировать</button></div>'+
    '<p role="status" id="afterCopy" class="afterCopy"></p></div>','shareDialog');
  const box=$('publicLink'),button=$('copyLink'),label=$('afterCopy');
  box.value=link.href;
  box.onclick=()=>box.select();
  button.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(box.value);
      label.textContent='Ссылка скопирована.';
      button.textContent='Скопировано';
    }catch{
      box.focus();box.select();
      label.textContent='Ссылка выделена. Выберите «Копировать» в меню браузера.';
    }
  };
}
document.querySelectorAll('.shareBuild').forEach(button=>button.onclick=shareBuild);
