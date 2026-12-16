/* ===== AUDIO ENGINE + SPEAKER SIM ===== */
let AC=null,bus,an,anData,carIn,sfxG,noiseBuf,eq={},room={},zones={},ambG,rainG,synth=null,aud=null,audSrc=null,srcMode=null,outMode='off';
const ZN=['FL','FR','RL','RR','SUB'],E={low:0,mid:0,high:0},HU={vol:.35,bass:0,mid:0,tr:0,bal:0,fad:0};
const curve=a=>{const c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/255*2-1;c[i]=Math.tanh(x*(1+a))/Math.tanh(1+a)}return c};
const CDIST=curve(5);
const bq=(type,f,q=1,g=0)=>{const b=AC.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b};
function audioInit(){
 if(AC)return;AC=new(window.AudioContext||window.webkitAudioContext)();
 noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 sfxG=AC.createGain();sfxG.connect(AC.destination);
 bus=AC.createGain();an=AC.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=.55;anData=new Uint8Array(an.frequencyBinCount);bus.connect(an);
 eq.l=bq('lowshelf',120);eq.m=bq('peaking',1200,.8);eq.h=bq('highshelf',6000);carIn=AC.createGain();carIn.gain.value=0;
 bus.connect(eq.l);eq.l.connect(eq.m);eq.m.connect(eq.h);eq.h.connect(carIn);
 ZN.forEach((z,i)=>{const o={inp:AC.createGain(),pan:AC.createStereoPanner()};o.pan.pan.value=[-.7,.7,-.4,.4,0][i];
  const mk=(f,type)=>{const lp=bq(type,f),ws=AC.createWaveShaper(),g=AC.createGain();o.inp.connect(lp);lp.connect(ws);ws.connect(g);g.connect(o.pan);return{lp,ws,g}};
  o.main=mk(z==='SUB'?110:7000,'lowpass');o.tw=mk(4000,'highpass');o.main.g.gain.value=o.tw.g.gain.value=0;o.pan.connect(AC.destination);carIn.connect(o.inp);zones[z]=o});
 room.lp=bq('lowpass',2000);room.sh=bq('lowshelf',150);room.ws=AC.createWaveShaper();room.g=AC.createGain();room.g.gain.value=0;
 bus.connect(room.lp);room.lp.connect(room.sh);room.sh.connect(room.ws);room.ws.connect(room.g);room.g.connect(AC.destination);
 // ambience
 const nl=(f,type)=>{const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=bq(type,f),g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start();return g};
 ambG=nl(420,'bandpass');rainG=nl(6000,'highpass');roomApply();
}
function roomApply(){if(!AC)return;const r=S.decor.radio,ti=r?r.tier:-1;room.lp.frequency.value=r?[2800,6500,16000][ti]:1600;room.sh.gain.value=r?[0,3,6][ti]:-6;room.ws.curve=ti===0?CDIST:null;}
function setOut(m){if(!AC)return;outMode=m;const n=AC.currentTime;room.g.gain.setTargetAtTime(m==='room'?SET.music*(S.decor.radio?[.7,1,1.15][S.decor.radio.tier]:.35):0,n,.1);huApply()}
function huApply(){if(!AC)return;const n=AC.currentTime;eq.l.gain.setTargetAtTime(HU.bass,n,.05);eq.m.gain.setTargetAtTime(HU.mid,n,.05);eq.h.gain.setTargetAtTime(HU.tr,n,.05);carIn.gain.setTargetAtTime(outMode==='car'?HU.vol*HU.vol*1.4*(.4+SET.music*.8):0,n,.05)}
function srcStop(){if(synth){clearInterval(synth);synth=null}if(aud)aud.pause();srcMode=null}
function srcStart(mode){audioInit();AC.resume();srcStop();if(mode==='file'&&aud&&aud.src){aud.play().catch(()=>{});srcMode='file';return}startSynth();srcMode='synth'}
function loadFile(f){audioInit();if(!aud){aud=new Audio();aud.loop=true;audSrc=AC.createMediaElementSource(aud);audSrc.connect(bus)}aud.src=URL.createObjectURL(f);S.music='file';srcStart('file')}
function startSynth(){
 const sp=60/100/4;let step=0,next=AC.currentTime+.08;const lead=[220,261.6,329.6,392,329.6,261.6,246.9,196],bp=[1,0,0,1,0,1,0,0,1,0,0,1,0,0,1,0];
 const tn=(f,t0,d,ty,v,cut)=>{const o=AC.createOscillator(),g=AC.createGain(),fl=bq('lowpass',cut);o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(fl);fl.connect(g);g.connect(bus);o.start(t0);o.stop(t0+d+.02)};
 const sched=(s,t0)=>{
  if(s%4===0){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t0);o.frequency.exponentialRampToValueAtTime(40,t0+.14);g.gain.setValueAtTime(.95,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.4);o.connect(g);g.connect(bus);o.start(t0);o.stop(t0+.42)}
  if(bp[s%16]){const r=((s>>4)&1)?43.65:55,f=s%16===14?r*1.5:r;tn(f,t0,sp*3.2,'sawtooth',.35,170);tn(f,t0,sp*3.2,'sine',.55,200)}
  if(s%2===1){const n=AC.createBufferSource(),g=AC.createGain(),h=bq('highpass',7000);n.buffer=noiseBuf;g.gain.setValueAtTime(.1,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.05);n.connect(h);h.connect(g);g.connect(bus);n.start(t0,Math.random());n.stop(t0+.06)}
  if(s%2===0)tn(lead[(s>>1)%8]*(((s>>5)&1)?1:.5),t0,sp*1.7,'square',.05,3500)};
 synth=setInterval(()=>{while(next<AC.currentTime+.15){sched(step,next);next+=sp;step=(step+1)%64}},30);
}
function sfx(k){
 if(!AC||SET.sfx<=0)return;const n=AC.currentTime,v=SET.sfx;
 const tone=(f,d,ty='sine',vol=.2,f2,dl=0)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,n+dl);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+dl+d);g.gain.setValueAtTime(vol*v,n+dl);g.gain.exponentialRampToValueAtTime(.0001,n+dl+d);o.connect(g);g.connect(sfxG);o.start(n+dl);o.stop(n+dl+d+.02)};
 const nz=(d,f,vol=.2,dl=0)=>{const s=AC.createBufferSource(),fl=bq('bandpass',f,1.2),g=AC.createGain();s.buffer=noiseBuf;g.gain.setValueAtTime(vol*v,n+dl);g.gain.exponentialRampToValueAtTime(.0001,n+dl+d);s.connect(fl);fl.connect(g);g.connect(sfxG);s.start(n+dl,Math.random());s.stop(n+dl+d+.02)};
 ({click:()=>tone(700,.05,'square',.07),buy:()=>{tone(660,.1,'sine',.2);tone(880,.15,'sine',.2,0,.09)},err:()=>tone(160,.25,'sawtooth',.2),tick:()=>nz(.05,2500,.25),
 ratchet:()=>{for(let i=0;i<3;i++)nz(.04,3000,.25,i*.07)},box:()=>{nz(.25,900,.4);tone(90,.2,'sine',.3)},trash:()=>nz(.3,500,.35),done:()=>{tone(523,.12);tone(659,.12,'sine',.2,0,.1);tone(784,.2,'sine',.2,0,.2)},
 blow:()=>{nz(.7,300,.8);tone(120,.5,'sawtooth',.4,30)},wire:()=>{tone(1800,.04,'square',.08);nz(.05,4000,.15)},msg:()=>{tone(880,.1,'sine',.2);tone(1175,.16,'sine',.2,0,.1)},pass:()=>{const s=AC.createBufferSource(),fl=bq('bandpass',300,2),g=AC.createGain();s.buffer=noiseBuf;fl.frequency.setValueAtTime(250,n);fl.frequency.exponentialRampToValueAtTime(900,n+1.2);fl.frequency.exponentialRampToValueAtTime(200,n+3);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.35*v,n+1.2);g.gain.linearRampToValueAtTime(0,n+3);s.connect(fl);fl.connect(g);g.connect(sfxG);s.start(n);s.stop(n+3)},
 door:()=>{nz(1,220,.5);tone(80,.7,'sawtooth',.15,45)},switch:()=>{tone(1300,.03,'square',.1);nz(.04,3000,.2)},flush:()=>nz(1.8,650,.35),water:()=>nz(2.4,5200,.25),honk:()=>{tone(420,.35,'square',.12);tone(520,.35,'square',.12)}}[k]||(()=>{}))();
}
const cf=z=>{if(z==='SUB')return 1;const L=z[1]==='L',side=L?(HU.bal>0?1-HU.bal:1):(HU.bal<0?1+HU.bal:1),fb=z[0]==='F'?(HU.fad<0?1+HU.fad:1):(HU.fad>0?1-HU.fad:1);return side*fb};
const realW=sp=>ITEM[sp.id].rms*TPW[sp.tier];
function blow(job,k,P){const sp=job.inst[k];sp.blown=true;sp.revealed=true;job.blown=(job.blown||0)+1;const real=Math.round(realW(sp)),lab=ITEM[sp.id].rms;
 (job.diag=job.diag||[]).push(t('d_blown',t('z_'+k),Math.round(P),real,lab,sp.tier===0?t('d_fake'):t('d_over')));sfx('blow');toast(t('d_blown',t('z_'+k),Math.round(P),real,lab,''),'bad')}
function speakerFrame(job,dt){
 const I=job.inst,amp=I.AMP,pw=!!(amp&&job.wired&&!amp.blown),ampW=pw?ITEM[amp.id].rms*TPW[amp.tier]:0;
 const keys=Object.keys(I).filter(k=>k!=='AMP'),n=Math.max(1,keys.filter(k=>k!=='SUB').length);
 const gb=Math.pow(10,HU.bass/20),gm=Math.pow(10,HU.mid/20),gt=Math.pow(10,HU.tr/20);
 const used={};
 keys.forEach(k=>{const sp=I[k],z=k==='SUB'?'SUB':k.slice(0,2),ty=SLOTTYPE(k);
  let s=ty==='sub'?HU.vol*gb*E.low*1.1:ty==='mid'?HU.vol*(.55*E.low*gb+.8*E.mid*gm):HU.vol*E.high*gt;s=clamp(s*cf(z),0,1.6);
  const avail=pw?(ty==='sub'?ampW*.5:ampW*.5/n):20,P=avail*s*s;sp.P=P;sp.s=s;
  if(!sp.blown){const st=P/realW(sp);if(st>1)sp.hp-=(st-1)*dt*(st>2?1.2:.45);else if(st<.7)sp.hp=Math.min(1,sp.hp+dt*.03);if(sp.hp<=0)blow(job,k,P)}
  sp.ex=lerp(sp.ex||0,sp.blown?(Math.random()-.5)*.35:clamp(s*.9,0,1),.35);
  const o=zones[z],pt=ty==='tw'?o.tw:o.main;used[z]=1;pt.g.gain.setTargetAtTime(sp.blown?.12:(pw?1:.35),AC.currentTime,.05);pt.ws.curve=(sp.tier===0||sp.blown)?CDIST:null;pt.lp.frequency.value=ty==='sub'?110:(sp.tier===0?4500:ty==='mid'?7000:4000)});
 ZN.forEach(z=>{const o=zones[z];o.inp.gain.setTargetAtTime(cf(z),AC.currentTime,.05);if(!I[z+'m']&&z!=='SUB')o.main.g.gain.value=0;if(!I[z+'t'])o.tw.g.gain.value=0;if(z==='SUB'&&!I.SUB)o.main.g.gain.value=0});
}
function testCh(job,z){if(!AC)return;const k=z==='SUB'?'SUB':null;const has=z==='SUB'?job.inst.SUB:(job.inst[z+'m']||job.inst[z+'t']);const s=AC.createBufferSource(),g=AC.createGain();s.buffer=noiseBuf;s.loop=true;g.gain.setValueAtTime(.25,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+.9);s.connect(g);g.connect(zones[z].inp);s.start();s.stop(AC.currentTime+.95);if(has){job.tested=job.tested||{};job.tested[z]=1}}
function audioFrame(dt,inside,rain){
 if(!AC)return;if(AC.state==='suspended')AC.resume();
 if(srcMode){an.getByteFrequencyData(anData);const a=(l,h)=>{let s=0;for(let i=l;i<=h;i++)s+=anData[i];return clamp(s/(h-l+1)/255*1.5,0,1)};E.low=a(1,3);E.mid=a(4,46);E.high=a(47,127)}else{E.low=E.mid=E.high=0}
 const n=AC.currentTime,sv=SET.sfx;ambG.gain.setTargetAtTime(.045*sv*(inside?.3:1),n,.3);rainG.gain.setTargetAtTime(rain?.05*sv*(inside?.45:1):0,n,.5);
}
