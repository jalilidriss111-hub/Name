/* ===== UI: menus, pause, job panel (mount / wire / test), HUD, events ===== */
/* ===== UI ===== */
const tierTag=it=>tierKnown(it)?` <span class="tag ${TCL[it.tier]}">${t(TN[it.tier])}</span>`:'';
function renderPause(){$('#pausetitle').textContent=t('title')+' — '+t('sub');$('#pausemain').innerHTML=`<div class="row"><button class="p" data-a="resume">${t('resume')}</button><button data-a="quit">${t('quit')}</button></div>${settingsHTML()}`}
function renderMenu(v){G.mv=v||G.mv||'main';let h=`<h1>🔧 ${t('title')}</h1><div class="mu" style="margin-bottom:14px">${t('sub')}</div>`;
 if(G.mv==='main')h+=`<div class="row" style="flex-direction:column;align-items:stretch"><button class="p" data-a="newgame">${t('newgame')}</button><button data-a="mcont">${t('cont')}</button><button data-a="lang">${t('lang')}</button><button data-a="mabout">${t('about')}</button></div>`;
 else if(G.mv==='cont')h+=slotsHTML(true)+`<button data-a="mback">←</button>`;else h+=`<p class="mu">${t('about_t')}</p><button data-a="mback">←</button>`;$('#menuwin').innerHTML=h}
/* overlays */
function showOv(id,on){$(id).classList.toggle('hide',!on)}
function openPause(){if(G.mode!=='play')return;setMode('pause');showOv('#pause',1);renderPause()}
function resume(){showOv('#pause',0);setMode('play')}
function openJob(j){G.job=j;G.jv='main';G.wsel=null;setMode('ui');showOv('#job',1);renderJob()}
function closeJob(){showOv('#job',0);G.job=null;srcStop();setOut('off');if(G.mode==='ui')setMode('play')}
function partsLine(j){const jk=JK[j.kind],need={};j.steps.forEach(s=>{if(s.use&&!s.done)need[s.use]=1});if(jk.slots){const c={};jk.slots.forEach(z=>{if(!j.inst[z]){const ty=SLOTTYPE(z);c[ty]=(c[ty]||0)+1}});Object.assign(need,c);if(!j.kit)need.wire=1}
 return Object.entries(need).map(([id,n])=>{const have=stockT(id);return `<span class="tag ${have>=n?'g':'f'}">${nm(id)} ${have}/${n}</span>`}).join(' ')}
function renderJob(){const j=G.job;if(!j)return;$('#jobtitle').textContent=`${j.car} — ${t('k_'+j.kind)} — ${money(j.pay)}`;
 $('#jobmain').innerHTML=({main:jobMain,mount:jobMount,wire:jobWire,test:jobTest})[G.jv](j);if(G.jv==='test')updTest()}
function jobMain(j){const ci=curStep(j);let h=`<p>${j.cust} · ${S.tools?'':'<span class="tag f">'+t('need_tools')+'</span>'}</p><div class="card"><b>${t('parts')}</b><div style="margin-top:6px">${partsLine(j)||'—'}</div></div><h3>${t('steps')}</h3>`;
 j.steps.forEach((s,i)=>{const cur=i===ci;h+=`<div class="card row"><span class="g ${s.done?'':'mu'}">${s.done?'☑':'☐'} ${t('s_'+s.id)}</span>`;
  if(cur){if(s.id==='mount')h+=`<button class="p" data-a="view" data-v="mount">${t('mount')} →</button>`;else if(s.id==='wire')h+=`<button class="p" data-a="view" data-v="wire">→</button>`;else if(s.id==='test')h+=`<button class="p" data-a="startTest">→</button>`;else h+=`<button class="p hold" data-hold="1500" data-step="${i}"><i></i>${t('hold')}</button>`}h+='</div>'});
 return h+`<button class="p" data-a="deliver" ${ci<0?'':'disabled'} style="margin-top:10px">${t('deliver')}</button>`+(j.diag.length?`<h3>${t('diag')}</h3>${j.diag.map(d=>`<div class="card" style="border-color:var(--bad)">${esc(d)}</div>`).join('')}`:'')}
function jobMount(j){const jk=JK[j.kind];let h=`<button data-a="view" data-v="main">←</button> ${partsLine(j)}<div class="grid" style="margin-top:10px">`;
 jk.slots.forEach(s=>{const sp=j.inst[s],ty=SLOTTYPE(s);h+=`<div class="card"><b>${t('z_'+s)}</b><br>`;
  if(sp)h+=`${nm(sp)}${tierTag(sp)} <span class="tag ${sp.blown?'f':'g'}">${sp.blown?t('blown'):t('healthy')}</span><div style="margin-top:6px"><button data-a="unmount" data-s="${s}">${t('remove')}</button></div>`;
  else{const opts=S.stock.map((x,i)=>[x,i]).filter(([x])=>itype(x)===ty);h+=opts.length?`<select id="sel_${s}">${opts.map(([x,i])=>`<option value="${i}">${nm(x)}${ITEM[x.id].rms?' ('+ITEM[x.id].rms+'W)':''}${tierKnown(x)?' · '+t(TN[x.tier]):''}</option>`).join('')}</select> <button class="p" data-a="mount" data-s="${s}">${t('mount')}</button>`:`<span class="mu">${t('slotempty')} — ${t('need_part',nm(ty))}</span>`}h+='</div>'});return h+'</div>'}
function jobWire(j){let h=`<button data-a="view" data-v="main">←</button> <span class="mu">${t('w_help')}</span><div style="margin:14px 0">${WIRES.map(w=>`<span class="wire ${G.wsel===w[0]?'sel':''} ${j.wl[w[0]]?'ok':''}" style="background:${w[1]}" data-a="wsel" data-v="${w[0]}">${t(w[2])}</span>`).join('')}</div><div class="card"><b>AMP</b><div style="margin-top:8px">${[...WIRES].reverse().map(w=>`<span class="term ${j.wl[w[0]]?'ok':''}" data-a="wterm" data-v="${w[0]}">${j.wl[w[0]]?'✔':'○'} ${t(w[2])}</span>`).join('')}</div></div>`;return h+(j.wired?`<p style="color:var(--ok)">${t('w_ok')}</p>`:'')}
function jobTest(j){const sl=(k,mn,mx,st)=>`<div class="lbl"><span>${t(k==='tr'?'treble':k==='bal'?'bal':k==='fad'?'fader':k)}</span><b id="v_${k}">${(+HU[k]).toFixed(k==='vol'||k==='bal'||k==='fad'?2:0)}</b></div><input type="range" min="${mn}" max="${mx}" step="${st}" value="${HU[k]}" data-hu="${k}">`;
 return `<div class="row"><button data-a="view" data-v="main">←</button><button data-a="tsrc" id="tsrc">${srcMode?'■ '+t('stop'):'▶ '+t('play')}</button><span class="g"></span><span class="mu" id="ttime"></span></div>
 <div class="grid" style="margin-top:8px"><div class="card"><b>${t('hu')}</b>${sl('vol',0,1,.01)}${sl('bass',-10,10,1)}${sl('mid',-10,10,1)}${sl('tr',-10,10,1)}${sl('bal',-1,1,.05)}${sl('fad',-1,1,.05)}</div>
 <div class="card"><b>${t('testch')}</b><div class="row" style="margin-top:6px">${testZones(j).map(z=>`<button data-a="testch" data-z="${z}" id="tc_${z}">${z}</button>`).join('')}</div><canvas class="cv" id="cones" width="520" height="190" style="margin-top:10px"></canvas></div></div>
 <div id="hl"></div><h3>${t('diag')}</h3><div id="dg"></div><button class="p" id="ftest" data-a="finishtest" disabled style="margin-top:8px">✔ ${t('done')}</button>`}
function updTest(){const j=G.job;if(!j||G.jv!=='test')return;const cvs=$('#cones');if(!cvs)return;const c=cvs.getContext('2d'),W=cvs.width,H=cvs.height,ks=Object.keys(j.inst).filter(k=>k!=='AMP');c.clearRect(0,0,W,H);
 const cw=W/Math.max(1,ks.length),cs=SET.cone*.8;
 ks.forEach((k,i)=>{const sp=j.inst[k],cx=cw*(i+.5),cy=H/2-8,r=Math.min(cw*.42,70)*(SLOTTYPE(k)==='tw'?.55:SLOTTYPE(k)==='sub'?1:.8),ex=(sp.ex||0)*cs;
  c.fillStyle='#222a35';c.beginPath();c.arc(cx,cy,r*1.12,0,7);c.fill();c.strokeStyle=sp.blown?'#ff5a5a':'#555';c.lineWidth=3;c.stroke();
  const rr=r*(.92-ex*.1),g=c.createRadialGradient(cx-r*.2,cy-r*.2-ex*8,rr*.1,cx,cy,rr);g.addColorStop(0,sp.blown?'#552':'#556070');g.addColorStop(1,'#11151b');c.fillStyle=g;c.beginPath();c.arc(cx,cy+ex*3,rr,0,7);c.fill();
  c.fillStyle='#8b97a7';c.beginPath();c.arc(cx,cy+ex*5,rr*.28,0,7);c.fill();
  if(sp.blown){c.strokeStyle='#ff5a5a';c.lineWidth=2;c.beginPath();c.moveTo(cx-rr*.6,cy-rr*.3);c.lineTo(cx-rr*.1,cy+rr*.1);c.lineTo(cx+rr*.15,cy-rr*.2);c.lineTo(cx+rr*.6,cy+rr*.5);c.stroke()}
  c.fillStyle='#e8edf3';c.font='12px sans-serif';c.textAlign='center';c.fillText(k,cx,H-6)});
 $('#hl').innerHTML=ks.map(k=>{const sp=j.inst[k],real=Math.round(realW(sp));return `<div class="row"><span style="width:150px">${t('z_'+k)}</span><div class="bt g" style="flex:1"><i style="width:${Math.max(0,sp.hp)*100}%;background:${sp.hp<.4?'var(--bad)':'var(--ok)'}"></i></div><span class="mu" style="width:150px">${Math.round(sp.P||0)}W / ${t('real')} ${tierKnown(sp)?real+'W':'?'}</span></div>`}).join('');
 $('#dg').innerHTML=j.diag.length?j.diag.map(d=>`<div class="card" style="border-color:var(--bad)">${esc(d)}</div>`).join(''):`<span class="mu">${t('nodiag')}</span>`;
 const ok=testReady(j);$('#ftest').disabled=!ok;$('#ttime').textContent=`${Math.min(8,j.tt|0)}/8s · ${testZones(j).map(z=>z+(j.tested[z]?'✓':'')).join(' ')}`;
 if(!j.wired&&!$('#dg').textContent.includes('W')){}}
/* hold */
let HOLD=null;
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('[data-hold]');if(!h||h.disabled)return;HOLD={h,t0:performance.now(),dur:+h.dataset.hold,last:0}});
addEventListener('pointerup',()=>{if(HOLD){const i=HOLD.h.querySelector('i');if(i)i.style.width='0';HOLD=null}});
function holdTick(){if(!HOLD)return;const n=performance.now(),p=(n-HOLD.t0)/HOLD.dur,i=HOLD.h.querySelector('i');if(i)i.style.width=Math.min(100,p*100)+'%';if(n-HOLD.last>350){HOLD.last=n;sfx('ratchet')}if(p>=1){const st=+HOLD.h.dataset.step;HOLD=null;finishStep(G.job,st);renderJob()}}
/* HUD */
function hudUpdate(){$('#stat').innerHTML=`💵 <b>${money(S.money)}</b><br>${t('day')} ${S.day} · ${fmtT(S.min)} ${S.weather?'🌧':(S.min>1080||S.min<330?'🌙':'☀')}<br>⭐ ${t('rep')} ${S.rep} · ${t('level')} ${level()}<br>📈 ${t('clout')} ${S.clout} · 🧹 ${Math.round(clean()*100)}%<br>⚡ ${Math.round(S.need.energy)} · 🚿 ${Math.round(S.need.hygiene)}`;
 $('#chk').innerHTML=`<h4>${t('checklist')}</h4>`+(S.jobs.length?S.jobs.map(j=>`<div><b>${j.car}</b> · ${t('k_'+j.kind).slice(0,24)}</div>`+j.steps.map(s=>`<div class="ck ${s.done?'d':''}">${s.done?'☑':'☐'} ${t('s_'+s.id)}</div>`).join('')).join(''):`<div class="mu">${t('nojob')}</div>`)}
/* load / new */
function loadSlot(n){const d=readSlot(n);if(!d){toast(t('nosave'),'bad');return false}const b=newState();S=Object.assign(b,d.s);S.lights=(S.lights||[0,0,0,0]).map(x=>x===1?'led':x);S.fxOff=S.fxOff||[0,0,0,0];S.need=Object.assign(b.need,d.s.need);S.up=Object.assign(newState().up,d.s.up);S.decor=Object.assign(newState().decor,d.s.decor);if(!Array.isArray(S.up.own))S.up.own=[];tutC=0;syncWorld(false);drawScreen();updateSky();toast(t('loaded'),'ok');return true}
function applyLang(){document.body.classList.toggle('rtl',LANG==='ar');document.documentElement.lang=LANG;document.documentElement.dir=LANG==='ar'?'rtl':'ltr';$('#skipcine').textContent=t('skip');renderMenu();renderPC();if(!$('#pause').classList.contains('hide'))renderPause();renderJob();hudUpdate();tutShow();drawScreen()}
/* events */
Object.assign(H_,{
 app:d=>{G.app=d.v;renderPC()},cat:d=>{G.cat=d.v;renderPC()},accept:d=>acceptOffer(+d.id),decline:d=>declineOffer(+d.id),add:d=>addCart(d.id,+d.t,+d.p,d.s),rmcart:d=>{S.cart.splice(+d.i,1);renderPC()},checkout,
 post:d=>postPhoto(+d.id),bill:d=>payBill(+d.i),upg:d=>buyUpg(d.k),rename:()=>{S.up.name=$('#nm').value.trim()||'My Garage';drawSign();renderPC();sfx('click')},
 closepc:closePC,resume,closejob:closeJob,closemodal:()=>{showOv('#modal',0);if(G.mode==='ui'&&!G.pcOpen&&!G.job)setMode('play')},tutskip:()=>{S.tutOn=false;tutShow()},
 lang:()=>{LANG=LANG==='ar'?'en':'ar';saveSet();applyLang()},saveslot:d=>{saveGame(+d.n);toast(t('saved'),'ok');renderPC();renderPause()},
 loadslot:d=>{if(loadSlot(+d.n)){if(G.mode==='menu')startPlay(false);else{showOv('#pause',0);if(G.pcOpen)closePC();else resume()}}},
 quit:()=>{showOv('#pause',0);toMenu()},newgame:()=>startNew(),mcont:()=>renderMenu('cont'),mabout:()=>renderMenu('about'),mback:()=>renderMenu('main'),
 msrc:d=>{S.music=d.v},mplay:()=>{if(S.music==='file'&&!(aud&&aud.src)){$('#mfile').click();return}srcStart(S.music);setOut('room')},mstop:()=>{srcStop();setOut('off')},
 view:d=>{G.jv=d.v;G.wsel=null;if(d.v!=='test'){srcStop();setOut('off')}renderJob()},startTest:()=>{const j=G.job;if(!j.wired){toast(t('w_help'),'bad');return}audioInit();srcStart(S.music);setOut('car');huApply();G.jv='test';renderJob()},
 mount:d=>{const el=$('#sel_'+d.s);if(el){mountItem(G.job,d.s,+el.value);renderJob()}},unmount:d=>{unmount(G.job,d.s);renderJob()},
 wsel:d=>{G.wsel=d.v;sfx('click');renderJob()},wterm:d=>wireTo(G.job,d.v),deliver:()=>deliver(G.job),
 tsrc:()=>{if(srcMode)srcStop();else srcStart(S.music);$('#tsrc').textContent=srcMode?'■ '+t('stop'):'▶ '+t('play')},testch:d=>{testCh(G.job,d.z);sfx('click')},
 finishtest:()=>{const j=G.job;if(!testReady(j))return;const i=j.steps.findIndex(s=>s.id==='test');j.steps[i].done=true;sfx('done');srcStop();setOut('off');G.jv='main';renderJob()},
 style:d=>{const el=$('#st_'+d.k);if(el)applyStyleChoice(d.k,+el.value)}});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-a]');if(!a||a.disabled)return;e.preventDefault();audioInit();if(AC&&AC.state==='suspended')AC.resume();const f=H_[a.dataset.a];if(f){if(!['wsel','wterm'].includes(a.dataset.a))sfx('click');f(a.dataset)}});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset.hu){HU[el.dataset.hu]=+el.value;const v=$('#v_'+el.dataset.hu);if(v)v.textContent=(+el.value).toFixed(el.dataset.hu==='vol'||el.dataset.hu==='bal'||el.dataset.hu==='fad'?2:0);huApply()}
 else if(el.dataset.set){SET[el.dataset.set]=+el.value;saveSet();applyGfx();if(AC){setOut(outMode)}}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.set){SET[el.dataset.set]=+el.value;saveSet();applyGfx();syncWorld(true)}else if(el.dataset.set2){S.up[el.dataset.set2]=+el.value;syncWorld(true)}
 else if(el.id==='mfile'&&el.files[0]){loadFile(el.files[0]);setOut('room');renderPC()}});
