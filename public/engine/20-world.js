/* ===== 3D WORLD ===== */
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(72,1,.05,300);scene.add(cam);scene.fog=new THREE.Fog(0x8fbfee,35,140);
const envMats=[],COL=[],IA=[],dyn=new THREE.Group();scene.add(dyn);
const M=(o,env=.8)=>{const m=new THREE.MeshStandardMaterial(o);m.userData.env=env;envMats.push(m);return m};
const MP=o=>{const m=new THREE.MeshPhysicalMaterial(o);m.userData.env=1;envMats.push(m);return m};
function ctex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const x=new THREE.CanvasTexture(c);x.encoding=THREE.sRGBEncoding;x.anisotropy=4;if(rep){x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(rep[0],rep[1])}return x}
const GLB={cache:{},load(url,cb){if(!THREE.GLTFLoader){console.warn('GLTFLoader missing');return}if(this.cache[url]){cb(this.cache[url].clone());return}new THREE.GLTFLoader().load(url,g=>{this.cache[url]=g.scene;cb(g.scene.clone())},undefined,e=>console.warn('[glb]',url,e))}};
GLB.pre=function(url,prog){return new Promise(res=>{if(!THREE.GLTFLoader||this.cache[url])return res();new THREE.GLTFLoader().load(url,g=>{this.cache[url]=g.scene;res()},x=>{prog&&x.total&&prog(x.loaded/x.total)},()=>res())})};
function fitGLB(m,o){o=o||{};m.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3());const k=o.h?o.h/sz.y:o.w?o.w/sz.x:o.l?o.l/sz.z:1;m.scale.multiplyScalar(k);m.updateMatrixWorld(true);b.setFromObject(m);const c=b.getCenter(new THREE.Vector3());m.position.x-=c.x;m.position.z-=c.z;m.position.y-=b.min.y;const w=new THREE.Group();w.add(m);m.traverse(q=>{if(q.isMesh)q.castShadow=q.receiveShadow=true});return w}
/* withGLB(def,group): if def.glb is set, replaces the group's default meshes with the model (def.scale, def.offset, def.rot) */
function withGLB(def,group){if(!def||!def.glb)return;GLB.load(def.glb,m=>{group.children.slice().forEach(c=>{if(!c.userData.keep)group.remove(c)});m.scale.setScalar(def.scale||1);if(def.offset)m.position.set(def.offset[0],def.offset[1],def.offset[2]);if(def.rot)m.rotation.y=def.rot;m.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});group.add(m)})}
(function(){const es=new THREE.Scene(),sph=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,vertexColors:true})),p=sph.geometry.attributes.position,col=[];
 for(let i=0;i<p.count;i++){const c=new THREE.Color().lerpColors(new THREE.Color(0x303640),new THREE.Color(0xa9c6e8),clamp(p.getY(i)/100+.5,0,1));col.push(c.r,c.g,c.b)}
 sph.geometry.setAttribute('color',new THREE.Float32BufferAttribute(col,3));es.add(sph);
 [[0,30,0,30,1,30],[-20,10,20,4,10,20],[20,10,-20,4,10,20]].forEach(a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]),new THREE.MeshBasicMaterial({color:new THREE.Color(6,6,6)}));m.position.set(a[0],a[1],a[2]);es.add(m)});
 scene.environment=new THREE.PMREMGenerator(R).fromScene(es,.04).texture})();
const concT=ctex(512,512,(g,w,h)=>{g.fillStyle='#6d6e70';g.fillRect(0,0,w,h);for(let i=0;i<7000;i++){const v=ri(70,140);g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(rnd(0,w),rnd(0,h),ri(1,3),ri(1,3))}
 for(let i=0;i<14;i++){const x=rnd(0,w),y=rnd(0,h),gr=g.createRadialGradient(x,y,2,x,y,rnd(20,70));gr.addColorStop(0,'rgba(20,18,15,.55)');gr.addColorStop(1,'rgba(20,18,15,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}},[3,2.5]);
const asphT=ctex(256,256,(g,w,h)=>{g.fillStyle='#2b2d31';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){const v=ri(30,80);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rnd(0,w),rnd(0,h),2,2)}},[20,3]);
const winT=ctex(128,256,(g,w,h)=>{g.fillStyle='#1a1d24';g.fillRect(0,0,w,h);for(let y=8;y<h;y+=24)for(let x=8;x<w;x+=24){g.fillStyle=Math.random()<.6?'#ffd98a':'#2a3040';g.fillRect(x,y,12,14)}},[3,2]);
const floorM=M({map:concT,roughness:.82,color:0x888888},.5),wallM=M({color:0x8d8f94,roughness:.92},.4),darkM=M({color:0x23262b,roughness:.7,metalness:.4}),metalM=M({color:0x9aa1ab,roughness:.45,metalness:.8},1);
function bx(w,h,d,x,y,z,m,col,par){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(par||scene).add(o);if(col)COL.push({a:[x-w/2,z-d/2],b:[x+w/2,z+d/2]});return o}
/* shell */
const fl=new THREE.Mesh(new THREE.PlaneGeometry(12,10),floorM);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);
bx(12.8,3.8,.4,0,1.9,-5.2,wallM,1);bx(.4,3.8,10.4,-6.2,1.9,0,wallM,1);bx(.4,3.8,10.4,6.2,1.9,0,wallM,1);bx(3.8,3.8,.4,-4.4,1.9,5.2,wallM,1);bx(3.8,3.8,.4,4.4,1.9,5.2,wallM,1);bx(5,1.1,.4,0,3.25,5.2,wallM);
bx(12.8,.3,10.4,0,3.95,0,darkM);for(let i=-2;i<=2;i++)bx(.25,.3,10,i*2.5,3.65,0,darkM);
const sideW=M({color:0x9b9da3,roughness:.9},.5);bx(60,.14,3.6,0,-.07,6.8,sideW);bx(80,.1,12.2,0,-.07,14.7,M({map:asphT,roughness:.95},.3));bx(60,.14,3.6,0,-.07,22.6,sideW);
const gnd=new THREE.Mesh(new THREE.PlaneGeometry(500,500),M({color:0x3b4a33,roughness:1},.2));gnd.rotation.x=-Math.PI/2;gnd.position.y=-.12;scene.add(gnd);
for(let x=-30;x<30;x+=4)bx(1.6,.01,.14,x,.0,14.7,M({color:0xdddddd,roughness:.6}));
const winM=M({map:winT,emissiveMap:winT,emissive:0xffffff,emissiveIntensity:0,color:0x888888,roughness:.8},.3);
[[-18,14],[-5,10],[8,16],[22,12],[-30,10],[34,14]].forEach(([x,w],i)=>{const h=12+i*3;bx(w,h,10,x,h/2,29,winM)});
/* lights */
const hemi=new THREE.HemisphereLight(0xbcd7ff,0x40372c,.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1d6,2);sun.castShadow=true;sun.shadow.camera.left=-16;sun.shadow.camera.right=16;sun.shadow.camera.top=16;sun.shadow.camera.bottom=-16;sun.shadow.camera.far=120;sun.shadow.bias=-.0004;scene.add(sun,sun.target);
const moon=new THREE.DirectionalLight(0x6f86c8,0);moon.position.set(-20,30,10);scene.add(moon);
const torch=new THREE.PointLight(0xffe6c0,0,7,1.6);cam.add(torch);
const bayL=new THREE.SpotLight(0xffffff,0,14,.95,.5,1);bayL.position.set(1,3.5,-.3);bayL.target.position.set(1,0,-.3);scene.add(bayL,bayL.target);
const FXP=[[-3,-2],[3,-2],[-3,2.5],[3,2.5]],FX=FXP.map(([x,z])=>{const g=new THREE.Group();g.position.set(x,3.7,z);scene.add(g);
 const tm=new THREE.MeshStandardMaterial({color:0x222222,emissive:0xffffff,emissiveIntensity:0}),shapes={tube:new THREE.Mesh(new THREE.BoxGeometry(1.3,.06,.14),tm),hex:new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.05,6),tm),panel:new THREE.Mesh(new THREE.BoxGeometry(.9,.04,.9),tm)};
 Object.values(shapes).forEach(m=>{m.visible=false;g.add(m)});shapes.tube.visible=true;const l=new THREE.PointLight(0xfff3dd,0,13,1.5);l.position.y=-.3;g.add(l);return{g,tm,shapes,l}});
const contL=new THREE.PointLight(0xffd9a0,0,6,1.6);contL.position.set(10,2.3,0);scene.add(contL);
const contOut=new THREE.PointLight(0xffd9a0,0,10,1.5);contOut.position.set(10,2.8,3.7);scene.add(contOut);
function applyLights(){let n=0;FX.forEach((f,i)=>{const id=S.lights[i],d=id&&ITEM[id]&&ITEM[id].light,on=!!d&&!!S.lightsOn&&!S.fxOff[i];if(on)n++;
 Object.entries(f.shapes).forEach(([k,m])=>m.visible=k===((d&&d.shape in f.shapes)?d.shape:'tube'));
 f.tm.emissive.set(d?(d.emissive!==undefined?d.emissive:d.color):0x000000);f.tm.emissiveIntensity=on?1.6:0;f.l.color.set(d?d.color:0xffffff);f.l.intensity=on?(d.intensity||1.1)*(SET.light===0?.7:1):0});
 bayL.intensity=n?.5+n*.35:0;bayL.castShadow=SET.shadow>0&&SET.light>0;contL.intensity=S.cLight?.9:0;return n}
/* sign */
const signM=new THREE.MeshStandardMaterial({emissive:0xffffff,emissiveIntensity:0,roughness:.5});const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.85),signM);sign.position.set(0,3.35,5.42);scene.add(sign);
const SIGNC=[['#ff7a1a','#111'],['#1e90ff','#fff'],['#d11','#fff'],['#2d2','#111']];
function drawSign(){if(signM.map)signM.map.dispose();const[bg,fg]=SIGNC[S.up.sign];const tx=ctex(512,96,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);g.fillStyle=fg;g.font='bold 52px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(S.up.name.slice(0,22),w/2,h/2+3)});signM.map=tx;signM.emissiveMap=tx;signM.needsUpdate=true}
/* PC desk (model rebuilt from STYLES.pc; supports def.glb) */
const pcG=new THREE.Group();pcG.position.set(-4.8,0,-4.1);scene.add(pcG);COL.push({a:[-5.8,-4.55],b:[-3.8,-3.65]});
const scrM=new THREE.MeshBasicMaterial({color:0x335577});
function buildPC(){const d=sty('pc');pcG.children.slice().forEach(c=>pcG.remove(c));const dm=M({color:d.desk,roughness:.6}),cm=M({color:d.case,roughness:.4,metalness:.5});
 bx(1.8,.06,.8,0,.75,0,dm,0,pcG);[[-.85,-.35],[.85,-.35],[-.85,.35],[.85,.35]].forEach(([x,z])=>bx(.06,.75,.06,x,.375,z,darkM,0,pcG));
 [bx(.8,.48,.05,0,1.2,-.2,darkM,0,pcG),bx(.1,.25,.1,0,.9,-.2,darkM,0,pcG),bx(.3,.6,.5,.7,1.08,-.05,cm,0,pcG)].forEach(o=>o.userData.proc=1);bx(.5,.02,.16,0,.79,.15,darkM,0,pcG);
 if(d.glow){const st=new THREE.Mesh(new THREE.BoxGeometry(.02,.5,.4),new THREE.MeshBasicMaterial({color:d.glow}));st.position.set(.555,1.08,-.05);pcG.add(st);const pl=new THREE.PointLight(d.glow,.5,3);pl.position.set(.7,1.1,.3);pcG.add(pl)}
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(.72,.4),scrM);scr.position.set(0,1.2,-.17);pcG.add(scr);scr.userData.proc=1;
 const ch=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.08,12),darkM);ch.position.set(0,.5,.8);ch.userData.proc=1;pcG.add(ch);bx(.4,.5,.06,0,.8,1.05,darkM,0,pcG).userData.proc=1;if(d.glb)withGLB(d,pcG);else if(S.up.pc===0)GLB.load('models/pc.glb',m=>{pcG.children.slice().forEach(c=>{if(c.isMesh&&c.userData.proc)pcG.remove(c)});const w=fitGLB(m,{w:1});w.position.set(0,.78,-.08);pcG.add(w);const sc=new THREE.Mesh(new THREE.PlaneGeometry(.7,.42),scrM);sc.position.set(-.08,.42,-.115);w.add(sc);GLB.load('models/chair.glb',c=>{const cw=fitGLB(c,{h:1});cw.position.set(0,0,.85);pcG.add(cw)})})}
function drawScreen(){const n=S.offers.length;scrM.map&&scrM.map.dispose();scrM.map=ctex(256,144,(g,w,h)=>{g.fillStyle='#16324f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 20px sans-serif';g.fillText('ModGarage OS',12,30);g.font='16px sans-serif';g.fillStyle=n?'#ffcf5a':'#9bd';g.fillText('✉ '+n,12,64);g.fillStyle='#9bd';g.fillText('$'+Math.round(S.money),12,92)});scrM.color.set(0xffffff);scrM.needsUpdate=true}
/* shelves (frame rebuilt from STYLES.shelf; supports def.glb) */
const SH=[[5.5,-1.5],[5.5,2.2]].map(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const frame=new THREE.Group(),items=new THREE.Group();g.add(frame,items);
 const ghost=new THREE.Mesh(new THREE.BoxGeometry(.95,2,2),new THREE.MeshBasicMaterial({color:0x44aaff,wireframe:true}));ghost.position.y=1;g.add(ghost);COL.push({a:[x-.5,z-1.05],b:[x+.5,z+1.05]});return{g,items,frame,ghost,i}});
function buildShelves(){const d=sty('shelf');SH.forEach(s=>{s.frame.children.slice().forEach(c=>s.frame.remove(c));const fm=M({color:d.frame,roughness:.45,metalness:.8},1),bm=M({color:d.board,roughness:.7});[-1,1].forEach(a=>[-.42,.42].forEach(b=>bx(.05,2.1,.05,b,1.05,a*.97,fm,0,s.frame)));[.08,.7,1.32,1.94].forEach(y=>bx(.95,.04,2,0,y,0,bm,0,s.frame));if(d.glb)withGLB(d,s.frame);else if(S.up.shelf===0)GLB.load('models/shelf.glb',m=>{m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m),z=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());m.position.set(-c.x,-b.min.y,-c.z);const w=new THREE.Group();w.add(m);w.scale.set(2/z.x,2.1/z.y,.95/z.z);w.rotation.y=Math.PI/2;m.traverse(q=>{if(q.isMesh)q.castShadow=q.receiveShadow=true});s.frame.children.slice().forEach(q=>s.frame.remove(q));s.frame.add(w)})})}
const CATC={tools:0x3a6ea5,film:0x7a4fb0,body:0xb04f4f,audio:0xd49a20,room:0x4f9a6a};
function refreshShelves(){SH.forEach(s=>{while(s.items.children.length)s.items.remove(s.items.children[0])});SH[1].g.visible=true;SH[1].ghost.visible=!S.shelf2;
 const slots=[];[0,1].forEach(si=>{if(si===1&&!S.shelf2)return;[.1,.72,1.34].forEach(y=>[-.8,-.4,0,.4,.8].forEach(z=>slots.push([si,y,z])))});
 const grp={};S.stock.forEach(it=>grp[it.id]=(grp[it.id]||0)+1);let k=0;
 Object.keys(grp).forEach(id=>{const n=Math.min(5,Math.ceil(grp[id]/2));for(let j=0;j<n&&k<slots.length;j++,k++){const[si,y,z]=slots[k],m=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.34),M({color:CATC[ITEM[id].cat],roughness:.7}));m.position.set(0,y+.17,z);m.castShadow=true;SH[si].items.add(m)}})}
/* bin / radio table / decor */
const bin=new THREE.Mesh(new THREE.CylinderGeometry(.4,.34,.9,14),M({color:0x1f7a3a,roughness:.6}));bin.position.set(4.6,.45,4.2);scene.add(bin);GLB.load('models/trash_bin.glb',b=>{bin.material.visible=false;const w=fitGLB(b,{h:.95});w.position.set(4.6,0,4.2);scene.add(w)});COL.push({a:[4.2,3.8],b:[5,4.6]});
bx(1.4,.8,.5,0,.4,-4.6,M({color:0x4a3a2a,roughness:.7}),1);
const radioG=new THREE.Group();radioG.position.set(0,.8,-4.55);scene.add(radioG);const radioHit=bx(1.4,.8,.5,0,.4,-4.6,new THREE.MeshBasicMaterial({visible:false}));
const cone=new THREE.Mesh(new THREE.CylinderGeometry(.13,.07,.03,18),M({color:0x1a1a1a,roughness:.9}));cone.rotation.x=Math.PI/2;cone.position.set(0,.26,.17);const dust=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),metalM);dust.position.set(0,.26,.19);
radioG.add(new THREE.Mesh(new THREE.BoxGeometry(.38,.55,.3),M({color:0x15161a,roughness:.5})),cone,dust);radioG.children[0].position.y=.28;radioG.children[0].castShadow=true;radioG.visible=false;
const sofa=new THREE.Group();sofa.position.set(15.6,0,-.5);sofa.rotation.y=-Math.PI/2;GLB.load('models/couch.glb',m=>{sofa.children.slice().forEach(c=>sofa.remove(c));sofa.add(fitGLB(m,{w:2.8}))});scene.add(sofa);const sfM=M({color:0x7a2f2f,roughness:.9});bx(2,.45,.9,0,.25,0,sfM,0,sofa);bx(2,.6,.2,0,.7,-.4,sfM,0,sofa);bx(.2,.5,.9,-.9,.55,0,sfM,0,sofa);bx(.2,.5,.9,.9,.55,0,sfM,0,sofa);
const poster=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1),new THREE.MeshStandardMaterial({map:ctex(256,184,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#ff3d71');gr.addColorStop(1,'#ffb300');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#111';g.font='bold 44px sans-serif';g.textAlign='center';g.fillText('JDM',w/2,90);g.fillText('LEGENDS',w/2,140)}),roughness:.8}));poster.position.set(3,1.9,-4.98);scene.add(poster);
const plant=new THREE.Group();plant.position.set(4.6,0,-4.3);scene.add(plant);bx(.4,.4,.4,0,.2,0,M({color:0x884422}),0,plant);const lf=new THREE.Mesh(new THREE.SphereGeometry(.4,10,8),M({color:0x2f8f3a,roughness:.9}));lf.position.y=.8;lf.scale.y=1.3;plant.add(lf);
/* street props */
const lampM=M({color:0x333,metalness:.5}),LAMPS=[];[-10,10].forEach(x=>{bx(.12,5,.12,x,2.5,8.4,lampM);const l=new THREE.PointLight(0xffd9a0,0,22,1.4);l.position.set(x,5,8.4);scene.add(l);LAMPS.push(l);const b=new THREE.Mesh(new THREE.SphereGeometry(.2),new THREE.MeshBasicMaterial({color:0xffe0a0}));b.position.copy(l.position);scene.add(b)});
const delM=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.9),new THREE.MeshBasicMaterial({color:0xffcc00,transparent:true,opacity:.35}));delM.rotation.x=-Math.PI/2;delM.position.set(3.6,.02,6.6);scene.add(delM);
const starG=new THREE.BufferGeometry(),sp=[];for(let i=0;i<500;i++){const a=rnd(0,6.28),b=rnd(.1,1.4),r=200;sp.push(Math.cos(a)*Math.cos(b)*r,Math.sin(b)*r,Math.sin(a)*Math.cos(b)*r)}starG.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
const stars=new THREE.Points(starG,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));scene.add(stars);
const rainG2=new THREE.BufferGeometry(),rp=new Float32Array(900*3);for(let i=0;i<900;i++){rp[i*3]=rnd(-14,14);rp[i*3+1]=rnd(0,12);rp[i*3+2]=rnd(-14,14)}rainG2.setAttribute('position',new THREE.BufferAttribute(rp,3));
const rain=new THREE.Points(rainG2,new THREE.PointsMaterial({color:0xaaccee,size:1.5,sizeAttenuation:false,transparent:true,opacity:.5}));rain.visible=false;rain.frustumCulled=false;scene.add(rain);
/* car */
function makeCar(color,def){def=def||{};const g=new THREE.Group(),U=g.userData,paint=MP({color,metalness:.55,roughness:.28,clearcoat:1,clearcoatRoughness:.08});U.paint=paint;
 const sh=new THREE.Shape();(def.profile||[[-2.1,.3],[-2.1,.78],[-1.65,.88],[-.95,.95],[-.55,1.38],[.7,1.4],[1.25,.97],[2,.84],[2.1,.62],[2.1,.3]]).forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
 const geo=new THREE.ExtrudeGeometry(sh,{depth:def.width||1.7,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:3,curveSegments:6});geo.translate(0,0,-(def.width||1.7)/2);
 const body=new THREE.Mesh(geo,paint);body.rotation.y=-Math.PI/2;body.castShadow=body.receiveShadow=true;g.add(body);
 const gl=MP({color:0x1b2733,metalness:0,roughness:.05,transparent:true,opacity:.32,clearcoat:1});U.glass=gl;
 [-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.02,.34,1.05),gl);w.position.set(s*.95,1.16,.05);g.add(w)});
 const ws=new THREE.Mesh(new THREE.BoxGeometry(1.5,.03,.7),gl);ws.position.set(0,1.19,.98);ws.rotation.x=.66;g.add(ws);const rw=new THREE.Mesh(new THREE.BoxGeometry(1.5,.03,.6),gl);rw.position.set(0,1.17,-.76);rw.rotation.x=-.82;g.add(rw);
 const tire=M({color:0x111,roughness:.9}),rim=M({color:0xc9ced6,metalness:.9,roughness:.25},1);
 [[-.88,1.3],[.88,1.3],[-.88,-1.3],[.88,-1.3]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.24,20),tire);w.rotation.z=Math.PI/2;w.position.set(x,.33,z);w.castShadow=true;const r=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.26,12),rim);r.rotation.z=Math.PI/2;r.position.copy(w.position);g.add(w,r)});
 const hl=new THREE.MeshStandardMaterial({color:0xfff8e0,emissive:0xfff8e0,emissiveIntensity:.8}),tl=new THREE.MeshStandardMaterial({color:0x880000,emissive:0xff1111,emissiveIntensity:.7});
 [-1,1].forEach(s=>{const a=new THREE.Mesh(new THREE.BoxGeometry(.32,.1,.05),hl);a.position.set(s*.6,.68,2.12);const b=new THREE.Mesh(new THREE.BoxGeometry(.32,.1,.05),tl);b.position.set(s*.6,.7,-2.12);g.add(a,b)});
 const sp=new THREE.Group();sp.add(new THREE.Mesh(new THREE.BoxGeometry(1.6,.05,.32),darkM));[-.6,.6].forEach(x=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.05,.2,.1),darkM);p.position.set(x,-.1,0);sp.add(p)});sp.position.set(0,1.0,-1.95);sp.visible=false;g.add(sp);U.spoiler=sp;if(def.glb)carGLB(def,g);else withGLB(def,g);return g}
function carGLB(def,g){const U=g.userData;GLB.load(def.glb,m=>{g.children.slice().forEach(c=>{if(c!==U.spoiler)g.remove(c)});m.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;const n=((o.material&&o.material.name)||'').toLowerCase();if(n.indexOf('body')>=0)o.material=U.paint;else if(n.indexOf('glass')>=0)o.material=U.glass});if(def.flip)m.rotation.y=Math.PI;m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m);g.add(m);U.spoiler.position.set(0,b.max.y*.82,b.min.z+.32);U.noSpoiler=!!def.noSpoiler;if(def.noSpoiler){U.spoiler.children.slice().forEach(c=>U.spoiler.remove(c));return}GLB.load('models/spoiler.glb',s=>{U.spoiler.children.slice().forEach(c=>U.spoiler.remove(c));const w=fitGLB(s,{w:(b.max.x-b.min.x)*.78});U.spoiler.add(w)})})}
function applyCarMods(g,job){const U=g.userData,m=job.mods||{};U.glass.opacity=m.tint?.82:.32;U.glass.color.set(m.tint?0x05080b:0x1b2733);U.paint.clearcoatRoughness=m.ppf?0:.08;U.paint.roughness=m.ppf?.14:.28;U.spoiler.visible=!!m.spoiler}
const BAY=[{x:1,z:-.3},{x:-3.2,z:-.3}];
/* traffic */
const traffic=makeCar(0x884400);traffic.position.set(-60,0,12.8);traffic.rotation.y=Math.PI/2;scene.add(traffic);let trafT=8;
[[-9,10.6,0x2255aa],[7,10.4,0xaaaaaa]].forEach(([x,z,c])=>{const p=makeCar(c);p.position.set(x,0,z);p.rotation.y=Math.PI/2;scene.add(p)});
/* interactables */
const ray=new THREE.Raycaster();let CARRY=null;
function addIA(root,label,act,dist=3){const e={root,label,act,dist};IA.push(e);return e}
function rmIA(e){const i=IA.indexOf(e);if(i>=0)IA.splice(i,1)}
function lookAt(){ray.setFromCamera({x:0,y:0},cam);ray.far=8;const hits=ray.intersectObjects(IA.map(e=>e.root),true);for(const h of hits){let o=h.object;while(o){const e=IA.find(x=>x.root===o);if(e){if(h.distance<=e.dist)return e;break}o=o.parent}}return null}
const clean=()=>clamp(1-(16-S.cleaned.length+S.xtrash)/20,0,1);
const stockN=id=>S.stock.filter(i=>i.id===id).length;
function takeStock(id,tier){const i=S.stock.findIndex(x=>x.id===id&&(tier===undefined||x.tier===tier));if(i<0)return null;return S.stock.splice(i,1)[0]}
function setCarry(c){CARRY=c;$('#carry').textContent=c?(c.type==='box'?'📦':'🗑')+'  [Q]':''}
const hid=(o,k,v)=>{Object.defineProperty(o,k,{value:v,writable:true,enumerable:false,configurable:true});return v};
function pickUp(type,obj,data,e){if(CARRY){toast(t('e_empty'),'bad');return}rmIA(e);dyn.remove(obj);cam.add(obj);obj.position.set(.32,-.34,-.75);obj.rotation.set(0,.5,0);obj.scale.setScalar(.65);setCarry({type,obj,data});if(type==='trash')playTrash();else sfx('tick')}
function dropCarry(){if(!CARRY)return;const{type,obj,data}=CARRY;cam.remove(obj);const d=new THREE.Vector3();cam.getWorldDirection(d);obj.scale.setScalar(1);obj.position.set(clamp(cam.position.x+d.x*1.2,-5.6,5.6),type==='box'?.2:.1,clamp(cam.position.z+d.z*1.2,-4.6,12));obj.rotation.set(0,rnd(0,6),0);dyn.add(obj);setCarry(null);type==='box'?regBox(obj,data):regTrash(obj,data)}
function consumeCarry(){const o=CARRY.obj;cam.remove(o);setCarry(null)}
/* trash */
const trMat=[M({color:0x8a6a45,roughness:.9}),M({color:0x2a5a8a,roughness:.3}),M({color:0x111,roughness:.8}),M({color:0x222,roughness:.95}),M({color:0xaaa,roughness:.4,metalness:.6})];
function trashMesh(k){const m=[()=>new THREE.BoxGeometry(.5,.3,.4),()=>new THREE.CylinderGeometry(.06,.06,.25,8),()=>new THREE.TorusGeometry(.28,.1,8,16),()=>new THREE.SphereGeometry(.22,8,6),()=>new THREE.CylinderGeometry(.05,.05,.12,8)][k%5]();const o=new THREE.Mesh(m,trMat[k%5]);o.castShadow=true;if(k%5===2){o.rotation.x=Math.PI/2}const g=new THREE.Group();o.position.y=k%5===2?.12:.15;g.add(o);if(k%5===0||k%5===3)GLB.load('models/trash_bags.glb',b=>{g.remove(o);const w=fitGLB(b,{h:.55});w.rotation.y=k;g.add(w)});return g}
function regTrash(obj,data){data.e=addIA(obj,()=>'['+'E] '+t('e_pick'),()=>pickUp('trash',obj,data,data.e),2.8)}
function spawnTrash(idx,x,z,k){const g=trashMesh(k);g.position.set(x,0,z);g.rotation.y=rnd(0,6);dyn.add(g);regTrash(g,{idx});return g}
const TRR=seeded(1337),TRS=[];for(let i=0;i<16;i++){let x,z;do{x=(TRR()-.5)*10.6;z=(TRR()-.5)*8.6}while(Math.abs(x-BAY[0].x)<1.2&&Math.abs(z-BAY[0].z)<2.6||x<-3.5&&z<-3||x>4.4);TRS.push([x,z])}
function spawnExtraTrash(){const x=rnd(-5,3),z=rnd(-4,4);spawnTrash(-1,x,z,0)}
/* boxes */
const DEL=[3.6,6.6];
function boxMesh(){const g=new THREE.Group(),m=M({color:0xb98a5a,roughness:.85});const b=new THREE.Mesh(new THREE.BoxGeometry(.6,.36,.45),m);b.position.y=.18;b.castShadow=true;g.add(b);
 const tp=new THREE.Mesh(new THREE.BoxGeometry(.08,.01,.46),M({color:0xd9c9a0}));tp.position.y=.365;g.add(tp);g.userData.top=tp;
 g.userData.fl=[-1,1].map(s=>{const f=new THREE.Mesh(new THREE.BoxGeometry(.3,.01,.45),m);f.position.set(s*.15,.37,0);g.add(f);return f});return g}
function setBoxOpen(g,o){g.userData.top.visible=!o;g.userData.fl.forEach((f,i)=>{const k=i?1:-1;f.rotation.z=o?-k*1.1:0;f.position.set(k*(o?.34:.15),o?.46:.37,0)})}
function regBox(obj,box){hid(box,'e',null);hid(box,'o',obj);box.e=addIA(obj,()=>'[E] '+(box.opened?t('e_pick'):t('e_open')),()=>{if(!box.opened){box.opened=true;setBoxOpen(obj,true);sfx('box');toast('📦 '+box.items.map(i=>nm(i)).join(', '))}else pickUp('box',obj,box,box.e)},2.8)}
function spawnBox(box,i){const g=boxMesh();const k=i??S.boxes.indexOf(box);g.position.set(DEL[0]+(k%3-1)*.75,0,DEL[1]+(Math.floor(k/3)-.4)*.65);g.rotation.y=rnd(-.3,.3);setBoxOpen(g,box.opened);dyn.add(g);regBox(g,box)}
function stockItems(box){S.boxes=S.boxes.filter(b=>b!==box);box.items.forEach(i=>{if(i.id==='tools')S.tools=true;else if(ITEM[i.id].cat==='room'&&i.id!=='radio'){S.decor[i.id]=true}else S.stock.push({id:i.id,tier:i.tier})})}
function unloadBox(box){stockItems(box);consumeCarry();sfx('box');spawnExtraTrash();S.xtrash++;syncWorld(true);toast('✔ '+box.items.length+' '+t('stock'),'ok');tutEv('shelf')}
/* sync */
const carMesh=[null,null];let carCols=[null,null];
function removeCols(){carCols.forEach(c=>{const i=COL.indexOf(c);if(i>=0)COL.splice(i,1)});carCols=[null,null]}
function radioModel(){const r=S.decor.radio,tr=r?(r.tier|0):-1;if(radioG.userData.tr===tr||tr<0)return;radioG.userData.tr=tr;const wood=tr>=2;GLB.load(wood?'models/spk_wood.glb':'models/spk_sealed.glb',m=>{(radioG.userData.m||[]).forEach(o=>radioG.remove(o));const w=fitGLB(m,{h:wood?.6:.5});if(wood)w.rotation.y=Math.PI;radioG.add(w);radioG.userData.m=[w];radioG.children[0].visible=false;cone.visible=false;dust.visible=false})}
function syncWorld(soft){radioModel();if(typeof workerSync==='function')workerSync();
 if(!soft){applyStyles();dyn.children.slice().forEach(o=>dyn.remove(o));IA.length=0;IA.push(...STATIC_IA);removeCols();carMesh.fill(null);
  TRS.forEach(([x,z],i)=>{if(!S.cleaned.includes(i))spawnTrash(i,x,z,i)});for(let i=0;i<S.xtrash;i++)spawnExtraTrash();S.boxes.forEach((b,i)=>spawnBox(b,i));
  S.jobs.forEach(j=>{if(j.bay>=0&&j.bay<S.up.bays)spawnCar(j)})}
 refreshShelves();applyLights();poster.visible=!!S.decor.poster;plant.visible=!!S.decor.plant;sofa.visible=!!S.decor.sofa;radioG.visible=!!S.decor.radio;
 tintFloor();syncDecorMods();drawSign();drawScreen();SH[1].ghost.visible=!S.shelf2;roomApply();bayGhost.visible=S.up.bays<2}
function spawnCar(j){const b=BAY[j.bay],g=makeCar(j.color,CARDEFS.find(c=>c.name===j.car));g.position.set(b.x,0,b.z);applyCarMods(g,j);dyn.add(g);carMesh[j.bay]=g;carCols[j.bay]={a:[b.x-1.2,b.z-2.4],b:[b.x+1.2,b.z+2.4]};COL.push(carCols[j.bay]);
 const e=addIA(g,()=>'[E] '+t('e_car')+' — '+j.car,()=>CARRY&&CARRY.type==='box'?unloadBox(CARRY.data):openJob(j),4);hid(j,'e',e);return g}
function removeCar(j){const g=carMesh[j.bay];if(g){dyn.remove(g);carMesh[j.bay]=null}if(carCols[j.bay]){const i=COL.indexOf(carCols[j.bay]);if(i>=0)COL.splice(i,1);carCols[j.bay]=null}if(j.e)rmIA(j.e)}
const bayGhost=new THREE.Mesh(new THREE.PlaneGeometry(2.4,4.8),new THREE.MeshBasicMaterial({color:0xffaa00,transparent:true,opacity:.18}));bayGhost.rotation.x=-Math.PI/2;bayGhost.position.set(BAY[1].x,.02,BAY[1].z);scene.add(bayGhost);
/* static interactables */
const STATIC_IA=[];const sIA=(r,l,a,d)=>{const e=addIA(r,l,a,d);STATIC_IA.push(e);return e};
sIA(pcG,()=>'[E] '+t('e_use'),()=>openPC(),3.4);
SH.forEach((s,i)=>sIA(s.g,()=>{if(i===1&&!S.shelf2)return'[E] '+t('e_kit')+(stockN('shelfkit')?'':' ('+nm('shelfkit')+')');return CARRY&&CARRY.type==='box'?'[E] '+t('e_place'):'['+'E] '+t('e_shelf')+': '+S.stock.length},()=>{
 if(i===1&&!S.shelf2){if(takeStock('shelfkit')){S.shelf2=true;sfx('ratchet');syncWorld(true);toast('✔','ok')}else toast(t('need_part',nm('shelfkit')),'bad');return}
 if(CARRY&&CARRY.type==='box')unloadBox(CARRY.data);else{const g={};S.stock.forEach(x=>g[nm(x)]=(g[nm(x)]||0)+1);toast(S.stock.length?Object.entries(g).map(([k,v])=>k+' ×'+v).join(' · '):t('nostock'))}},3.6));
sIA(bin,()=>CARRY&&CARRY.type==='trash'?'[E] '+t('e_trash'):null,()=>{const d=CARRY.data;if(d.idx>=0)S.cleaned.push(d.idx);else S.xtrash=Math.max(0,S.xtrash-1);consumeCarry();playTrash();syncWorld(true);tutEv('trash')},3);
FX.forEach((f,i)=>sIA(f.g,()=>{const k=S.stock.findIndex(x=>ITEM[x.id].light&&x.id!==S.lights[i]),any=S.stock.some(x=>ITEM[x.id].light);if(k>=0||(!S.lights[i]&&any))return'[E] '+t(S.lights[i]?'e_swap':'e_led');return S.lights[i]?'[E] '+t(S.fxOff[i]?'e_on':'e_off'):'[E] '+t('e_led')+' ('+t('need_light')+')'},()=>{
 let k=S.stock.findIndex(x=>ITEM[x.id].light&&x.id!==S.lights[i]);if(k<0&&!S.lights[i])k=S.stock.findIndex(x=>ITEM[x.id].light);
 if(k>=0){const it=S.stock.splice(k,1)[0],old=S.lights[i];if(old)S.stock.push({id:old,tier:1});S.lights[i]=it.id;S.fxOff[i]=0;sfx('ratchet');syncWorld(true);tutEv('led')}
 else if(S.lights[i]){S.fxOff[i]=S.fxOff[i]?0:1;sfx('switch');syncWorld(true)}else toast(t('need_part',nm('led')),'bad')},6));
sIA(radioHit,()=>S.decor.radio?(stockN('radio')?'[E] '+t('e_radio'):'[E] '+t('e_radio2')+' ('+(srcMode?'■':'▶')+')'):(stockN('radio')?'[E] '+t('e_radio'):null),()=>{
 if(stockN('radio')){const old=S.decor.radio,n=takeStock('radio');S.decor.radio=n;if(old)S.stock.push(old);syncWorld(true);sfx('ratchet');return}
 if(srcMode){srcStop();setOut('off')}else{srcStart(S.music);setOut('room')}},3.4);

/* ---- STYLES -> materials ---- */
const plankT=ctex(256,256,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=`hsl(30,${35+ri(0,10)}%,${32+ri(0,10)}%)`;g.fillRect(0,i*32,w,31)}},[4,3]),texCache={};
const loadTex=(u,rep)=>texCache[u]||(texCache[u]=(()=>{const x=new THREE.TextureLoader().load(u);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(...(rep||[3,3]));x.encoding=THREE.sRGBEncoding;return x})());
const pickMap=(m,rep)=>!m?null:m==='concrete'?concT:m==='planks'?plankT:loadTex(m,rep);
function tintFloor(){const f=sty('floor');floorM.color.set(f.color!==undefined?f.color:0xffffff).multiplyScalar(.55+.45*clean())}
function applyStyles(){const f=sty('floor'),w=sty('wall');floorM.map=pickMap(f.map,f.repeat);floorM.roughness=f.rough!==undefined?f.rough:.82;floorM.metalness=f.metal||0;floorM.needsUpdate=true;tintFloor();
 wallM.color.set(w.color!==undefined?w.color:0xffffff);wallM.map=w.map?pickMap(w.map,w.repeat):null;wallM.needsUpdate=true;doorM.color.set(sty('door').color);contM.color.set(sty('container').color);buildShelves();buildPC();refreshShelves();drawScreen();MG.emit('styles')}
/* ---- mod-added decor items (item.decor = {box,color,pos,ry,glb,build}) ---- */
const DEC={};function syncDecorMods(){ITEMS.forEach(it=>{if(!it.decor||['sofa','poster','plant'].includes(it.id))return;let g=DEC[it.id];const on=!!S.decor[it.id];if(!g&&on){const d=it.decor,b=d.box||[.6,.6,.6];if(d.build)g=d.build(THREE,M);else{g=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(b[0],b[1],b[2]),M({color:d.color!==undefined?d.color:0x888888,roughness:.7}));m.position.y=b[1]/2;m.castShadow=true;g.add(m)}const p=d.pos||[0,0,0];g.position.set(p[0],p[1]||0,p[2]);g.rotation.y=d.ry||0;scene.add(g);DEC[it.id]=g;withGLB(d,g)}if(g)g.visible=on})}
/* ---- garage door (roll-up) + wall switches ---- */
const doorG=new THREE.Group();doorG.position.set(0,2.7,5.2);scene.add(doorG);
const doorM=M({color:0x8a8f98,roughness:.5,metalness:.6,map:ctex(64,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#0003';for(let y=0;y<h;y+=32)g.fillRect(0,y,w,4)})},.8);
const slab=new THREE.Mesh(new THREE.BoxGeometry(5,2.7,.1),doorM);slab.position.y=-1.35;slab.castShadow=slab.receiveShadow=true;doorG.add(slab);
let doorO=1;const doorCol={a:[-2.5,5.0],b:[2.5,5.4]};
function updateDoor(dt){doorO+=clamp((S.door?1:0)-doorO,-dt*.8,dt*.8);doorG.scale.y=lerp(1,.05,doorO);const closed=doorO<.55,i=COL.indexOf(doorCol);if(closed&&i<0)COL.push(doorCol);if(!closed&&i>=0)COL.splice(i,1)}
function toggleDoor(){if(S.door&&Math.abs(cam.position.x)<3&&cam.position.z>4.3&&cam.position.z<6.2){toast(t('door_block'),'bad');return}S.door=S.door?0:1;sfx('door');MG.emit('door',S.door)}
const plate=(x,y,z,m)=>{const p=bx(.14,.2,.05,x,y,z,darkM);const d=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.02),new THREE.MeshBasicMaterial({color:0x33ff77}));d.position.set(x,y,z+(z>5.2?.03:-.03));scene.add(d);return p};
const doorLbl=()=>'[E] '+t(S.door?'door_close':'door_open');
sIA(slab,doorLbl,toggleDoor,5);sIA(plate(3,1.2,4.97),doorLbl,toggleDoor,3.5);sIA(plate(3,1.2,5.45),doorLbl,toggleDoor,3.5);
sIA(plate(-2.9,1.3,4.97),()=>'[E] '+t(S.lightsOn?'e_lightsoff':'e_lightson'),()=>{S.lightsOn=S.lightsOn?0:1;sfx('switch');syncWorld(true)},3.5);
/* ---- house (replaces the old container) ---- */
const contM=M({color:0x2f5b8a,roughness:.5},.9);
bx(8,.1,10,10.6,-.05,0,M({color:0x6b665d,roughness:1},.3));
const houseG=new THREE.Group();houseG.position.set(10,0,0);scene.add(houseG);
const houseBox=bx(5,3.6,8,0,1.8,0,M({color:0xb9a98f,roughness:.8}),0,houseG);const houseCol={a:[7.4,-4.2],b:[12.6,3.3]};COL.push(houseCol);
function loadHouseExt(cb){GLB.load('models/house.glb',m=>{if(houseBox.parent)houseG.remove(houseBox);const w=fitGLB(m,{l:8});w.rotation.y=Math.PI;houseG.add(w);w.userData.ext=1;cb&&cb()})}
const cityG=new THREE.Group();scene.add(cityG);let cityCols=[];
function loadCity(cb){cityG.clear();cityCols.forEach(c=>{const i=COL.indexOf(c);if(i>=0)COL.splice(i,1)});cityCols=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const P_=[[-22,24.5,Math.PI],[-9,24.5,Math.PI],[5,24.5,Math.PI],[20,24.5,Math.PI],[-10,-12,0],[4,-12,0],[17,-12,0],[-16.5,-3,Math.PI/2],[24,-6,-Math.PI/2]];let n=0;
 const next=()=>{if(n>=P_.length){GLB.load('models/busstop.glb',m=>{const w=fitGLB(m,{l:4.2});w.rotation.y=-Math.PI/2;w.position.set(12.8,0,7.4);cityG.add(w);const c={a:[11.2,6.8],b:[14.4,8]};COL.push(c);cityCols.push(c);cb&&cb()});return}
  const [x,z,yaw]=P_[n++];const k=1+Math.floor(rn()*7);GLB.load('models/bld_b'+k+'.glb',m=>{const w=fitGLB(m,{});w.scale.setScalar(2.2);w.position.set(x+(rn()-.5)*3,0,z+(rn()-.5)*1.5);w.rotation.y=yaw;cityG.add(w);w.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(w);const c={a:[b.min.x,b.min.z],b:[b.max.x,b.max.z]};COL.push(c);cityCols.push(c);next()})};
 next()}
const busTrig=new THREE.Mesh(new THREE.BoxGeometry(3.4,1.8,1.4),new THREE.MeshBasicMaterial({visible:false}));busTrig.position.set(12.8,.9,7.4);scene.add(busTrig);
sIA(busTrig,()=>'[E] '+t('e_sit'),()=>{toast(t('soon'),'ok')},4);
const houseTrig=new THREE.Mesh(new THREE.BoxGeometry(1.8,2.2,1),new THREE.MeshBasicMaterial({visible:false}));houseTrig.position.set(10,1.1,4.4);scene.add(houseTrig);
sIA(houseTrig,()=>'[E] '+t('e_enter'),()=>enterHouse(),4.5);
function updCD(){}
/* sky */
function updateSky(){const a=(S.min/1440-.25)*Math.PI*2,el=Math.sin(a),d=clamp(el*2+.3,0,1),rn=S.weather?1:0,dusk=clamp(1-Math.abs(el)*4,0,1)*(1-rn*.6);
 const c=new THREE.Color(0x05070f).lerp(new THREE.Color(rn?0x8a97a5:0x8fbfee),d).lerp(new THREE.Color(0xff8a50),dusk*.55);scene.background=c;scene.fog.color.copy(c);
 sun.position.set(Math.cos(a)*40,Math.max(el,.04)*40+4,14);sun.target.position.set(0,0,0);sun.intensity=d*(rn?1:2.3);moon.intensity=(1-d)*.28;
 hemi.intensity=.05+d*(rn?.55:.75);hemi.color.set(d>.3?0xbcd7ff:0x4b5a88);const ev=.12+.88*d;envMats.forEach(m=>m.envMapIntensity=ev*m.userData.env);
 winM.emissiveIntensity=(1-d)*1.1;signM.emissiveIntensity=(1-d)*.9+.15;LAMPS.forEach(l=>l.intensity=(1-d)*1.4);torch.intensity=(1-d)*.28;contOut.intensity=(1-d)*.9;stars.material.opacity=clamp(1-d*1.6,0,1)*(1-rn);stars.position.copy(cam.position);rain.visible=!!rn;R.toneMappingExposure=1.05}
function applyGfx(){R.setPixelRatio(clamp(Math.min(devicePixelRatio||1,1.5)*SET.res,.4,2));R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
 const sz=SET.shadow===2?2048:1024;sun.castShadow=SET.shadow>0;if(sun.shadow.mapSize.x!==sz){sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}applyLights()}
addEventListener('resize',applyGfx);
