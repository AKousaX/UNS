/* Paste into browser DevTools Console while a game is open. Read-only audit. */
(() => {
 const root=document.querySelector('.workspace.playing');
 if(!root) return console.warn('Open a game first.');
 const visible=e=>e.getClientRects().length>0 && getComputedStyle(e).visibility!=='hidden';
 const keys=[...root.querySelectorAll('.arabicKeys button,.game-actions button,.game-toolbar button,.adventure-tools button')].filter(visible);
 const small=keys.map(e=>({label:e.getAttribute('aria-label')||e.textContent.trim(),width:Math.round(e.getBoundingClientRect().width),height:Math.round(e.getBoundingClientRect().height)})).filter(e=>e.width<43.5||e.height<43.5);
 const result={viewport:`${innerWidth}x${innerHeight}`,mode:root.className,theme:document.documentElement.dataset.theme, horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1,smallTouchTargets:small,scrollHeight:document.documentElement.scrollHeight,fontLoaded:document.fonts.check('15px "UNS Arabic UI"')};
 console.log(JSON.stringify(result,null,2));return result;
})();
