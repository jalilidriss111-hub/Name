/* ===== GAME LOGIC ===== */
const G={mode:'menu',app:'msg',job:null,jv:'main',slot:null,wsel:null,pcOpen:false};
function toast(m,c=''){const T=$('#toasts'),d=document.createElement('div');d.className='ts '+c;d.textContent=m;T.appendChild(d);setTimeout(()=>d.remove(),3600);while(T.children.length>4)T.firstChild.remove()}
const TUT=[{k:'tut1',ev:'move'},{k:'tut2',ev:'trash',n:3},{k:'tut3',ev:'order'},{k:'tut4',ev:'shelf'},{k:'tut5',ev:'led'},{k:'tut6',ev:'accept'}];let tutC=0;
function tutEv(e){if(!S.tutOn)return;const st=TUT[S.tut];if(!st||st.ev!==e)return;if(st.n&&++tutC<st.n){tutShow();return}tutC=0;S.tut++;if(S.tut>=TUT.length){S.tutOn=false;toast(t('tutdone'),'ok')}tutShow()}
function tutShow(){const el=$('#tut');if(!S.tutOn||G.mode==='menu'||G.mode==='cine'){el.classList.add('hide');return}const st=TUT[S.tut];el.classList.remove('hide');el.innerHTML=`<b>${S.tut+1}/${TUT.length}</b> ${t(st.k)}${st.n?' ('+tutC+'/'+st.n+')':''}<br><small><a href="#" data-a="tutskip" style="color:var(--ac)">${t('tutskip')} [T]</a></small>`}
const fmtT=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0');
const wpick=a=>{const s=a.reduce((x,k)=>x+JK[k].w,0);let r=Math.random()*s;for(const k of a){r-=JK[k].w;if(r<=0)return k}return a[0]};
/* market */
function market(){if(!S.market||S.market.day!==S.day){const l={};ITEMS.forEach(it=>{if(!it.tiered){l[it.id]=[{s:'—',tier:1,price:it.p}];return}l[it.id]=SELLERS.map(s=>{const r=Math.random(),tier=r<s.f?0:r>1-s.g?2:1;return{s:s.n,tier,price:Math.round(it.p*TM[tier]*rnd(.95,1.05)),hint:tier===0&&Math.random()<.7}})});S.market={day:S.day,l}}return S.market.l}
const tierKnown=it=>level()>=3||it.revealed;
/* offers */
function makeOffer(first){const lv=level()+(S.clout>150?1:0),pool=Object.keys(JK).filter(k=>JK[k].lv<=lv),kind=first?'tint':wpick(pool),jk=JK[kind],m=1+Math.min(.5,S.clout/800);
 S.offers.push({id:S.nid++,cust:pick(NAMES),car:pick(CARDEFS).name,color:pick(COLORS),kind,pay:Math.round(rnd(jk.pay[0],jk.pay[1])*m/5)*5});sfx('msg');toast(t('newmsg'));drawScreen();if(G.pcOpen)renderPC()}
function acceptOffer(id){const o=S.offers.find(x=>x.id===id);if(!o)return;const bay=[0,1].slice(0,S.up.bays).find(b=>!S.jobs.some(j=>j.bay===b));if(bay===undefined){toast(t('nofree'),'bad');return}
 S.offers=S.offers.filter(x=>x!==o);const j={id:o.id,cust:o.cust,car:o.car,color:o.color,kind:o.kind,pay:o.pay,bay,steps:JK[o.kind].steps.map(s=>({id:s[0],use:s[1]||null,done:false})),mods:{},inst:{},wired:false,wl:{},tested:{},diag:[],blown:0,used:[],tt:0};
 S.jobs.push(j);spawnCar(j);syncWorld(true);tutEv('accept');drawScreen();renderPC();toast('✔ '+o.car,'ok')}
function declineOffer(id){S.offers=S.offers.filter(x=>x.id!==id);S.nextOffer=rnd(6,55);sfx('click');drawScreen();renderPC()}
/* store */
function addCart(id,ti,price,seller){S.cart.push({id,tier:ti,price,seller});sfx('click');renderPC()}
function checkout(){const tot=S.cart.reduce((a,c)=>a+c.price,0)+5;if(!S.cart.length)return;if(S.money<tot){toast(t('nomoney'),'bad');sfx('err');return}S.money-=tot;S.orders.push({t:rnd(8,14),items:S.cart.map(c=>({id:c.id,tier:c.tier}))});S.cart=[];sfx('buy');toast(t('ordered'),'ok');tutEv('order');renderPC()}
/* time & economy */
let wkT=0;
function newDay(){S.day++;S.unpaid.push({k:'util',amt:Math.round(8+S.lights.filter(Boolean).length*2+S.lights.filter(x=>x==='hexled').length*2+(S.cLight?1:0)+(S.up.bays-1)*6)});if(S.day%3===0)S.unpaid.push({k:'rent',amt:90+S.up.bays*40+(S.up.branch?60:0)});if(S.up.worker)S.unpaid.push({k:'wages',amt:40});
 if(S.up.branch){S.money+=120;toast('+$120 (branch)','ok')}if(S.unpaid.length>4)S.unpaid.push({k:'fine',amt:25});S.weather=Math.random()<.25?1:0;toast(t('bill_due'),'bad')}
function tickGame(dt){
 S.min+=dt*2;S.need.energy=Math.max(0,S.need.energy-dt*.06);S.need.hygiene=Math.max(0,S.need.hygiene-dt*.03);if(S.need.energy<15&&!tickGame.w){tickGame.w=1;toast(t('tired'),'bad')}if(S.need.energy>40)tickGame.w=0;MG.emit('tick',dt);if(S.min>=1440){S.min-=1440;newDay()}
 S.nextOffer-=dt;if(S.nextOffer<=0){if(S.offers.length<6)makeOffer(!S.firstOffer&&(S.firstOffer=true));S.nextOffer=rnd(25,58)}
 for(let i=S.orders.length-1;i>=0;i--){const o=S.orders[i];o.t-=dt;if(o.t<=0){S.orders.splice(i,1);const box={id:S.nid++,items:o.items,opened:false};S.boxes.push(box);spawnBox(box);sfx('msg');toast(t('delivered'),'ok')}}
 if(S.up.worker){wkT+=dt;if(wkT>18){wkT=0;toast(t('wk_done'),'ok');const b=S.boxes.find(x=>!(CARRY&&CARRY.data===x));if(b){stockItems(b);if(b.o){dyn.remove(b.o);rmIA(b.e)}S.xtrash++;spawnExtraTrash();syncWorld(true)}else if(S.xtrash||S.cleaned.length<16){if(S.xtrash)S.xtrash--;else S.cleaned.push([...Array(16).keys()].find(i=>!S.cleaned.includes(i)));syncWorld(false)}}}
 let L=0;S.posts.forEach(p=>{if(p.likes<p.target){p.likes=Math.min(p.target,p.likes+Math.max(1,Math.round((p.target-p.likes)*.06*dt)));p.views=p.likes*8}L+=p.likes});S.clout=Math.round(L/8);
 const lv=level();if(lv>S.lvSeen){S.lvSeen=lv;toast(t('lvup'),'ok');sfx('done')}
}
/* jobs */
function curStep(j){return j.steps.findIndex(s=>!s.done)}
function finishStep(j,i){const s=j.steps[i];if(!S.tools){toast(t('need_tools'),'bad');sfx('err');return false}
 if(s.use){if(!stockN(s.use)){toast(t('need_part',nm(s.use)),'bad');sfx('err');return false}j.used.push(takeStock(s.use))}
 s.done=true;if(s.id==='tint')j.mods.tint=1;if(s.id==='ppf')j.mods.ppf=1;if(s.use==='spoiler')j.mods.spoiler=1;const g=carMesh[j.bay];if(g)applyCarMods(g,j);sfx('done');syncWorld(true);return true}
function mountItem(j,slot,idx){if(!S.tools){toast(t('need_tools'),'bad');return}const it=S.stock[idx];if(!it||itype(it)!==SLOTTYPE(slot)){toast(t('need_part',nm(SLOTTYPE(slot))),'bad');return}
 S.stock.splice(idx,1);j.inst[slot]={id:it.id,tier:it.tier,hp:1,blown:false,ex:0,revealed:!!it.revealed};j.used.push(it);sfx('ratchet');checkMount(j);syncWorld(true)}
function unmount(j,slot){const sp=j.inst[slot];if(!sp)return;if(!sp.blown){S.stock.push({id:sp.id,tier:sp.tier,revealed:sp.revealed});const k=j.used.findIndex(u=>u.id===sp.id&&u.tier===sp.tier);if(k>=0)j.used.splice(k,1)}delete j.inst[slot];sfx('ratchet');syncWorld(true)}
function checkMount(j){const jk=JK[j.kind],i=j.steps.findIndex(s=>s.id==='mount');if(i<0||j.steps[i].done)return;if(jk.slots.every(s=>j.inst[s]&&!j.inst[s].blown)){j.steps[i].done=true;sfx('done')}}
const WIRES=[['power','#e33','w_power'],['gnd','#999','w_gnd'],['rca','#eee','w_rca'],['spk','#3c3','w_spk']];
function wireTo(j,term){if(!G.wsel)return;if(!j.kit){if(!stockN('wire')){toast(t('need_part',nm('wire')),'bad');sfx('err');G.wsel=null;renderJob();return}takeStock('wire');j.kit=1}if(G.wsel===term){j.wl[term]=1;G.wsel=null;sfx('wire');if(WIRES.every(w=>j.wl[w[0]])){j.wired=true;const i=j.steps.findIndex(s=>s.id==='wire');if(i>=0&&!j.steps[i].done){j.steps[i].done=true;sfx('done');toast(t('w_ok'),'ok')}}}
 else{S.money=Math.max(0,S.money-5);G.wsel=null;sfx('err');toast(t('w_bad'),'bad')}renderJob()}
const testZones=j=>ZN.filter(z=>z==='SUB'?j.inst.SUB:(j.inst[z+'m']||j.inst[z+'t']));
const testReady=j=>j.tt>=8&&testZones(j).every(z=>j.tested[z])&&!Object.values(j.inst).some(s=>s.blown)&&j.wired;
function deliver(j){if(!j.steps.every(s=>s.done)){toast(t('notready'),'bad');return}
 const parts=j.used.filter(i=>ITEM[i.id].tiered),avg=parts.length?parts.reduce((a,i)=>a+i.tier,0)/parts.length:1,c=clean();let st=1+avg*2;const rv=[];if(S.need.hygiene<25)st-=.3;
 if(c>=.7)st+=.3;else if(c<.35){st-=.5;rv.push('r5')}if(j.blown){st-=1.5*j.blown;rv.push('r4')}else if(parts.some(i=>i.tier===0))rv.push(avg<.7?'r3':'r2');if(!rv.length)rv.push('r1');
 st=Math.round(clamp(st,.5,5)*2)/2;const rej=st<2,pay=rej?0:Math.round(j.pay*(.4+.15*st));S.money+=pay;S.rep=Math.max(0,S.rep+(rej?-8:Math.round(st*4)));S.stats.jobs++;S.stats.stars+=st;MG.emit('deliver',j,st,pay);
 removeCar(j);S.jobs=S.jobs.filter(x=>x!==j);for(let i=0;i<2;i++){S.xtrash++;spawnExtraTrash()}syncWorld(true);closeJob();sfx(rej?'err':'done');
 modal(`<h1>${t('review')}</h1><p>${j.cust} — ${j.car}</p><p style="font-size:26px;color:var(--ac)">${'★'.repeat(Math.floor(st))}${st%1?'½':''}<span class="mu"> ${st}/5</span></p><p>“${rv.map(k=>t(k)).join(' ')}”</p><p>${rej?t('rejected'):t('paid')+': <b>$'+pay+'</b>'}</p><button class="p" data-a="closemodal">OK</button>`)}
/* social */
const COMM=['🔥🔥🔥','Clean build!','Where is this shop?','Sounds insane','Need this on my car','Nice garage','W work','What tint % is that?'];
function beauty(){const j=S.jobs[0],g=carMesh[0]||carMesh[1];let b=10+clean()*30+S.lights.filter(Boolean).length*5+Object.values(S.decor).filter(Boolean).length*5+S.lights.filter(x=>x==='hexled').length*3;if(g&&j)b+=15+Object.keys(j.mods).length*10+Object.keys(j.inst).length*3;return Math.round(b)}
function snapPhoto(){R.render(scene,cam);const c=document.createElement('canvas');c.width=320;c.height=Math.round(320*innerHeight/innerWidth);c.getContext('2d').drawImage(R.domElement,0,0,c.width,c.height);S.photos.unshift({id:S.nid++,img:c.toDataURL('image/jpeg',.7),b:beauty(),posted:false});S.photos=S.photos.slice(0,6);sfx('tick');toast(t('photo_ok'),'ok')}
function postPhoto(id){const p=S.photos.find(x=>x.id===id);if(!p||p.posted)return;p.posted=true;S.posts.unshift({id:p.id,img:p.img,likes:0,views:0,target:Math.round(p.b*rnd(2,5)*(1+S.clout/300)),d:S.day,c:[...COMM].sort(()=>Math.random()-.5).slice(0,4)});sfx('msg');renderPC()}
/* upgrades */
const UPG={bay:{c:1500,lv:2,own:()=>S.up.bays>1,do:()=>S.up.bays=2},worker:{c:600,lv:2,own:()=>S.up.worker,do:()=>S.up.worker=true},branch:{c:6000,lv:4,own:()=>S.up.branch,do:()=>{S.up.branch=true;modal(`<h1>🏆</h1><p>${t('branch_win')}</p><button class="p" data-a="closemodal">OK</button>`)}}};
function buyUpg(k){const u=UPG[k];if(u.own()||level()<u.lv)return;if(S.money<u.c){toast(t('nomoney'),'bad');return}S.money-=u.c;u.do();sfx('buy');syncWorld(true);renderPC()}
function payBill(i){const b=S.unpaid[i];if(!b||S.money<b.amt){toast(t('nomoney'),'bad');return}S.money-=b.amt;S.unpaid.splice(i,1);sfx('buy');renderPC()}
function modal(h){$('#modalwin').innerHTML=h;$('#modal').classList.remove('hide');if(G.mode==='play'||G.mode==='photo')setMode('ui')}

/* ---- living container: amenities ---- */
function fade(ms,cb){const f=$('#fade');if(!f){cb&&cb();return}f.style.opacity=1;setTimeout(()=>{cb&&cb();f.style.opacity=0},ms)}
function sleepNow(){sfx('tick');fade(1200,()=>{if(S.min>=7*60)newDay();S.min=7*60;S.need.energy=100;S.orders.forEach(o=>o.t=Math.min(o.t,1));S.posts.forEach(p=>p.likes=Math.round(p.likes+(p.target-p.likes)*.3));updateSky();syncWorld(true);toast(t('slept'),'ok');MG.emit('sleep')})}
function amenity(k){
 if(k==='toilet'){sfx('flush');toast(t('m_toilet'))}
 else if(k==='wash'){sfx('water');S.need.hygiene=Math.min(100,S.need.hygiene+15);toast(t('m_wash'),'ok')}
 else if(k==='shower'){sfx('water');fade(1500,()=>{S.need.hygiene=100;toast(t('m_shower'),'ok')})}
 else if(k==='eat'){if(S.money<4){toast(t('nomoney'),'bad');return}S.money-=4;S.need.energy=Math.min(100,S.need.energy+22);sfx('buy');toast(t('m_eat'),'ok')}
 else if(k==='coffee'){if(S.money<2){toast(t('nomoney'),'bad');return}S.money-=2;S.need.energy=Math.min(100,S.need.energy+10);sfx('buy');toast(t('m_coffee'),'ok')}
 MG.emit('amenity',k)}
