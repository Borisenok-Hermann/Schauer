// Schauer – Design-Auswahl (gemeinsam für alle Designs)
(function(){
  const D=[
    ['nano','Nano','Klar und aufgeräumt, mit Tab-Leiste und Radar auf der Karte','nano.html','linear-gradient(160deg,#4a5160,#22262e)'],
    ['aurora','Aurora','Animierter Himmel, Polarlicht und Glas-Karten','aurora.html','linear-gradient(160deg,#2a63d8,#7b5cf0 60%,#ff9a6b)'],
    ['retro','Retro','Pixelszene, Leuchtpunkte und LED-Balken','index.html','repeating-linear-gradient(0deg,#0b0d12 0 4px,#141822 4px 8px)']
  ];
  window.scDesignPicker=function(){
    const cur=document.documentElement.dataset.design||'retro';
    const o=document.createElement('div');
    o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Design wählen');
    o.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;font:16px/1.4 -apple-system,BlinkMacSystemFont,sans-serif;color:#fff;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)';
    o.innerHTML=`<div style="width:100%;max-width:520px;background:#1c1f26;border-radius:28px 28px 0 0;padding:18px 16px calc(env(safe-area-inset-bottom) + 20px);border:1px solid rgba(255,255,255,.12)">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:22px">Design wählen</b><button data-x aria-label="Schließen" style="width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:18px">✕</button></div>
      ${D.map(([k,n,t,f,bg])=>`<button data-d="${k}" style="display:flex;gap:14px;align-items:center;width:100%;text-align:left;padding:12px;margin-bottom:8px;border-radius:18px;border:2px solid ${k===cur?'#0a84ff':'rgba(255,255,255,.1)'};background:rgba(255,255,255,.05);color:#fff;font:inherit;cursor:pointer">
        <span style="width:54px;height:54px;border-radius:14px;flex:none;background:${bg}"></span>
        <span style="flex:1"><b style="font-size:17px">${n}</b>${k===cur?' <small style="color:#0a84ff;font-weight:600">· aktiv</small>':''}<br><small style="color:rgba(235,235,245,.6)">${t}</small></span></button>`).join('')}
    </div>`;
    if(window.matchMedia('(min-width:600px)').matches){o.style.alignItems='center';o.firstElementChild.style.borderRadius='28px'}
    const close=()=>o.remove();
    o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]'))close();const b=e.target.closest('[data-d]');if(b){const d=D.find(x=>x[0]===b.dataset.d);try{localStorage.setItem('sc.design',JSON.stringify(d[0]))}catch(err){}if(d[0]===cur)close();else location.href=d[3]}});
    addEventListener('keydown',function k(e){if(e.key==='Escape'){close();removeEventListener('keydown',k)}});
    document.body.appendChild(o);
  };
})();
