/* ===== BOOT: input, player, loop, cutscene ===== */
const P={x:0,z:4,yaw:0,pitch:0,bob:0,dist:0},K={};let locked=false,lockT=0,drag=false;
const cvEl=$('#c');
function lockPtr(){if(MG.input.touch)return;try{const p=cvEl.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function setMode(m){G.mode=m;document.body.classList.toggle('ui-open',m!=='play'&&m!=='photo');$('#hud').classList.toggle('hide',m==='menu'||m==='cine');if((m==='ui'||m==='pause'||m==='menu')&&document.pointerLockElement)document.exitPointerLock();if(m==='play')lockPtr();tutShow()}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cvEl;if(locked)lockT=performance.now();else if(G.mode==='play'&&performance.now()-lockT>300)openPause()});
cvEl.addEventListener('mousedown',()=>{audioInit();if(AC&&AC.state==='suspended')AC.resume();if(MG.input.touch)return;if(G.mode==='photo'){snapPhoto();G.mode='play';return}if(G.mode==='play'){drag=true;if(!locked)lockPtr()}});
addEventListener('mouseup',()=>drag=false);
addEventListener('mousemove',e=>{if(G.mode!=='play'&&G.mode!=='photo')return;if(locked||drag){P.yaw-=e.movementX*.0022;P.pitch=clamp(P.pitch-e.movementY*.0022,-1.45,1.45)}});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type==='text')return;K[e.code]=1;if(/Arrow|Space/.test(e.code))e.preventDefault();
 if(G.mode==='play'||G.mode==='photo'){if(e.code==='KeyE'&&G.mode==='play')actInteract();else if(e.code==='KeyQ')dropCarry();else if(e.code==='KeyX'&&HOME)exitHouse();else if(e.code==='KeyP'&&G.mode==='play'){G.mode='photo'}else if(e.code==='Escape'){if(G.mode==='photo')G.mode='play';else openPause()}else if(e.code==='Enter'&&G.mode==='photo'){snapPhoto();G.mode='play'}else if(e.code==='KeyT'&&S.tutOn){S.tutOn=false;tutShow()}}
 else if(G.mode==='pause'&&e.code==='Escape')resume();
 else if(G.mode==='ui'&&e.code==='Escape'){if(!$('#modal').classList.contains('hide'))H_.closemodal();else if(G.job)closeJob();else if(G.pcOpen)closePC()}});
addEventListener('keyup',e=>K[e.code]=0);
addEventListener('blur',()=>{for(const k in K)K[k]=0});
const hitC=(x,z)=>{if(x<-28||x>28||z>20.5||z<-30)return true;for(const c of COL)if(x>c.a[0]-.35&&x<c.b[0]+.35&&z>c.a[1]-.35&&z<c.b[1]+.35)return true;return false};
function playerMove(dt){
 const ts=1.8*dt;if(K.ArrowLeft)P.yaw+=ts;if(K.ArrowRight)P.yaw-=ts;
 const J=MG.input.joy,f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-J.y,r=(K.KeyD?1:0)-(K.KeyA?1:0)+J.x;
 if(Math.abs(f)>.05||Math.abs(r)>.05){const l=Math.max(1,Math.hypot(f,r)),run=K.ShiftLeft||K.ShiftRight||MG.input.run,sp=(run?5.2:3.2)*(S.need.energy<15?.75:1)*dt/l,s=Math.sin(P.yaw),c=Math.cos(P.yaw),dx=(-s*f+c*r)*sp,dz=(-c*f-s*r)*sp;
  if(HOME)homeStep(dx,dz);else{if(!hitC(P.x+dx,P.z))P.x+=dx;if(!hitC(P.x,P.z+dz))P.z+=dz}P.bob+=dt*(run?11:8);P.dist+=Math.hypot(dx,dz);if(P.dist>3)tutEv('move')}
 if(HOME)homeGround(dt);cam.position.set(P.x,(HOME?HOME.y:0)+1.65+Math.sin(P.bob)*.025,P.z);cam.rotation.set(P.pitch,P.yaw,0,'YXZ')}
/* cutscene */
const CINE=[[0,'cine1'],[4.5,'cine2'],[9,'cine3'],[13.5,'cine4']];let cineT=0;
function startCine(){G.mode='cine';cineT=0;showOv('#menu',0);$('#cine').classList.remove('hide');$('#hud').classList.add('hide');tutShow()}
function cineUpdate(dt){if(TR)return trailerUpdate(dt);cineT+=dt;const u=clamp(cineT/17,0,1),e=u*u*(3-2*u);cam.position.set(lerp(-16,.5,e),1.7+Math.sin(cineT*5)*.03,lerp(8.3,7.4,e));
 cam.lookAt(lerp(-7,0,e),lerp(1.3,2.4,Math.max(0,(u-.35)*1.5)),5.5);let k='cine1';CINE.forEach(c=>{if(cineT>=c[0])k=c[1]});$('#sub').textContent=t(k);if(cineT>=18.5)endCine()}
function endCine(){$('#cine').classList.add('hide');S.up.name='My Garage';S.min=9*60;drawSign();updateSky();startPlay(true)}
$('#skipcine').addEventListener('click',()=>{if(G.mode==='cine')endCine()});
function startNew(){ensureAssets('ld_map',()=>startNew2())}
function startNew2(){S=newState();S.up.name='FOR RENT';tutC=0;audioInit();syncWorld(false);S.min=17.5*60;updateSky();startCine()}
function startPlay(fresh){ensureAssets('ld_map',()=>startPlay2(fresh))}
function startPlay2(fresh){showOv('#menu',0);$('#cine').classList.add('hide');P.x=0;P.z=fresh?4.2:3.6;P.yaw=0;P.pitch=0;setMode('play');hudUpdate()}
function toMenu(){srcStop();if(AC)setOut('off');G.mode='menu';G.job=null;G.pcOpen=false;['#pc','#job','#pause','#modal'].forEach(i=>showOv(i,0));showOv('#menu',1);renderMenu('main');setMode('menu');$('#tut').classList.add('hide')}
/* input API used by the React touch controls (src/TouchControls.jsx) */
function actInteract(){if(G.mode!=='play')return;const a=lookAt(),l=a&&a.label();if(l)a.act()}
function actPhoto(){if(G.mode==='play')G.mode='photo';else if(G.mode==='photo'){snapPhoto();G.mode='play'}}
function actPause(){if(G.mode==='play')openPause();else if(G.mode==='pause')resume()}
MG.input={joy:{x:0,y:0},run:false,touch:false,setTouch(v){this.touch=!!v;document.body.classList.toggle('touch',!!v)},
 look(dx,dy){if(G.mode==='play'||G.mode==='photo'){P.yaw-=dx*.005;P.pitch=clamp(P.pitch-dy*.005,-1.45,1.45)}},interact:actInteract,drop:()=>dropCarry(),photo:actPhoto,pause:actPause};
/* ---- 30 s trailer: open the game with ?trailer=1 (add &lang=ar for Arabic). No button; screen-record it. ---- */
let TR=false;
function startTrailer(){ensureAssets('ld_trailer',()=>startTrailer2())}
function startTrailer2(){S=newState();S.up.name='MODGARAGE';S.tutOn=false;S.lights=['hexled','hexled','hexled','hexled'];S.shelf2=true;S.cleaned=[...Array(16).keys()];S.decor={radio:{id:'radio',tier:2},sofa:true,poster:true,plant:true};S.up.bays=2;S.up.floor=2;S.up.pc=1;S.min=17.6*60;
 S.stock=['tint','ppf','mid','sub','amp','tw','spoiler','trim','wire'].flatMap(id=>[{id,tier:1},{id,tier:2}]);
 S.jobs=[{bay:0,car:'Zephyr RS',color:0xc41e3a,mods:{tint:1,ppf:1,spoiler:1},inst:{},steps:[]},{bay:1,car:'Vesper GT',color:0xf2b705,mods:{tint:1},inst:{},steps:[]}];
 syncWorld(false);audioInit();srcStart('synth');setOut('room');TR=true;cineT=0;G.mode='cine';showOv('#menu',0);$('#cine').classList.remove('hide');$('#hud').classList.add('hide');$('#skipcine').classList.add('hide');$('#tut').classList.add('hide');updateSky()}
function trailerUpdate(dt){cineT+=dt;const T=cineT,L=(a,b,u)=>lerp(a,b,clamp(u,0,1));let cap='';
 if(T<5){cap='tr1';cam.position.set(L(-14,1,T/5),1.8,L(11,8.2,T/5));cam.lookAt(0,2.4,5)}
 else if(T<10){if(!trailerUpdate.a){trailerUpdate.a=1;S.min=18.2*60;updateSky()}cap='tr2';const u=(T-5)/5;cam.position.set(L(0,-1.5,u),1.65,L(4.2,-1,u));cam.lookAt(L(5.5,-4.8,u),L(1.4,1.1,u),L(0,-4.1,u))}
 else if(T<16){cap='tr3';const a=(T-10)*.55;cam.position.set(1+Math.sin(a)*3.6,L(1.2,1.9,(T-10)/6),-.3+Math.cos(a)*3.6);cam.lookAt(1,.9,-.3)}
 else if(T<22){cap='tr4';const u=(T-16)/6;cam.position.set(L(1.2,.25,u),L(1.5,1.15,u),L(-1.8,-3.3,u));cam.lookAt(0,1.1,-4.55)}
 else if(T<26){if(!trailerUpdate.b){trailerUpdate.b=1;S.min=22*60;S.weather=1;updateSky()}cap='tr5';const u=(T-22)/4;cam.position.set(L(1,8,u),1.8,L(9.5,9,u));cam.lookAt(L(8,11,u),1.6,L(0,1,u))}
 let sub=$('#sub');if(T>=26){$('#cine').style.background='#000';sub.style.bottom='38%';sub.innerHTML='<div style="font-size:min(11vw,84px);font-weight:800;letter-spacing:.12em;color:#ff7a1a">MODGARAGE</div><div style="font-size:min(4vw,30px);letter-spacing:.5em;margin-top:14px">COMING SOON</div>';cam.position.set(0,50,0);cam.lookAt(0,0,0)}else sub.textContent=t(cap)}
/* loop */
let last=performance.now(),hT=0,uT=0,sT=0,ambT=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
 updateDoor(dt);updCD(dt);if(WK&&WK.g.visible&&!HOME){WK.mx.update(dt);WK.g.rotation.y=Math.atan2(P.x-WK.g.position.x,P.z-WK.g.position.z)}
 if(G.mode==='cine'){cineUpdate(dt);if(TR){audioFrame(dt,false,S.weather);const rd=E.low*SET.music;cone.position.z=.17+rd*.03*SET.cone}}
 else if(G.mode==='menu'){const a=now/7000;cam.position.set(Math.sin(a)*14,3.2,13+Math.cos(a)*2);cam.lookAt(0,1.6,2)}
 else{
  if(G.mode==='play'||G.mode==='photo')playerMove(dt);
  if(G.mode!=='pause')tickGame(dt);
  holdTick();
  const pr=$('#prompt');if(G.mode==='photo'){pr.textContent=t('photo_hint');pr.classList.remove('hide')}else if(G.mode==='play'){const a=lookAt(),l=a&&a.label();if(l){pr.innerHTML=MG.input.touch?esc(l.replace(/^\[E\] /,'')):l.replace(/^\[E\] /,'<b>E</b>');pr.classList.remove('hide')}else pr.classList.add('hide')}else pr.classList.add('hide');
  if(G.job&&G.jv==='test'&&AC&&outMode==='car'){speakerFrame(G.job,dt);if(srcMode&&HU.vol>.12)G.job.tt+=dt}
  uT+=dt;if(uT>.09){uT=0;if(G.job&&G.jv==='test')updTest()}
  hT+=dt;if(hT>.3){hT=0;hudUpdate()}
  audioFrame(dt,!HOME&&P.z<4.8,S.weather);
  const rd=S.decor.radio&&srcMode&&outMode==='room'?E.low*SET.music:0;cone.position.z=.17+rd*.03*SET.cone;radioG.position.y=.8+rd*.004*SET.cone*Math.sin(now/30);
  trafT-=dt;if(!traffic.userData.v&&trafT<=0){const v=Math.random()<.5?9:-9;traffic.userData.v=v;traffic.position.x=v>0?-60:60;traffic.rotation.y=v>0?Math.PI/2:-Math.PI/2;sfx('pass');if(Math.random()<.3)setTimeout(()=>sfx('honk'),1500);trafT=rnd(8,20)}
  if(traffic.userData.v){traffic.position.x+=traffic.userData.v*dt;if(Math.abs(traffic.position.x)>62)traffic.userData.v=0}
  if(S.weather){const a=rainG2.attributes.position.array;for(let i=0;i<900;i++){a[i*3+1]-=18*dt;if(a[i*3+1]<0)a[i*3+1]=12}rainG2.attributes.position.needsUpdate=true;rain.position.set(cam.position.x,0,cam.position.z)}
 }
 sT+=dt;if(sT>.5){sT=0;updateSky()}
 R.render(scene,cam)}
