'use strict';
// A theme follows the specialization, including when a link opens an inner page.
// Each entry sets its luminous edge, enamel, matching armour, landscape hue shift,
// and the outlines / filled facets of its insignia in a 48 × 48 square.
const themes = {
  'arms-warrior': ['#ffda8b','#b67d32',1,27,
    'M20 30V12l4-9 4 9v18M10 26l5 5h18l5-5M24 32v9m-3 1 3 3 3-3-3-2zM12 14l3 4v5l-3-4m24-5-3 4v5l3-4',
    'M24 10v17l3-4V13Z'],
  'fury-warrior': ['#ffac69','#ee431f',0,-4,
    'M9 42 39 9M39 42 9 9M6 38l7 6M42 38l-7 6',
    'M4 5 13 3 11 8 19 13 19 19 13 16 7 26Q1 20 2 11L7 12ZM44 5 35 3 37 8 29 13 29 19 35 16 41 26Q47 20 46 11L41 12ZM24 3 28 8 24 15 20 8Z'],
  'protection-warrior': ['#9ddaff','#3975be',2,-161,
    'M24 3Q30 9 41 9v12q-1 14-17 24Q8 35 7 21V9Q18 9 24 3ZM14 17l10-5 10 5v7l-10-5-10 5z',
    'M16 27 24 23 32 27 24 36Z'],
  'arcane-mage': ['#e1acff','#a053ef',0,9,
    'M24 3 42 24 24 45 6 24ZM15 8Q0 12 11 29M33 40q15-4 4-21M3 24h9m24 0h9M24 4v7m0 26v7',
    'M24 12 28 21 34 24 28 27 24 36 20 27 14 24 20 21Z'],
  'fire-mage': ['#ffb35f','#ec4e13',3,126,
    'M22 44C8 42 4 27 13 16Q12 25 19 25C13 15 27 11 21 3Q37 10 33 23L38 17C46 33 36 44 26 44',
    'M24 42C16 39 16 32 21 29L22 34Q28 29 26 22C36 32 32 40 24 42Z'],
  'frost-mage': ['#95ebff','#36aeed',1,-59,
    'M24 3v42M6 14l36 20M6 34l36-20M18 7l6 6 6-6M18 41l6-6 6 6M7 21l8-2-2-8M41 27l-8 2 2 8M7 27l8 2-2 8M41 21l-8-2 2-8',
    'M24 16 31 20 31 28 24 32 17 28 17 20Z'],
  'balance-druid': ['#b2b5ff','#7362db',0,129,
    'M32 40A18 18 0 1 1 24 6Q12 16 18 29T39 35Q36 39 32 40ZM34 4V8M43 14h2M25 14h-2',
    'M34 9 36 13 40 15 36 17 34 24 32 17 28 15 32 13ZM29 24l2 3 4 2-4 1-2 4-2-4-3-1 3-2Z'],
  'feral-druid': ['#ff9b72','#e04628',3,-108,
    'M6 22 5 6l12 6 7-2 7 2L43 6l-1 16-6 13-12 9-12-9Z M16 32l1 5 7-5 7 5 1-5',
    'M9 16 21 21 20 26 14 24ZM39 16 27 21 28 26 34 24ZM19 27h10l-5 6Z'],
  'guardian-druid': ['#ffcb78','#bd7729',2,-64,
    'M10 16a6 6 0 0 1 7-10M38 16a6 6 0 0 0-7-10M24 44 8 35 6 23 16 10 24 7 32 10 42 23 40 35ZM15 34l5-8h8l5 8M14 20l5 2m15-2-5 2',
    'M19 30h10l-1 4-4 3-4-3Z'],
  'restoration-druid': ['#9feb94','#36ae61',1,0,
    'M24 42V15M14 42h20M24 35Q5 35 4 16q17 0 20 19Q43 35 44 16 26 16 24 35ZM16 15Q16 9 24 3q8 6 8 12M11 23l10 9m16-9L27 32',
    'M24 8 28 14 24 23 20 14Z'],
  'blood-death-knight': ['#ff8b93','#db163d',0,145,
    'M10 16C6 28 3 36 20 44M38 16c4 12 7 20-10 28M24 4q-5 10-10 19a11 11 0 1 0 20 0Q29 14 24 4Zm-5 23q-1 6 5 7',
    'M3 11 12 19 7 25ZM45 11 36 19 41 25ZM24 37l4 5-4 5-4-5Z'],
  'frost-death-knight': ['#81dcff','#2989cf',2,0,
    'M24 3 30 12 27 28 21 28 18 12ZM6 20l7 6 5-4M42 20l-7 6-5-4M7 27l5 7 8-3h8l8 3 5-7M24 32v11m-4-4 4 6 4-6',
    'M4 4 15 14 14 21 8 17ZM44 4 33 14 34 21 40 17ZM24 9 27 15 24 22 21 15Z'],
  'unholy-death-knight': ['#b6f477','#77b82c',1,-105,
    'M14 33 8 29 6 18 12 8 24 4 36 8 42 18 40 29 34 33 32 41 16 41ZM21 36v5m6-5v5M10 12 4 5m34 7 6-7',
    'M11 17 22 21 19 27 13 25ZM37 17 26 21 29 27 35 25ZM24 25 28 32H20Z'],
  'devourer-demon-hunter': ['#cc99ff','#933ae9',1,172,
    'M6 22Q24 4 42 22 24 44 6 22ZM11 12 4 3l2 14M37 12l7-9-2 14M13 34l11 11 11-11',
    'M24 13 30 22 24 31 18 22ZM24 2l4 4-4 4-4-4Z'],
  'havoc-demon-hunter': ['#c5f773','#75c322',3,0,
    'M10 15 38 38M38 15 10 38M14 9l10 8L34 9M18 37l6 7 6-7',
    'M21 2Q3 4 2 19L6 15Q1 28 7 42Q5 29 14 17L9 16Q12 7 21 2ZM27 2Q45 4 46 19L42 15Q47 28 41 42Q43 29 34 17L39 16Q36 7 27 2Z'],
  'vengeance-demon-hunter': ['#ff9b72','#ef5022',2,-81,
    'M20 17 10 11 7 4Q3 18 13 23L14 34 24 44 34 34 35 23Q45 18 41 4L38 11 28 17M16 24l5 3m11-3-5 3M24 31v6',
    'M24 2 29 10 24 22 19 10ZM3 23l8 6-1 8ZM45 23l-8 6 1 8Z'],
  'augmentation-evoker': ['#ffd282','#c5892b',1,0,
    'M12 5h24M12 43h24M15 5q0 12 7 19-7 7-7 19M33 5q0 12-7 19 7 7 7 19M9 10 3 24l6 14m30-28 6 14-6 14',
    'M18 14h12l-6 9ZM18 39h12l-6-10ZM8 20l3 4-3 4-3-4ZM40 20l3 4-3 4-3-4Z'],
  'devastation-evoker': ['#ff8b79','#e63934',0,-32,
    'M24 41 17 30 18 17 24 9 30 17 31 30ZM18 20 4 5l4 17 7 5M30 20 44 5l-4 17-7 5M20 23l3 2M28 23l-3 2',
    'M21 5 24 1 27 5 24 13ZM5 25l10 7 5 12-10-9ZM43 25l-10 7-5 12 10-9Z'],
  'preservation-evoker': ['#80f3c7','#0aac86',2,121,
    'M24 31Q25 12 3 6l4 11 11 4-9 1 5 8 10 3Q23 12 45 6l-4 11-11 4 9 1-5 8-10 3ZM16 36l8 8 8-8',
    'M24 4 29 11 24 19 19 11ZM24 26l4 5-4 7-4-7Z'],
  'beast-mastery-hunter': ['#ffcb7a','#ce7d2c',0,-21,
    'M12 14Q6 10 7 5M36 14q6-4 5-9M4 28 10 41 17 44M44 28 38 41 31 44',
    'M24 20C18 20 16 26 12 31 8 38 15 42 22 38Q24 37 26 38C33 42 40 38 36 31 32 26 30 20 24 20ZM5 15Q15 16 14 25 4 28 5 15ZM43 15Q33 16 34 25 44 28 43 15ZM15 4Q26 10 21 17 12 17 15 4ZM33 4Q22 10 27 17 36 17 33 4Z'],
  'marksmanship-hunter': ['#b2f3af','#54b983',1,62,
    'M22 8a16 16 0 1 0 18 18M22 16a8 8 0 1 0 10 10M24 24 42 6M4 24h7m13 13v7',
    'M45 3 33 6 30 13 36 12 35 18 42 15ZM21 21h6v6h-6Z'],
  'survival-hunter': ['#dcf17f','#96b534',3,17,
    'M7 41 36 12M4 37l7 7M16 32l-3-9m4 8 9 3M12 10l9 1 5 5M31 22l6 5 1 8M9 21 7 6l15 3M41 27l1 15-15-1',
    'M45 3 28 8 26 18 30 22 40 20ZM14 13l9 3-7 7ZM34 35l-9-3 7-7Z'],
  'brewmaster-monk': ['#ffc170','#c37c25',2,-140,
    'M17 5h14m-12 0v5q-8 5-4 13Q7 27 10 37t28 0q3-10-5-14 4-8-4-13V5M15 22h18M10 31h28M17 11h14',
    'M17 34h14l-2 5H19ZM24 12l4 5-4 5-4-5Z'],
  'mistweaver-monk': ['#78f6ca','#18be95',0,-7,
    'M24 40Q7 38 4 19q13 2 20 15 7-13 20-15-3 19-20 21ZM17 23Q14 15 24 4q10 11 7 19M8 36 4 41l12 1m24-6 4 5-12 1',
    'M24 12q-8 10 0 16 8-6 0-16Z'],
  'windwalker-monk': ['#80e4ff','#2e9dd7',1,42,
    'M9 14h18a5 5 0 1 0-5-6M3 22h34a6 6 0 1 0-5-8M6 30h19a7 7 0 1 1-7 8M33 30l6 1m-2 5h6',
    'M6 7 15 9 9 11ZM5 35l8-1-3 6Z'],
  'holy-paladin': ['#ffe48a','#d69e1b',0,4,
    'M24 3V8m0 32v5M3 24h6m30 0h6M10 10l4 4m20 20 4 4m0-28-4 4M14 34l-4 4M24 12a12 12 0 1 0 .1 0',
    'M24 12 27 21 35 24 27 27 24 36 21 27 13 24 21 21Z'],
  'protection-paladin': ['#9ecfff','#4977c8',2,-173,
    'M24 8 37 13v10q0 11-13 21-13-10-13-21V13ZM18 7l-4-4M30 7l4-4M6 12 3 9m39 3 3-3M5 19l2 7m36-7-2 7',
    'M24 12 27 20 34 22 27 24 24 36 21 24 14 22 21 20Z'],
  'retribution-paladin': ['#ffacc4','#d45272',1,-37,
    'M10 8h28v13H10zM15 9v11M33 9v11M21 22v18l3 5 3-5V22M11 26l6 4M37 26l-6 4',
    'M3 5 10 8v13l-7 4ZM45 5 38 8v13l7 4ZM24 2 28 8 24 15 20 8Z'],
  'discipline-priest': ['#b2d8ff','#547ee1',2,-31,
    'M24 13v28m-8 0h16M8 16h32M3 30l7-14 7 14Q10 38 3 30Zm28 0 7-14 7 14Q38 38 31 30ZM24 3l5 5-5 5-5-5Z',
    'M3 29h14l-7 5ZM31 29h14l-7 5ZM24 20l5 6-5 7-5-7Z'],
  'holy-priest': ['#ffe8a6','#daa035',0,127,
    'M17 7q7-6 14 0-7 6-14 0ZM20 23 4 12q-1 14 13 16L7 27q2 8 12 9M28 23l16-11q1 14-13 16l10-1q-2 8-12 9',
    'M24 12 27 24 33 27 27 29 24 46 21 29 15 27 21 24Z'],
  'shadow-priest': ['#d498ff','#8d37de',1,5,
    'M3 24Q24 1 45 24 24 47 3 24ZM12 10l5 2m14 0 5-2M11 33Q17 44 5 41M37 33Q31 44 43 41M24 36v8',
    'M24 2 28 8 24 13 20 8ZM24 14q-15 10 0 20 15-10 0-20ZM24 19l2 5-2 5-2-5Z'],
  'assassination-rogue': ['#c6f477','#77b82e',1,-111,
    'M21 5h6v10h-6zM13 14l4 4h14l4-4M19 18l5 19 5-19M11 21 8 30m29-9 3 9',
    'M24 37q-7 9 0 9 7 0 0-9ZM12 27q-8 10-1 10 7 0 1-10ZM36 27q8 10 1 10-7 0-1-10Z'],
  'outlaw-rogue': ['#ffd477','#cc7c25',0,15,
    'M11 39Q30 24 42 5q-2 20-25 30M37 39 28 32M19 26Q8 16 6 5q10 10 18 15M6 29q11 0 12 12M42 29q-11 0-12 12',
    'M20 5 24 2 28 5 24 14ZM6 37l6 6-6 2-3-3ZM42 37l-6 6 6 2 3-3Z'],
  'subtlety-rogue': ['#c0aaff','#7946d5',3,45,
    'M4 28 11 11 24 3 37 11 44 28 35 23 24 17 13 23ZM9 26q3 10 15 18 12-8 15-18M15 25l5 2m13-2-5 2',
    'M11 29 24 33 37 29 24 43ZM24 7 29 15 24 13 19 15Z'],
  'elemental-shaman': ['#ffb771','#e36823',0,171,
    'M13 5 5 25l9-2-4 12M35 43l8-20-9 2 4-12M6 38l4 5m32-33-4-5',
    'M23 3 11 27 22 25 16 46 38 17 25 20 34 3Z'],
  'enhancement-shaman': ['#a7c7ff','#446bef',3,21,
    'M12 11 36 42M36 11 12 42M3 15 14 5l7 7-12 10ZM45 15 34 5l-7 7 12 10Z',
    'M23 2h7l-4 5h4l-9 10 2-8h-4ZM5 28l7 6-6 1 2 7-6-9 5-1ZM43 28l-7 6 6 1-2 7 6-9-5-1Z'],
  'restoration-shaman': ['#86f4f4','#1fb9cd',2,-24,
    'M5 31q9 2 13-9 5-16 17-11 9 4 7 14-4-6-10-4-9 5 1 12M4 37q8 5 19 0 12-4 21 0M12 43l11-2 9 1',
    'M13 4Q3 16 13 16 23 16 13 4ZM36 26q-7 7 0 7 7 0 0-7Z'],
  'affliction-warlock': ['#9bef99','#32b759',0,-146,
    'M8 10Q12 4 20 4M40 10Q36 4 28 4M17 32Q8 29 9 19L4 25M31 32q9-3 8-13l5 6M16 17l-2 7 5 3 2 6h6l2-6 5-3-2-7-8-4Z',
    'M17 19l6 2-3 4ZM31 19l-6 2 3 4ZM24 3l4 5-4 5-4-5ZM13 32 24 38 35 32 24 46Z'],
  'demonology-warlock': ['#e1a3ff','#ac51e5',1,-3,
    'M20 16Q6 17 6 4q-5 17 7 19l1 10 10 11 10-11 1-10Q47 21 42 4q0 13-14 12l-4 6ZM17 26l4 2m10-2-4 2M21 34l3-3 3 3',
    'M24 2 30 9 24 17 18 9ZM9 28 3 31 11 39ZM39 28 45 31 37 39Z'],
  'destruction-warlock': ['#ff996a','#e94024',2,101,
    'M24 3 20 15 12 10 15 22 3 18 10 33 24 45 38 33 45 18 33 22 36 10 28 15ZM4 5l3 5m37-5-3 5',
    'M24 18 30 28 24 40 18 28ZM10 24l5 2 1 7ZM38 24l-5 2-1 7Z']
};

// Short engraving used along the edges of a class's panels.
const borders = {
  warrior: 'M0 6h9l5-4 5 4-5 4-5-4m10 0h6l6-5 6 5-6 5-6-5m12 0h5l5-4 5 4-5 4-5-4m10 0h8M27 6h8',
  mage: 'M0 6h15L22 1l8 5-8 5-7-5m15 0 8-5 7 5-7 5-8-5m15 0h15M30 0v12M20 6h4m12 0h4',
  druid: 'M0 6Q14 1 24 6T60 6M12 5Q15 11 22 10 18 5 12 5M32 8Q34 1 42 2 38 8 32 8',
  'death-knight':'M0 6h17L13 2l9 4-9 4 4-4M25 2l5 8 5-8-5 3-5-3M60 6H43l4-4-9 4 9 4-4-4',
  'demon-hunter':'M0 6h10L5 2l14 4-6 4m34 0-6-4 14-4-5 4h10M21 2l9 9 9-9-9 4-9-4Z',
  evoker:'M0 6Q5 1 10 6T20 6L30 1l10 5q5 5 10 0t10 0M20 6l10 5 10-5m-15 0h10',
  hunter:'M0 6h60M6 2l6 4-6 4M12 2l6 4-6 4M54 2l-6 4 6 4M48 2l-6 4 6 4M25 6l5-4 5 4-5 4Z',
  monk:'M0 6h16c8 0 7-5 2-5s-5 5 2 5h20c7 0 7 5 2 5s-6-5 2-5h16M26 6q4 8 8 0-4-8-8 0Z',
  paladin:'M0 6h14l8 4-3-4h5l6-5 6 5h5l-3 4 8-4h14M24 6l6 5 6-5M30 2v8M10 3h7m26 0h7',
  priest:'M0 6h11q6-10 12 0l7 5 7-5q6-10 12 0h11M16 6h10l4-5 4 5h10M30 0v12',
  rogue:'M0 6h12l8-5-4 5h9l5 4 5-4h9l-4-5 8 5h12M18 10l5-4 7-4 7 4 5 4',
  shaman:'M0 6h13l6-5-2 5h8l6-5-2 5h6l-6 5 2-5M47 6l-6 5 2-5h-8m12 0h13',
  warlock:'M0 6h14l6-4-2 4 12 5 12-5-2-4 6 4h14M25 2h10l-5 9-5-9Zm-2 4h14'
};
function glyphUrl(shape,w,h,stroke,solid=''){
  const source='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'"><path stroke="white" fill="none" stroke-width="'+stroke+'" stroke-linecap="round" stroke-linejoin="round" d="'+shape+'"/>'+
    (solid?'<path fill="white" fill-rule="evenodd" d="'+solid+'"/>':'')+'</svg>';
  return 'url("data:image/svg+xml,'+encodeURIComponent(source)+'")';
}
const themeProperties=Object.fromEntries(Object.entries(themes).map(([id,[glow,enamel,armour,angle,line,solid]])=>{
  const cls=library.profiles[id].cls;
  return [id,{glow,enamel,armour,angle,mark:glyphUrl(line,48,48,2.85,solid),
    border:glyphUrl(borders[cls],60,12,1.3),realm:'url("'+asset('img/realms/'+cls+'.webp')+'")'}];
}));
function selectTheme(){
  const t=themeProperties[slug],root=document.body;
  root.dataset.specialization=slug;
  const props={glow:t.glow,enamel:t.enamel,emblem:t.mark,engraving:t.border,realm:t.realm,shift:t.angle+'deg'};
  for(const [name,val] of Object.entries(props))root.style.setProperty('--'+name,val);
  const choice=Number(readPref('armour.'+playerScope(),t.armour));
  skinIndex=Number.isInteger(choice)&&hero.art[choice]?choice:t.armour;
  $('heroArt').src=asset('img/'+hero.art[skinIndex].file);
  $('formCaption').textContent=hero.ru+' · '+sp.ru;
}
function wearArmour(n){
  if(!hero.art[n])return;
  skinIndex=n;
  $('heroArt').src=asset('img/'+hero.art[n].file);
  setPref('armour.'+playerScope(),n);
}
// A second player retains their own colours even if both play the same class.
function playerStyle(id){
  const t=themeProperties[id];
  return esc('--pc:'+t.glow+';--pe:'+t.enamel+';--insignia:'+t.mark+';--cc:'+classColors[library.profiles[id].cls]);
}
