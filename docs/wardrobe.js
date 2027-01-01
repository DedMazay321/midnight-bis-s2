'use strict';
// A locally built, stylised armour study. All solids below are original geometry.
// The adjacent 2D view remains the reference for the in-game set.
let view3d=readPref('model','2d')==='3d',figureScene=null,loadingScene=0;
function wardrobeTabs(){
  return `<div class="pills modelTabs"><button data-model="2d"${activeMark(!view3d)}>Облик комплекта</button><button data-model="3d"${activeMark(view3d)}>${svg('helm')}3D-персонаж</button></div>`;
}
const wardrobeStage=()=>view3d?'<div id="figureStage"><span id="modelState" role="status">Загружаем доспехи…</span></div>':'';
const wardrobeControls=()=>!view3d?'':`<div class="turntable"><button data-rotate="-1" aria-label="Повернуть влево">↶</button>
 <button data-zoom="1" aria-label="Приблизить">＋</button><button data-orbit="reset">Сбросить вид</button>
 <button data-zoom="-1" aria-label="Отдалить">−</button><button data-rotate="1" aria-label="Повернуть вправо">↷</button></div>
 <small class="modelCaption">Зажмите и тяните для вращения. Это авторская модель в цветах спека. Игровой комплект показан во вкладке «Облик комплекта».</small>`;
function buildGuardian(T,id,colour){
  const group=new T.Group(),theme=themeProperties[id],cls=library.profiles[id].cls;
  const role=specMeta(id).x.role;
  const rune=theme.glow;
  const tint=new T.Color(theme.enamel).lerp(new T.Color(['#b4823b','#568aac','#bf535f','#9169cf','#3a9c86'][colour%5]),.22);
  const metal=(hex,shine=.32,light=0)=>new T.MeshStandardMaterial({color:hex,roughness:.48,metalness:shine,flatShading:true,side:T.DoubleSide,emissive:light?hex:0,emissiveIntensity:light});
  const base=metal('#252636',.23),mail=metal('#41465c',.4),plate=metal(new T.Color('#8597b3').lerp(tint,.21),.55);
  const gilt=metal(new T.Color('#efbf6d').lerp(new T.Color(rune),.3),.48),polish=metal('#d7e4f0',.46);
  const jet=metal('#101320',.14),trim=metal(tint,.43),cloth=metal(tint.clone().multiplyScalar(.42),.11),fire=metal(rune,.12,.87);
  const ivory=metal('#e9d7ad',.2),wood=metal('#53342d',.12);
  const N=(p=group)=>{const a=new T.Group();p.add(a);return a};
  function shape(p,geom,m,x,y,z,sx=1,sy=1,sz=1,rot=0){
    const o=new T.Mesh(geom,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.z=rot;p.add(o);return o;
  }
  const rock=(p,m,x,y,z,sx,sy,sz,r=0,n=0)=>shape(p,new T.DodecahedronGeometry(1,n),m,x,y,z,sx,sy,sz,r);
  const gem=(p,m,x,y,z,sx,sy,sz,r=0)=>shape(p,new T.OctahedronGeometry(),m,x,y,z,sx,sy,sz,r);
  const bar=(p,m,x,y,z,sx,sy,sz,r=0)=>shape(p,new T.BoxGeometry(1,1,1),m,x,y,z,sx,sy,sz,r);
  const cuff=(p,m,x,y,z,t,b,h,d=1,rot=0,n=10)=>shape(p,new T.CylinderGeometry(t,b,h,n),m,x,y,z,1,1,d,rot);
  const ring=(p,m,x,y,z,w,thick)=>shape(p,new T.TorusGeometry(w,thick,5,24),m,x,y,z);
  function stroke(p,m,points,width=.04){
    const crv=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    return shape(p,new T.TubeGeometry(crv,Math.max(4,points.length*2),width,5,false),m,0,0,0);
  }
  function slab(p,m,coords,thick,z){
    const line=new T.Shape();
    coords.forEach(([x,y],i)=>i?line.lineTo(x,y):line.moveTo(x,y));line.closePath();
    return shape(p,new T.ExtrudeGeometry(line,{depth:thick,bevelThickness:.012,bevelSize:.014,bevelSegments:1}),m,0,0,z);
  }
  const robe=['mage','priest','warlock','evoker'].includes(cls)||['restoration-druid','balance-druid','mistweaver-monk'].includes(id);
  const hood=['rogue','hunter','warlock','mage'].includes(cls);
  const knight=['warrior','death-knight','paladin'].includes(cls);
  const animal=['druid','hunter'].includes(cls);
  const helm=N();helm.position.y=3.78;
  // A pleated cloak. Alternate the depth at each seam, then taper it at the neck.
  const cloak=new T.BufferGeometry(),pts=[],idx=[];
  for(let y=0;y<5;y++)for(let j=0;j<=14;j++){
    const u=j/14*2-1,t=y/4;
    pts.push(u*(.95-t*.33)+Math.sin(t*5)*.08,(.35+Math.abs(u)*.31)*(1-t)+3.36*t,
      -.88+.67*t+u*u*.18+Math.sin(j*2.7)*(.075-.04*t));
    const a=y*15+j;if(y<4&&j<14)idx.push(a,a+15,a+1,a+1,a+15,a+16);
  }
  cloak.setAttribute('position',new T.Float32BufferAttribute(pts,3));cloak.setIndex(idx);cloak.computeVertexNormals();
  shape(group,cloak,cloth,0,0,0);
  for(const s of [-1,1]){
    stroke(group,gilt,[[s*.94,.65,-.69],[s*.86,1.4,-.54],[s*.74,2.4,-.29],[s*.61,3.37,-.1]],.026);
    const leg=N();leg.position.set(.32*s,0,0);leg.rotation.z=.045*s;
    rock(leg,base,0,1.57,0,.285,.65,.26);
    cuff(leg,mail,0,1.38,0,.276,.24,.42);
    cuff(leg,jet,0,.7,0,.19,.175,.94);
    rock(leg,base,0,.205,.122,.256,.242,.413);
    rock(leg,plate,0,.193,.31,.248,.18,.3);
    cuff(leg,gilt,0,.116,.14,.245,.238,.052,1.68);
    cuff(leg,plate,0,.626,.04,.254,.191,.6,.95);
    gem(leg,mail,0,.645,.238,.186,.39,.082);
    gem(leg,trim,0,.68,.3,.06,.245,.042);
    for(const h of [.37,.91])cuff(leg,gilt,0,h,.04,h===.37?.216:.255,h===.37?.218:.26,.05);
    rock(leg,jet,0,1.021,.02,.275,.25,.264);
    gem(leg,gilt,0,1.055,.217,.27,.29,.15);gem(leg,plate,0,1.07,.27,.225,.215,.145);
    gem(leg,fire,0,1.074,.41,.054,.072,.036);
    for(let n=0;n<3;n++){
      const wide=.22+n*.04;
      gem(group,n===2?plate:mail,s*(.432+.042*n),1.637+.18*n,.01,wide,.34,.373,.24*s);
      bar(group,gilt,s*(.435+.047*n),1.552+.184*n,.29,.32,.045,.052,.23*s);
    }
  }
  if(robe){
    cuff(group,cloth,0,1.24,0,.442,.819,1.78,.74,0,14);
    cuff(group,gilt,0,.38,0,.817,.843,.084,.74,0,14);
    for(let a=0;a<12;a++){
      const pl=N();pl.rotation.y=a*Math.PI/6;
      stroke(pl,a%3===0?gilt:trim,[[0,2,.34],[0,1,.676],[0,.36,.83]],.018);
      pl.scale.z=.74;
    }
  }
  // Chest, belt and tabard.
  cuff(group,mail,0,2.49,0,.567,.393,.84,.72);
  for(let k=0;k<3;k++){
    const w=.43+k*.044;
    cuff(group,k===2?plate:mail,0,2.32+.17*k,0,w+.06,w,.213,.75);
    cuff(group,gilt,0,2.24+.17*k,0,w+.014,w+.02,.034,.77);
  }
  rock(group,plate,0,3.018,0,.73,.573,.433);
  cuff(group,base,0,3.408,0,.346,.379,.31);
  cuff(group,gilt,0,3.464,0,.421,.399,.06,.91);
  for(const s of [-1,1]){
    const panel=N();panel.scale.x=s;
    slab(panel,mail,[[.02,2.75],[.50,2.9],[.6,3.19],[.32,3.27],[.02,3.04]],.055,.34);
    stroke(panel,gilt,[[.01,2.72,.41],[.26,2.848,.44],[.48,2.97,.386],[.635,3.22,.25]],.035);
    stroke(panel,trim,[[.07,2.875,.439],[.315,3.011,.441],[.497,3.181,.419]],.034);
    rock(panel,gilt,.505,3.238,.331,.093,.091,.073);
    rock(panel,fire,.505,3.238,.391,.055,.053,.041);
  }
  gem(group,gilt,0,2.995,.454,.211,.341,.11);gem(group,trim,0,2.995,.507,.169,.273,.096);
  gem(group,fire,0,2.995,.56,.095,.169,.083);
  cuff(group,wood,0,2.103,0,.508,.517,.202,.82);
  cuff(group,gilt,0,2.194,0,.514,.518,.04,.84);cuff(group,gilt,0,2.016,0,.524,.536,.04,.84);
  const end=robe?.397:.915;
  const tabard=slab(group,trim,[[-.223,2.09],[.223,2.09],[.25,end+.235],[0,end],[-.25,end+.235]],.021,.475);
  tabard.rotation.x=-.113;tabard.position.z=.714;
  stroke(group,gilt,[[0,1.92,.557],[0,1.46,.612],[0,end+.17,.732-end*.11]],.023);
  gem(group,gilt,0,2.1,.494,.23,.238,.103);gem(group,jet,0,2.1,.533,.182,.172,.095);
  gem(group,fire,0,2.1,.605,.083,.086,.049);
  // Pauldrons and articulated arms.
  for(const s of [-1,1]){
    const arm=N();arm.position.set(.72*s,3.067,0);arm.rotation.z=.19*s;
    rock(arm,base,0,-.335,0,.228,.535,.244);
    cuff(arm,gilt,0,-.496,0,.228,.207,.065);
    rock(arm,jet,0,-.649,.006,.199,.238,.226);
    const fore=N(arm);fore.position.y=-.681;fore.rotation.x=-.449;
    cuff(fore,plate,0,-.246,0,.244,.16,.53);
    gem(fore,trim,0,-.243,.174,.196,.333,.089);
    gem(fore,gilt,0,-.206,.238,.062,.197,.037);
    for(const h of [-.047,-.481])cuff(fore,gilt,0,h,0,h<-.2?.183:.245,h<-.2?.18:.245,.065);
    rock(fore,mail,0,-.633,.04,.192,.208,.216);
    for(let n=0;n<3;n++)bar(fore,plate,0,-.533-.082*n,.202,.242,.06,.081);
    const shoulder=N();shoulder.position.set(s*.711,3.194,0);shoulder.rotation.z=-s*.18;
    const w=knight?.47:robe?.35:.398;
    for(let n=0;n<2;n++){
      cuff(shoulder,n?plate:mail,0,n*.156-.098,0,w-.1,w+.024,.245,.939,0,8);
      cuff(shoulder,gilt,0,n*.156-.217,0,w+.032,w+.027,.042,.944,0,8);
    }
    rock(shoulder,trim,0,.192,0,w*.856,.232,w*.84);
    gem(shoulder,gilt,0,.019,.364,.194,.226,.115);
    gem(shoulder,fire,0,.023,.404,.119,.155,.095);
    for(const j of [-1,0,1]){
      const x=j*.18,y=.30-(j?0.087:0);
      if(knight||animal||cls==='shaman'||cls==='demon-hunter'){
        cuff(shoulder,animal?ivory:j===0?gilt:plate,x,y+.095,0,.008,.105,j===0?.379:.314,.82,-j*.31);
      }else gem(shoulder,polish,x,y,.015,.076,.177,.09,-j*.4);
    }
  }
  // Helmet, visor and an individual crest for each class family.
  rock(helm,hood?cloth:plate,0,0,0,.421,.502,.41,0,1);
  rock(helm,jet,0,-.048,.148,.372,.39,.327,0,1);
  for(const s of [-1,1]){
    const p=N(helm);p.scale.x=s;
    slab(p,hood?base:mail,[[.023,-.113],[.31,-.075],[.26,-.285],[.078,-.393]],.074,.346);
    bar(p,fire,.169,.004,.456,.215,.047,.044,.208);
    bar(p,gilt,.178,.099,.441,.358,.055,.07,.309);
    gem(p,hood?trim:plate,.309,-.029,.251,.107,.342,.146,.114);
    for(let j=0;j<3;j++)bar(p,jet,.096+.061*j,-.225,.435,.029,.198-.031*j,.023,-.05);
    if(animal||['death-knight','demon-hunter','warlock'].includes(cls)){
      const bone=animal?ivory:gilt;
      stroke(p,bone,[[.293,.116,.038],[.524,.3,.007],[.604,.537,-.074]],.075);
      cuff(p,bone,.562,.619,-.104,0,.087,.29,.87,.427);
      if(cls==='druid'){
        stroke(p,ivory,[[.503,.263,.004],[.774,.417,-.015],[.836,.64,-.045]],.042);
        cuff(p,ivory,.452,.49,-.02,0,.061,.27,.84,.18);
      }
    }else if(!hood){
      for(let j=0;j<3;j++)gem(p,j===0?gilt:polish,.356+j*.062,.078+.103*j,0,.071,.302,.13,-.409-.13*j);
    }
  }
  gem(helm,gilt,0,.011,.451,.084,.337,.089);
  gem(helm,trim,0,.291,.363,.164,.221,.112);
  gem(helm,fire,0,.296,.459,.084,.129,.054);
  if(cls==='warrior'||cls==='rogue'){
    for(let j=0;j<7;j++)rock(helm,j%2===0?trim:cloth,0,.441+.115*Math.sin(j/3),.18-.121*j,.078,.164,.136);
  }else if(['paladin','priest'].includes(cls)){
    ring(helm,gilt,0,.077,-.334,.589,.043);ring(helm,fire,0,.077,-.332,.482,.017);
    for(let a=0;a<9;a++){const n=N(helm);n.position.y=.077;n.rotation.z=(a-4)*.374;gem(n,gilt,0,.647,-.337,.057,.179,.039)}
  }else if(cls==='mage'||cls==='evoker'){
    for(const s of [-1,0,1])gem(helm,s?polish:fire,s*.172,.43,0,.089,s?.194:.297,.124,-s*.442);
  }
  const mainWeapon=cls==='warrior'?(id==='fury-warrior'?'axe':'sword'):
    cls==='hunter'?(id==='survival-hunter'?'spear':'bow'):cls==='rogue'?'knife':
    cls==='demon-hunter'?'crescent':cls==='paladin'?'hammer':cls==='death-knight'?'sword':
    id==='enhancement-shaman'?'hammer':id==='windwalker-monk'?'claw':'staff';
  const shield=id==='protection-warrior'||id==='protection-paladin'||id==='holy-paladin'||['elemental-shaman','restoration-shaman'].includes(id);
  const dual=['fury-warrior','frost-death-knight','windwalker-monk','enhancement-shaman'].includes(id)||['rogue','demon-hunter'].includes(cls);
  function weapon(side,kind){
    const p=N();p.position.set(side*.97,1.811,.436);
    if(kind==='shield'){
      p.position.set(.887,2.18,.63);p.rotation.y=.264;p.rotation.z=-.109;
      for(let n=0;n<3;n++){
        const d=N(p);d.scale.setScalar(1-.12*n);
        slab(d,[gilt,mail,trim][n],[[0,.698],[-.602,.413],[-.534,-.347],[0,-.88],[.534,-.347],[.602,.413]],.057,n*.065);
      }
      gem(p,gilt,0,0,.28,.249,.474,.145);gem(p,fire,0,0,.405,.107,.256,.063);return;
    }
    const tall=kind==='staff'||kind==='spear';
    p.rotation.z=-side*(tall?.082:kind==='bow'?.13:.192);
    if(kind==='bow'){
      p.rotation.y=-.458;
      stroke(p,gilt,[[.08,-1.34,0],[-.335,-.817,0],[0,0,0],[-.335,.817,0],[.08,1.34,0]],.077);
      bar(p,ivory,.078,0,0,.013,2.68,.016);
      for(const s of [-1,1])gem(p,trim,-.315,s*.82,0,.145,.372,.083,.16*s);
      return;
    }
    if(tall){
      cuff(p,wood,0,.123,0,.063,.071,3.66);
      cuff(p,gilt,0,-1.631,0,.099,.042,.28);
      for(let j=0;j<3;j++)cuff(p,gilt,0,1.596+j*.144,0,.131,.081,.082);
      if(kind==='spear')gem(p,polish,0,2.155,0,.185,.571,.116);
      else{
        ring(p,gilt,0,2.107,0,.335,.043);
        gem(p,fire,0,2.107,0,.177,.285,.151);
        for(const s of [-1,1])gem(p,plate,s*.24,1.898,0,.121,.386,.088,-s*.405);
        gem(p,trim,0,2.502,0,.091,.158,.099);
      }
      return;
    }
    cuff(p,wood,0,kind==='axe'||kind==='hammer'?.484:0,0,.055,.065,kind==='axe'||kind==='hammer'?1.91:.919);
    gem(p,gilt,0,-.451,0,.118,.165,.129);gem(p,fire,0,-.461,.064,.061,.079,.081);
    if(kind==='axe'||kind==='hammer'){
      const h=kind==='axe'?1.338:1.101;
      for(const s of [-1,1]){
        const face=N(p);face.position.y=h;face.scale.x=s;
        if(kind==='axe'){
          slab(face,plate,[[0,.197],[.194,.266],[.375,.454],[.472,.099],[.407,-.339],[.223,-.156],[0,-.113]],.104,-.055);
          slab(face,polish,[[.343,.318],[.43,.101],[.381,-.26],[.293,-.173],[.327,.062]],.028,.06);
          gem(face,trim,.199,.047,.076,.193,.179,.051);
        }else{
          bar(face,plate,.216,0,0,.405,.424,.419);
          bar(face,gilt,.368,0,0,.085,.503,.479);
          bar(face,trim,.192,0,.211,.081,.437,.055);
        }
      }
      gem(p,gilt,0,h,0,.148,.428,.24);gem(p,fire,0,h,.166,.094,.186,.116);
      return;
    }
    if(kind==='crescent'||kind==='claw'){
      for(const s of [-1,1]){
        const arc=N(p);arc.scale.y=s;
        slab(arc,plate,[[0,0],[side*.14,.55],[-side*.015,1.062],[side*.363,.498],[side*.247,.024]],.087,-.04);
        gem(arc,fire,side*.195,.418,.053,.039,.384,.055,-side*.1);
      }
      ring(p,gilt,0,0,0,.284,.042);return;
    }
    if(kind==='knife')p.scale.y=.682;
    bar(p,gilt,0,.359,0,.677,.092,.146);
    for(const s of [-1,1])gem(p,gilt,s*.312,.404,0,.076,.165,.083,-s*.51);
    gem(p,polish,0,1.139,0,.204,1.055,.086);gem(p,plate,0,1.173,.047,.128,1.021,.096);
    gem(p,fire,0,1.184,.121,.025,.571,.037);
    gem(p,trim,0,.437,0,.191,.303,.146);gem(p,fire,0,.46,.115,.089,.147,.089);
  }
  weapon(-1,mainWeapon);if(shield||dual)weapon(1,shield?'shield':mainWeapon);
  if(!dual&&!shield&&(role==='heal'||mainWeapon==='staff')){
    ring(group,gilt,1.034,1.918,.506,.207,.028);
    gem(group,fire,1.034,1.918,.506,.148,.208,.143);
  }
  cuff(group,base,0,-.029,0,1.451,1.54,.127,1,0,32);
  cuff(group,gilt,0,.008,0,1.447,1.463,.032,1,0,32);
  ring(group,fire,0,.046,0,1.317,.014).rotation.x=Math.PI/2;
  return group;
}
// On machines without WebGL2, draw the same triangles using an orthographic
// projection. Both paths redraw only after user input or a resize.
function canvasGuardian(T,canvas,body,camera){
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)throw Error('Canvas unavailable');
  const pieces=[];
  body.traverse(child=>{
    if(!child.isMesh)return;
    const g=child.geometry,positions=g.getAttribute('position');
    const arr=Array.from({length:positions.count},(_,i)=>new T.Vector3().fromBufferAttribute(positions,i));
    const indices=g.index?Array.from(g.index.array):arr.map((_,n)=>n);
    pieces.push([child,arr,indices]);
  });
  const lamp=new T.Vector3(-.6,.8,.65).normalize(),normal=new T.Vector3(),edge=new T.Vector3();
  return ()=>{
    body.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    const w=canvas.width,h=canvas.height,triangles=[];
    for(const [child,verts,ids] of pieces){
      const world=verts.map(p=>p.clone().applyMatrix4(child.matrixWorld));
      const projected=world.map(p=>p.clone().project(camera));
      const mat=child.material;
      for(let j=0;j<ids.length;j+=3){
        const [i,k,l]=[ids[j],ids[j+1],ids[j+2]];
        const [a,b,c]=[projected[i],projected[k],projected[l]];
        if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)<=0)continue;
        normal.subVectors(world[k],world[i]).cross(edge.subVectors(world[l],world[i])).normalize();
        const value=.43+Math.max(0,normal.dot(lamp))*.94+mat.emissiveIntensity;
        const col=mat.color.clone().multiplyScalar(value).getStyle();
        triangles.push([a.z+b.z+c.z,col,a,b,c]);
      }
    }
    ctx.clearRect(0,0,w,h);ctx.lineWidth=.47;
    triangles.sort((a,b)=>b[0]-a[0]);
    for(const [,col,a,b,c] of triangles){
      ctx.fillStyle=ctx.strokeStyle=col;ctx.beginPath();
      ctx.moveTo((a.x+1)*w/2,(1-a.y)*h/2);ctx.lineTo((b.x+1)*w/2,(1-b.y)*h/2);ctx.lineTo((c.x+1)*w/2,(1-c.y)*h/2);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
  };
}
function createGuardian(T,host,token){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2.4,-2.4,.1,80);
  const model=buildGuardian(T,slug,skinIndex);scene.add(model);
  const light=(color,power,x,y,z)=>{const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)};
  scene.add(new T.HemisphereLight('#fff8f1','#787eae',1.53));
  light('#fff1dd',2.24,-3,6,5);light(themeProperties[slug].glow,2.68,-3,4,-4);light('#aacaff',1.86,5,2,-1);
  const canvas=document.createElement('canvas');
  canvas.role='img';canvas.tabIndex=0;canvas.setAttribute('aria-label','3D-модель · '+specLabel(slug)+'. Стрелки поворачивают, плюс и минус меняют масштаб.');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  const renderer=context?new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,preserveDrawingBuffer:true}):null;
  const draw=renderer?()=>renderer.render(scene,camera):canvasGuardian(T,canvas,model,camera);
  canvas.dataset.engine=renderer?'webgl':'canvas';
  let yaw=.21,pitch=.074,zoom=1,w=0,h=0,raf=0,drag=null;
  function paint(){
    raf=0;if(!canvas.isConnected||!h||!w)return;
    model.rotation.y=yaw;
    const mid=2.28;
    camera.position.set(0,mid+11*Math.sin(pitch),11*Math.cos(pitch));camera.lookAt(0,mid,0);
    const half=Math.max(2.6,1.96*h/w)/zoom;
    camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;
    camera.updateProjectionMatrix();draw();
    canvas.dataset.yaw=yaw.toFixed(3);canvas.dataset.zoom=zoom.toFixed(2);
  }
  function change(dx=0,dy=0,dz=0,reset=false){
    if(reset){yaw=.21;pitch=.074;zoom=1}
    else{yaw+=dx;pitch=Math.max(-.55,Math.min(.55,pitch+dy));zoom=Math.min(1.86,Math.max(.7,zoom+dz))}
    if(!raf)raf=requestAnimationFrame(paint);
  }
  function resize(){
    const node=canvas.parentElement;if(!node)return;
    w=node.clientWidth;h=node.clientHeight;
    const dpr=Math.min(devicePixelRatio,2);
    if(renderer)renderer.setSize(Math.max(1,w*dpr),Math.max(1,h*dpr),false);
    else{canvas.width=w*dpr;canvas.height=h*dpr}
    change();
  }
  const obs=new ResizeObserver(resize);
  function mount(el){obs.disconnect();el.replaceChildren(canvas);obs.observe(el);resize()}
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    change((e.clientX-drag[0])*.017,(e.clientY-drag[1])*.007);drag=[e.clientX,e.clientY];
  };
  canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null};
  canvas.onkeydown=e=>{
    const dir={ArrowLeft:[-.27],ArrowRight:[.27],ArrowDown:[0,.09],ArrowUp:[0,-.09],'+':[0,0,.1],'=':[0,0,.1],'-':[0,0,-.1],Home:[0,0,0,true]}[e.key];
    if(Array.isArray(dir)){change(...dir);e.preventDefault()}
  };
  function destroy(){
    obs.disconnect();cancelAnimationFrame(raf);
    const mats=new Set();
    scene.traverse(el=>{if(el.geometry)el.geometry.dispose();if(el.material)mats.add(el.material)});
    mats.forEach(m=>m.dispose());renderer?.dispose();renderer?.forceContextLoss();canvas.remove();
  }
  mount(host);
  return {change,mount,token,destroy};
}
async function updateWardrobe(){
  const el=$('figureStage'),token=slug+'/'+skinIndex,stamp=++loadingScene;
  if(figureScene&&(!el||token!==figureScene.token)){figureScene.destroy();figureScene=null}
  if(!el)return;
  if(figureScene){figureScene.mount(el);return}
  try{
    const T=await import('./vendor/three.module.min.js');
    if(stamp!==loadingScene||!el.isConnected)return;
    figureScene=createGuardian(T,el,token);
  }catch{
    if(!el.isConnected)return;
    el.innerHTML='<small>Модель не загрузилась. Откройте сайт через браузер или выберите «Облик комплекта».</small>';
  }
}
document.addEventListener('click',e=>{
  const d=e.target.closest('button')?.dataset;if(!d)return;
  if(d.model){
    view3d=d.model==='3d';setPref('model',d.model);
    keepFocus(()=>{drawPlanner();rememberView(false)},'[data-model="'+d.model+'"]');
  }
  if(d.rotate||d.zoom||d.orbit)figureScene?.change((+d.rotate||0)*Math.PI/6,0,(+d.zoom||0)*.14,d.orbit==='reset');
});
