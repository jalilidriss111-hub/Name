/* ===== loading screen, asset preload, house interior (map is unloaded while inside) ===== */
Object.assign(I18N.en,{e_sit:'Sit down',soon:'🚌 Coming soon',wk_done:'Your worker finished a task',e_enter:'Enter house',e_exit:'Exit house',ld_map:'Loading the map and models…',ld_house:'Entering the house — unloading the map…',ld_out:'Back to the street — loading the map…',ld_trailer:'Preparing the trailer…',ld_tip:'Tip: sleeping inside the house skips to the next morning'});
Object.assign(I18N.ar,{e_sit:'اجلس',soon:'🚌 قريباً',wk_done:'أنهى العامل مهمة',e_enter:'ادخل المنزل',e_exit:'اخرج من المنزل',ld_map:'جارٍ تحميل الخريطة والمجسمات…',ld_house:'الدخول إلى المنزل — جارٍ تفريغ الخريطة من الذاكرة…',ld_out:'العودة إلى الشارع — جارٍ تحميل الخريطة…',ld_trailer:'جارٍ تجهيز العرض…',ld_tip:'نصيحة: النوم داخل المنزل ينقلك إلى صباح اليوم التالي'});
const LD={show(k,p){$('#loading').classList.remove('hide');$('#ldtxt').textContent=t(k);$('#ldtip').textContent=t('ld_tip');this.set(p||0)},set(p){$('#ldbar').style.width=Math.round(clamp(p,0,1)*100)+'%'},hide(){$('#loading').classList.add('hide')}};
const CAR_URLS=CARDEFS.map(c=>c.glb).filter(Boolean);
const WORLD_URLS=['models/house.glb','models/busstop.glb',...[1,2,3,4,5,6,7].map(i=>'models/bld_b'+i+'.glb'),'models/trash_bags.glb','models/trash_bin.glb','models/shelf.glb','models/pc.glb','models/chair.glb','models/couch.glb','models/spoiler.glb','models/spk_sealed.glb','models/spk_wood.glb',...CAR_URLS];
let ASSETS_READY=false;
function ensureAssets(msg,cb){if(ASSETS_READY){cb();return}if(G.mode!=='cine')setMode('load');LD.show(msg,0);const n=WORLD_URLS.length;let done=0;
 const step=i=>{if(i>=n){loadCity(()=>loadHouseExt(()=>{ASSETS_READY=true;syncWorld(false);LD.set(1);setTimeout(()=>{LD.hide();cb()},150)}));return}
  GLB.pre(WORLD_URLS[i],f=>LD.set((i+f)/(n+1))).then(()=>{LD.set((i+1)/(n+1));step(i+1)})};step(0)}
/* ---- house interior ---- */
function playTrash(){try{const a=new Audio('sfx/trash.mp3');a.volume=.85;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
let WK=null;
function workerSync(){const on=S&&S.up&&S.up.worker;if(!on){if(WK)WK.g.visible=false;return}if(WK){WK.g.visible=true;return}if(WK===false||!THREE.GLTFLoader||HOME)return;WK=false;new THREE.GLTFLoader().load('models/worker.glb',gl=>{const m=gl.scene;m.traverse(o=>{if(o.isMesh)o.frustumCulled=false});const w=fitGLB(m,{h:1.75});w.position.set(3.3,0,-3.4);scene.add(w);const mx=new THREE.AnimationMixer(m);if(gl.animations[0])mx.clipAction(gl.animations[0]).play();WK={g:w,mx}},undefined,()=>{WK=null})}
let HOME=null,SAVED=null;const HK=1.5;
const invis=new THREE.MeshBasicMaterial({visible:false});
function disposeTree(o){o.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material){(Array.isArray(x.material)?x.material:[x.material]).forEach(m=>['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap','alphaMap'].forEach(k=>{if(m[k])m[k].dispose()}))}if(x.shadow&&x.shadow.map){x.shadow.map.dispose();x.shadow.map=null}})}
function enterHouse(){if(G.mode!=='play'||HOME)return;srcStop&&0;setMode('load');LD.show('ld_house',.05);
 setTimeout(()=>{SAVED={ch:scene.children.filter(c=>c!==cam),COL:COL.slice(),IA:IA.slice(),sx:P.x,sz:P.z};
  SAVED.ch.forEach(c=>{scene.remove(c);disposeTree(c)});
  cityG.clear();houseG.children.slice().forEach(c=>{if(c.userData.ext){houseG.remove(c)}});GLB.cache={};ASSETS_READY=false;R.renderLists.dispose();
  COL.length=0;IA.length=0;LD.set(.2);
  new THREE.GLTFLoader().load('models/interior.glb',g=>buildHome(g.scene),x=>{if(x.total)LD.set(.2+.7*x.loaded/x.total)},()=>{LD.hide();exitHouse(true)})},80)}
function buildHome(root){const walls=[],floors=[],W=new THREE.Box3();root.scale.setScalar(HK);scene.add(root);root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)return;const n=o.name||'';o.castShadow=o.receiveShadow=false;const b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3());
  if(/gradini|pavimento/.test(n)){floors.push(o);return}if(/tappeto|Battiscopa|tovaglia|porta|ante|pomelli|maniglie|zampe|corrimano|ringhiera/.test(n))return;if(Math.max(s.x,s.y,s.z)<.25)return;walls.push({a:[b.min.x,b.min.z],b:[b.max.x,b.max.z],y0:b.min.y,y1:b.max.y})});
 scene.add(new THREE.HemisphereLight(0xfff4e0,0x665544,1.1),new THREE.AmbientLight(0xffffff,.5));[[.8,1.9,1.5],[2,1.9,6.3],[.3,4.7,.5],[.5,4.7,3],[2.6,4.7,6]].forEach(([x,y,z])=>{const l=new THREE.PointLight(0xffe2b0,.9,7*HK,1.4);l.position.set(x*HK,y*HK,z*HK);scene.add(l)});
 const ok=(x,z,y)=>!walls.some(w=>w.y1>y+.45&&w.y0<y+.85&&x>w.a[0]-.25&&x<w.b[0]+.25&&z>w.a[1]-.25&&z<w.b[1]+.25);
 let sp=[1.5,-.2],best=1e9;const g0=.13*HK;for(let x=-.8*HK;x<3.8*HK;x+=.2)for(let z=-1*HK;z<4*HK;z+=.2)if(ok(x,z,g0)&&ok(x+.4,z,g0)&&ok(x-.4,z,g0)&&ok(x,z+.4,g0)&&ok(x,z-.4,g0)){const d=Math.hypot(x-1.5*HK,z+.6*HK);if(d<best){best=d;sp=[x,z]}}
 const fb=new THREE.Box3();floors.forEach(f=>fb.expandByObject(f));const X0=fb.min.x-.06,X1=fb.max.x+.06,Z0=fb.min.z-.06,Z1=fb.max.z+.06,wm=new THREE.MeshStandardMaterial({color:0xe6dccb,roughness:.9,side:THREE.DoubleSide}),wl=(cx,cz,w,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,6*HK,d),wm);m.position.set(cx,2.9*HK,cz);scene.add(m)};wl((X0+X1)/2,Z0,X1-X0+.2,.12);wl((X0+X1)/2,Z1,X1-X0+.2,.12);wl(X0,(Z0+Z1)/2,.12,Z1-Z0);wl(X1,(Z0+Z1)/2,.12,Z1-Z0);const rf=new THREE.Mesh(new THREE.BoxGeometry(X1-X0+.2,.15,Z1-Z0+.2),wm);rf.position.set((X0+X1)/2,5.95*HK,(Z0+Z1)/2);scene.add(rf);
 HOME={walls,floors,y:.13*HK,ok,rc:new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,1.4),root};
 const mk=(x,y,z,w,h,d,lbl,act,dist)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w*HK,h*HK,d*HK),invis);m.position.set(x*HK,y*HK,z*HK);scene.add(m);addIA(m,lbl,act,dist||3.5)};
 mk(.3,3.45,-.6,1.9,.7,1.5,()=>'[E] '+t('e_sleep'),sleepNow);mk(-.06,3.3,1.58,.7,.8,.7,()=>'[E] '+t('e_toilet'),()=>amenity('toilet'),3);mk(1.2,3.5,1.58,.8,.9,.7,()=>'[E] '+t('e_wash'),()=>amenity('wash'),3);mk(-.45,3.8,2.4,1,1.7,.7,()=>'[E] '+t('e_shower'),()=>amenity('shower'),3);
 mk(.78,1,7.7,.8,2,.7,()=>'[E] '+t('e_eat'),()=>amenity('eat'),3);mk(2.8,.5,7.2,1.1,1,.6,()=>'[E] '+t('e_coffee'),()=>amenity('coffee'),3);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(.6,.25),new THREE.MeshBasicMaterial({color:0x33ff77}));sg.position.set(sp[0],1.8,Z0+.12);scene.add(sg);addIA(sg,()=>'[E] '+t('e_exit'),()=>exitHouse(),5);
 P.x=sp[0];P.z=sp[1];P.yaw=Math.PI;P.pitch=0;
 LD.set(1);setTimeout(()=>{LD.hide();setMode('play')},200)}
function hasFloor(x,z){const h=HOME;h.rc.ray.origin.set(x,h.y+.6,z);return h.rc.intersectObjects(h.floors,false).length>0}
function homeStep(dx,dz){const h=HOME;if(h.ok(P.x+dx,P.z,h.y)&&hasFloor(P.x+dx,P.z))P.x+=dx;if(h.ok(P.x,P.z+dz,h.y)&&hasFloor(P.x,P.z+dz))P.z+=dz}
function homeGround(dt){const h=HOME;h.rc.ray.origin.set(P.x,h.y+.6,P.z);const r=h.rc.intersectObjects(h.floors,false);h.y=r.length?h.y+(r[0].point.y-h.y)*Math.min(1,14*dt):Math.max(-5,h.y-5*dt)}
function exitHouse(failed){if(!HOME&&!failed)return;setMode('load');LD.show('ld_out',.1);
 setTimeout(()=>{if(HOME){const r=HOME.root;scene.children.filter(c=>c!==cam).forEach(c=>{scene.remove(c);disposeTree(c)});HOME=null}
  SAVED.ch.forEach(c=>scene.add(c));COL.length=0;COL.push(...SAVED.COL);IA.length=0;IA.push(...SAVED.IA);
  P.x=10;P.z=6;P.yaw=Math.PI;P.pitch=0;P.bob=0;LD.set(.4);
  ensureAssets('ld_out',()=>{syncWorld(false);updateSky();setMode('play')})},80)}
