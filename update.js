// Schauer – App-Update ohne Neustart und Änderungsverlauf (für beide Designs)
(function(){
  const APP_V=document.documentElement.dataset.v||'0.0.0';
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cmp=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
  let info=null,state='idle',checked=null;

  async function fetchInfo(){const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error(r.status);return r.json()}
  const newer=()=>info&&cmp(info.version,APP_V)>0;

  function render(){
    const b=$('updBody');if(!b)return;
    let status;
    if(state==='checking')status='Suche nach Updates …';
    else if(state==='updating')status='Neue Version wird geladen …';
    else if(state==='error')status='Keine Verbindung – Update-Prüfung nicht möglich.';
    else if(newer())status=`Version ${esc(info.version)} ist verfügbar.`;
    else if(info)status='Du hast die neueste Version.';
    else status='';
    const log=(info&&info.changes||[]).map(c=>`<div class="ulog"><h4>Version ${esc(c.v)}${cmp(c.v,APP_V)>0?' <em>neu</em>':cmp(c.v,APP_V)===0?' <em class="cur">installiert</em>':''}<small>${esc(c.date)}</small></h4><ul>${c.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></div>`).join('');
    b.innerHTML=`<div class="uv">Installiert: <b>Version ${esc(APP_V)}</b></div><p class="ust">${status}${checked?`<br><small>Zuletzt geprüft ${checked.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})} Uhr</small>`:''}</p>
      <button class="ubtn" id="updGo" ${state==='updating'||state==='checking'?'disabled':''}>${newer()?`Jetzt auf ${esc(info.version)} aktualisieren`:'Erneut prüfen und neu laden'}</button>
      <h3 class="uh">Änderungsverlauf</h3>${log||'<p class="ust">Wird geladen …</p>'}`;
    $('updGo').addEventListener('click',()=>newer()?doUpdate():check(false,true));
  }

  function badge(){const n=newer();const d=$('updDot');if(d)d.hidden=!n;const t=$('updToast');if(t){if(n&&!sessionStorage.getItem('sc.toastNo.'+info.version)){$('updToastT').textContent=`Neue Version ${info.version} verfügbar`;t.hidden=false;requestAnimationFrame(()=>t.classList.add('show'))}else{t.classList.remove('show');t.hidden=true}}}

  async function check(silent,forceReload){
    state='checking';render();
    try{info=await fetchInfo();checked=new Date();state='idle'}catch(e){state='error'}
    render();badge();
    if(forceReload&&state!=='error')doUpdate();
  }

  async function doUpdate(){
    state='updating';render();
    const t=$('updToastGo');if(t)t.textContent='Lädt …';
    try{
      if('serviceWorker' in navigator){const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(r=>r.update().catch(()=>{})))}
      if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}
      await Promise.all(['./','index.html','aurora.html','nano.html','design.js','update.js','sw.js','manifest.json'].map(u=>fetch(u,{cache:'reload'}).catch(()=>{})));
    }catch(e){}
    try{sessionStorage.setItem('sc.justUpdated',info?info.version:'1')}catch(e){}
    location.reload();
  }

  function open(){const el=$('upd');if(window.scOpen)window.scOpen(el);else el.hidden=false;render();check(true)}

  let inited=false;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  function init(){
    if(inited)return;inited=true;
    const btn=$('btnUpd');if(btn)btn.addEventListener('click',open);
    const go=$('updToastGo');if(go)go.addEventListener('click',doUpdate);
    const no=$('updToastNo');if(no)no.addEventListener('click',()=>{try{sessionStorage.setItem('sc.toastNo.'+info.version,'1')}catch(e){}badge()});
    const what=$('updToastWhat');if(what)what.addEventListener('click',open);
    // Nach einem Update kurz bestätigen
    try{const u=sessionStorage.getItem('sc.justUpdated');if(u){sessionStorage.removeItem('sc.justUpdated');const t=$('updToast');if(t){$('updToastT').textContent=`Aktualisiert auf Version ${APP_V}`;['updToastGo','updToastNo'].forEach(id=>$(id)&&($(id).hidden=true));t.hidden=false;requestAnimationFrame(()=>t.classList.add('show'));setTimeout(()=>{t.classList.remove('show');setTimeout(()=>{t.hidden=true;['updToastGo','updToastNo'].forEach(id=>$(id)&&($(id).hidden=false))},400)},3200)}}}catch(e){}
    setTimeout(()=>check(true),2500);
    setInterval(()=>{if(!document.hidden)check(true)},30*6e4);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!checked||Date.now()-checked>5*6e4))check(true)});
  }
})();
