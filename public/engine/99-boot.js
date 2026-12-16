/* ===== BOOT: runs after engine + mods are loaded ===== */
(function(){
 const q=new URLSearchParams(location.search);if(q.get('lang')==='ar'){LANG='ar'}
 const coarse=matchMedia('(pointer:coarse)').matches;if(coarse)MG.input.setTouch(true);
 syncWorld(false);applyGfx();updateSky();applyLang();toMenu();
 MG.inits.forEach(f=>{try{f({THREE,scene,cam,S:()=>S,G,STYLES,ITEM,ITEMS,PC,sfx,toast,syncWorld,applyStyles})}catch(e){console.error('[mod init]',e)}});
 requestAnimationFrame(loop);
 if(q.get('trailer'))startTrailer();
})();
