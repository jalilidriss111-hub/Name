/* ============================================================
   PC SYSTEM — the in-game computer. Self-contained & moddable.
   Add an app:   PC.register({id,icon,title:()=>'My App',badge:()=>0,render:()=>'<html>',actions:{myAction:d=>{...}}})
   (inside render, use <button data-a="myAction" data-x="1"> — d is the button's dataset)
   Theme:        PC.theme={'--ac':'#00e5ff'}   (CSS variables applied to the PC window)
   ============================================================ */
const PC={apps:[],theme:{},
 register(a){const i=this.apps.findIndex(x=>x.id===a.id);if(i>=0)this.apps[i]=a;else this.apps.push(a);if(a.actions)Object.assign(H_,a.actions)},
 applyTheme(){const w=$('#pc');Object.entries(this.theme).forEach(([k,v])=>w.style.setProperty(k,v))}};
function renderPC(){if(!G.pcOpen)return;const m=$('#pcmain'),sc=m.scrollTop;$('#pctitle').textContent=S.up.name;$('#pcclock').textContent=`${t('day')} ${S.day} ${fmtT(S.min)} · ${money(S.money)}`;
 $('#pcnav').innerHTML=PC.apps.map(a=>{const b=a.badge&&a.badge();return `<button class="${G.app===a.id?'on':''}" data-a="app" data-v="${a.id}">${a.icon} ${typeof a.title==='function'?a.title():a.title}${b?' ('+b+')':''}</button>`}).join('');
 const ap=PC.apps.find(a=>a.id===G.app)||PC.apps[0];let h='';try{h=ap.render()}catch(e){h='<pre>'+esc(e.message)+'</pre>'}m.innerHTML=h;m.scrollTop=sc}
const appMsg=()=>S.offers.length?S.offers.map(o=>`<div class="card"><b>${o.cust}</b> <span class="mu">· ${o.car}</span><p>${t('msg_t',o.car,t('k_'+o.kind),o.pay)}</p><div class="row"><button class="p" data-a="accept" data-id="${o.id}">${t('accept')}</button><button data-a="decline" data-id="${o.id}">${t('decline')}</button></div></div>`).join(''):`<p class="mu">${t('nomsg')}</p>`;
function appStore(){const mk=market(),cat=G.cat||'tools',lv=level();
 let h=`<div class="row">${cats().map(c=>`<button class="${c===cat?'p':''}" data-a="cat" data-v="${c}">${t('c_'+c)}</button>`).join('')}<span class="g"></span><span class="mu">${lv<3?(lv<2?t('hintL2'):t('hintL3')):''}</span></div><div class="grid">`;
 ITEMS.filter(i=>i.cat===cat).forEach(it=>{h+=`<div class="card"><b>${nm(it)}</b>${it.rms?`<div class="mu">${t('rated')}: ${it.rms}W</div>`:''}`;
  mk[it.id].forEach(l=>{h+=`<div class="row" style="margin-top:6px"><span class="g">${it.tiered?esc(l.s):''} <b>${money(l.price)}</b>${it.tiered&&lv>=3?` <span class="tag ${TCL[l.tier]}">${t(TN[l.tier])}</span>`:''}${it.tiered&&lv===2&&l.hint?` <span class="tag w">${t('sus')}</span>`:''}</span><button data-a="add" data-id="${it.id}" data-t="${l.tier}" data-p="${l.price}" data-s="${esc(l.s)}">${t('add')}</button></div>`});h+='</div>'});
 const tot=S.cart.reduce((a,c)=>a+c.price,0);
 h+=`</div><h3>🛒 ${t('cart')}</h3>${S.cart.length?S.cart.map((c,i)=>`<div class="row"><span class="g">${nm(c)} · ${money(c.price)}</span><button data-a="rmcart" data-i="${i}">✕</button></div>`).join('')+`<p>${t('total')}: <b>${money(tot+5)}</b></p><button class="p" data-a="checkout">${t('checkout')}</button>`:`<p class="mu">${t('empty_cart')}</p>`}`;
 const g={};S.stock.forEach(x=>{const k=nm(x)+(tierKnown(x)?' ('+t(TN[x.tier])+')':'');g[k]=(g[k]||0)+1});
 return h+`<h3>${t('stock')}</h3><p class="mu">${Object.keys(g).length?Object.entries(g).map(([k,v])=>k+' ×'+v).join(' · '):t('nostock')}</p>`}
function appSocial(){let h=`<p class="mu">${t('takephoto')} · ${t('clout')}: <b>${S.clout}</b></p><h3>📷</h3>`;
 h+=S.photos.length?`<div class="grid">${S.photos.map(p=>`<div class="card"><img class="ph" src="${p.img}"><div class="row" style="margin-top:6px"><span class="g mu">★ ${p.b}</span>${p.posted?'<span class="tag g">✓</span>':`<button class="p" data-a="post" data-id="${p.id}">${t('post')}</button>`}</div></div>`).join('')}</div>`:`<p class="mu">${t('nophotos')}</p>`;
 h+=`<h3>${t('posts')}</h3><div class="grid">${S.posts.map(p=>`<div class="card"><img class="ph" src="${p.img}"><div>❤ ${p.likes} ${t('likes')} · 👁 ${p.views}</div>${p.c.slice(0,Math.min(4,1+Math.floor(p.likes/15))).map(c=>`<div class="mu">💬 ${esc(c)}</div>`).join('')}</div>`).join('')}</div>`;return h}
function appGarage(){const av=S.stats.jobs?(S.stats.stars/S.stats.jobs).toFixed(1):'–';
 let h=`<div class="card">${t('level')} <b>${level()}</b> · ${t('rep')} ${S.rep} · ${t('clout')} ${S.clout} · ✔ ${S.stats.jobs} · ★ ${av}<br>${t('clean')}: ${Math.round(clean()*100)}%<div class="bt"><i style="width:${clean()*100}%"></i></div></div>`;
 h+=`<h3>${t('bills')}</h3>${S.unpaid.length?S.unpaid.map((b,i)=>`<div class="row"><span class="g">${t(b.k)} <b>${money(b.amt)}</b></span><button class="p" data-a="bill" data-i="${i}">${t('pay')}</button></div>`).join(''):'<p class="mu">✓</p>'}`;
 h+=`<h3>${t('upg')}</h3><div class="row"><input id="nm" value="${esc(S.up.name)}" maxlength="22"><button data-a="rename">${t('rename')}</button></div><div class="row" style="margin-top:6px"><span>${t('sign')}</span><select data-set2="sign">${SIGNC.map((c,i)=>`<option value="${i}" ${S.up.sign===i?'selected':''}>${i+1}</option>`).join('')}</select></div>`;
 Object.keys(STYLES).forEach(k=>{h+=`<div class="row" style="margin-top:6px"><span style="width:120px">${t('st_'+k)}</span><select id="st_${k}">${STYLES[k].map((d,i)=>{const own=i===0||(S.up.own||[]).includes(k+':'+d.id);return `<option value="${i}" ${(S.up[k]||0)===i?'selected':''}>${esc(sn(d))}${own?'':' — '+money(d.price||0)}</option>`}).join('')}</select><button data-a="style" data-k="${k}">${t('apply')}</button></div>`});
 [['bay','u_bay'],['worker','u_worker'],['branch','u_branch']].forEach(([k,l])=>{const u=UPG[k];h+=`<div class="card row"><span class="g">${t(l)}<div class="mu">Lv ${u.lv}+ · ${money(u.c)}</div></span>${u.own()?`<span class="tag g">${t('owned')}</span>`:`<button class="p" data-a="buyupg" data-k="${k}" ${level()<u.lv?'disabled':''}>${t('buy')}</button>`}</div>`});return h}
function applyStyleChoice(k,idx){const d=STYLES[k][idx];if(!d)return;const key=k+':'+d.id;S.up.own=S.up.own||[];if(idx!==0&&!S.up.own.includes(key)&&(d.price||0)>0){if(S.money<d.price){toast(t('nomoney'),'bad');return}S.money-=d.price;S.up.own.push(key)}S.up[k]=idx;sfx('buy');applyStyles();renderPC()}
function appMusic(){return `<div class="card"><b>${t('src')}</b><div class="row"><label><input type="radio" name="ms" data-a="msrc" data-v="synth" ${S.music==='synth'?'checked':''}> ${t('s_synth')}</label><label><input type="radio" name="ms" data-a="msrc" data-v="file" ${S.music==='file'?'checked':''}> ${t('s_file')}</label></div>
 <div class="row" style="margin-top:8px"><input type="file" id="mfile" accept="audio/*"></div><div class="row" style="margin-top:8px"><input disabled placeholder="${t('yt')}" style="flex:1"></div><p class="mu">${t('ytnote')}</p>
 <div class="row"><button class="p" data-a="mplay">▶ ${t('play')}</button><button data-a="mstop">■ ${t('stop')}</button></div></div>${volHTML()}`}
const volHTML=()=>`<div class="card"><div class="lbl"><span>${t('musvol')}</span></div><input type="range" min="0" max="1" step=".05" value="${SET.music}" data-set="music"><div class="lbl"><span>${t('sfxvol')}</span></div><input type="range" min="0" max="1" step=".05" value="${SET.sfx}" data-set="sfx"></div>`;
const selH=(k,opts)=>`<select data-set="${k}">${opts.map(([v,l])=>`<option value="${v}" ${SET[k]==v?'selected':''}>${t(l)}</option>`).join('')}</select>`;
function slotsHTML(menu){let h='';for(let n=1;n<=3;n++){const d=readSlot(n);h+=`<div class="card row"><span class="g"><b>${t('slot')} ${n}</b><div class="mu">${d?`${t('day')} ${d.s.day} · ${money(d.s.money)} · ${new Date(d.at).toLocaleString()}`:t('empty')}</div></span>${menu?'':`<button data-a="saveslot" data-n="${n}">${t('save')}</button>`}<button data-a="loadslot" data-n="${n}" ${d?'':'disabled'}>${t('load')}</button></div>`}return h}
function settingsHTML(){const lv3=[[0,'off'],[1,'low'],[2,'high']];return `<h3>💾</h3>${slotsHTML(false)}<h3>${t('language')}</h3><button data-a="lang">${t('lang')}</button><h3>${t('gfx')}</h3><div class="grid"><div>${t('shadows')}<br>${selH('shadow',lv3)}</div><div>${t('res')}<br>${selH('res',[[.5,'low'],[.75,'med'],[1,'high']])}</div><div>${t('lighting')}<br>${selH('light',lv3)}</div><div>${t('cone')}<br>${selH('cone',[[0,'off'],[1,'med'],[2,'high']])}</div></div><h3>${t('audio')}</h3>${volHTML()}<h3>${t('about')}</h3><p class="mu">${t('about_t')}</p>`}
function openPC(){PC.applyTheme();G.pcOpen=true;setMode('ui');showOv('#pc',1);renderPC()}
function closePC(){G.pcOpen=false;showOv('#pc',0);setMode('play')}

/* ---- built-in apps ---- */
Object.assign(H_,{buyupg:d=>buyUpg(d.k)});
PC.register({id:'msg',icon:'✉',title:()=>t('a_msg'),badge:()=>S.offers.length,render:appMsg});
PC.register({id:'store',icon:'🛒',title:()=>t('a_store'),render:appStore});
PC.register({id:'social',icon:'📸',title:()=>t('a_social'),render:appSocial});
PC.register({id:'garage',icon:'🏠',title:()=>t('a_garage'),render:appGarage});
PC.register({id:'music',icon:'🎵',title:()=>t('a_music'),render:appMusic});
PC.register({id:'set',icon:'⚙',title:()=>t('a_set'),render:settingsHTML});
