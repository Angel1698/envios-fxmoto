/* 28-dic-2026 (Angel): numeración separada por bodega; se muestra envmeta.num (Cuernavaca C276 -> 276). */
/* Reparación 14-nov-2026: en celular el buscador quedaba aplastado junto al resumen del envío (no se veía lo que se escribe). El resumen va en su propio renglón y el buscador + Escanear abajo, a todo lo ancho. */
(()=>{if(document.getElementById('fx-sbar-fix'))return;const s=document.createElement('style');s.id='fx-sbar-fix';s.textContent='.sbar{flex-wrap:wrap!important}.sbar>.stk{flex:1 1 100%!important;min-width:100%!important;margin-bottom:2px}.sbar>input.q{flex:1 1 140px!important;min-width:0!important;width:auto!important}.sbar>.fxscan{flex:0 0 auto}';(document.head||document.documentElement).appendChild(s);})();
/* Reparación 18-nov-2026 (reporte de Paola y Yuri):
   1) En la vista de factura, cada renglón "Envío N" muestra a qué Código ML va (sirve para compuestos, "sobre" y "por").
   2) En la vista de envío, cada pieza muestra "Separado en la factura" cuando ya se palomeó "Ya separado" en la página de esa factura. */
(()=>{
 if(window.__fxRep18)return;window.__fxRep18=true;
 const css='.fxcml{font-weight:700;color:var(--ink,#111)}.fxsep{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:11.5px;font-weight:700;background:#DDF1E3;color:#1F7A3E;white-space:nowrap}';
 const st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);
 const getIso=()=>{try{return ISO}catch(e){return null}};
 const getData=()=>{try{return DATA}catch(e){return null}};
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const sget=k=>{try{if(typeof store!=='undefined'&&store.get)return store.get(k)||{};if(window.FXS)return window.FXS.get(k)||{}}catch(e){}return {}};
 function factura(D,iso){
  const F=D.facturas&&D.facturas[iso.key];if(!F||!F.items)return;
  const byCode={};F.items.forEach(i=>{(byCode[i.code]=byCode[i.code]||[]).push(i)});
  document.querySelectorAll('article.card').forEach(card=>{
   const ce=card.querySelector('.top .code');if(!ce)return;const its=byCode[ce.textContent.trim()];if(!its)return;
   const dest=its.flatMap(i=>i.dest||[]);
   card.querySelectorAll('.rows .row').forEach(row=>{
    if(row.querySelector('.fxcml'))return;const lb=row.querySelector('.lbl');if(!lb)return;
    const m=lb.textContent.match(/^Env[ií]o\s+(\S+)/);if(!m)return;const env=m[1];
    const sp=!!row.querySelector('.ttag');
    let ds=dest.filter(d=>d.env===env&&((d.tp||'I')!=='I')===sp);if(!ds.length)ds=dest.filter(d=>d.env===env);
    const cmls=[...new Set(ds.map(d=>d.cml).filter(Boolean))];if(!cmls.length)return;
    const det=row.querySelector('.det')||row;const x=document.createElement('span');x.className='fxcml';
    x.innerHTML=' · Código ML: '+cmls.map(esc).join(', ');det.appendChild(x);
   });
  });
 }
 function envio(D,iso){
  const E=D.envios&&D.envios[iso.key];if(!E||!E.lines)return;
  const cache={};const isDone=(fk,code)=>{if(!fk)return false;cache[fk]=cache[fk]||sget('fx-f-'+fk);return !!cache[fk][code]};
  document.querySelectorAll('article.card').forEach(card=>{
   const cb=card.querySelector('input[type=checkbox][data-k]');if(!cb)return;
   const [cml,codes]=String(cb.dataset.k).split('|');
   const ln=E.lines.find(l=>l.cml===cml&&(!codes||l.comps.map(c=>c.code).join('+')===codes))||E.lines.find(l=>l.cml===cml);if(!ln)return;
   ln.comps.forEach(c=>{
    if(!isDone(c.fk,c.code))return;
    const els=[...card.querySelectorAll('.source-code,.rows .row .lbl')].filter(el=>el.textContent.replace(/^Pieza \d+:\s*/,'').trim()===c.code);
    els.forEach(el=>{if(el.parentNode.querySelector('.fxsep'))return;const t=document.createElement('span');t.className='fxsep';t.textContent='Separado en la factura';el.insertAdjacentElement('afterend',t)});
   });
  });
 }
 let tm=null;
 function run(){tm=null;const iso=getIso(),D=getData();if(!iso||!D)return;try{if(iso.k==='f')factura(D,iso);else if(iso.k==='e')envio(D,iso)}catch(e){console.error('fx-rep18',e)}}
 const kick=()=>{if(!tm)tm=setTimeout(run,120)};
 const start=()=>{new MutationObserver(kick).observe(document.body,{childList:true,subtree:true});kick()};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
/* Puente de la página existente al mismo avance compartido de la app. */
(()=>{
 if(window.__fxAppPageSync)return;window.__fxAppPageSync=true;
 function connect(){
  if(typeof store==='undefined'||!window.FXS)return;
  let button;
  /* Reparación 26-nov-2026 (reporte de Angel, envío 260): el avance de otros equipos sí llegaba, pero la vista no se actualizaba
     hasta tocar "Hay avance nuevo"; cada laptop veía solo lo suyo (48% y 28%) aunque lo compartido iba en 75%.
     Ahora las palomitas y el contador se actualizan solos, sin recargar ni mover la pantalla. */
  function inPlace(){
   let iso,D;try{iso=ISO;D=DATA}catch(e){return false}
   if(!iso||!D)return false;
   if(iso.k==='e'){
    const E=D.envios&&D.envios[iso.key];if(!E)return false;
    const done=window.FXS.get('fx-e-'+iso.key)||{};
    document.querySelectorAll('input[type=checkbox][data-k]').forEach(x=>{const v=!!done[x.dataset.k];if(x.checked!==v){x.checked=v;const c=x.closest('.card');if(c)c.classList.toggle('done',v)}});
    const id=e=>e.k||(e.cml+'|'+e.comps.map(c=>c.code).join('+')+(e.ag?'|ag':''));
    const dn=document.querySelector('.dn'),du=document.querySelector('.du'),dp=document.querySelector('.dp'),pi=document.querySelector('.dpi');
    const totEl=dn&&dn.parentNode.querySelectorAll('b')[1];
    if(!dn||!totEl||+String(totEl.textContent).replace(/\D/g,'')!==E.lines.length)return true;
    const d=E.lines.filter(e=>done[id(e)]);const u=d.reduce((s,e)=>s+e.u,0);const tot=E.lines.reduce((s,e)=>s+e.u,0);const p=tot?Math.floor(u/tot*100):0;
    dn.textContent=d.length;if(du)du.textContent=Math.round(u).toLocaleString('es-MX');if(dp)dp.textContent=p+'%';
    if(pi){pi.style.width=p+'%';pi.parentNode.setAttribute('aria-valuenow',p);pi.classList.toggle('ok',p>=100)}
    return true;
   }
   if(iso.k==='f'){
    const done=window.FXS.get('fx-f-'+iso.key)||{};
    document.querySelectorAll('input[type=checkbox][data-c]').forEach(x=>{const v=!!done[x.dataset.c];if(x.checked!==v){x.checked=v;const c=x.closest('.card');if(c)c.classList.toggle('done',v)}});
    return true;
   }
   return false;
  }
  function changed(){if(document.body.classList.contains('rlbody'))return;try{if(inPlace())return}catch(e){console.error('fx avance',e)}if(!button){button=document.createElement('button');button.type='button';button.className='btn';button.style.cssText='position:fixed;right:12px;bottom:12px;z-index:9998';button.textContent='Hay avance nuevo · actualizar vista';button.onclick=()=>{button.remove();button=null;if(typeof route==='function')route();};document.body.appendChild(button);}}
  const watched=new Set();store.get=k=>{const value=window.FXS.get(k);if(!watched.has(k)){watched.add(k);window.FXS.on(k,changed);}return value;};store.set=(k,v)=>window.FXS.set(k,v);
  if(typeof route==='function'&&!document.body.classList.contains('rlbody'))route();
 }
 if(window.FXS){connect();return;}
 const script=document.createElement('script');script.src='fxsync.js';script.onload=connect;script.onerror=()=>console.error('No se pudo conectar el avance compartido.');document.head.appendChild(script);
})();
/* Reparación 24-nov-2026 (reporte de Yuri y Angel, etiquetas):
   1) "SOBRE n" (pieza individual que el proveedor vende en paquete): la leyenda decía "1 PZ = n UNIDADES" y confundía;
      ahora dice cuántas piezas se toman por etiqueta (según la instrucción del SKU, normalmente 1).
      "POR n" queda como "TOMAR n PZ POR ETIQUETA".
   2) Sustitutos: en la etiqueta el SKU sale con el código de la pieza que se surte (sustituto), no con el código original. */
(()=>{
 if(window.__fxRep24)return;window.__fxRep24=true;
 const AB={ALESSIA:'ALM',REFACOM:'MTM',ITALIKA:'ITK',MRM:'MRM',KINGMOTO:'KM',TMMP:'TMMP',MAZ:'MAM',SAYTO:'SYM',WINMEX:'WIN'};
 const tomar=e=>{const m=String(e.sku||'').match(/TOMA[RN]?\s+(?:SOLO\s+)?(\d+)\s*PZ/i);return m?+m[1]:1};
 function skuReal(e){
  /* SKU de la etiqueta = piezas que de verdad se surten (misma regla que verificar_etiquetas.py del programa de reparto):
     posición + proveedor + código(s) + tipo. Nunca el código original de un sustituto ni un SKU viejo de Mercado Libre. */
  const t=String(e.sku||'').trim().split(/\s+/);const cs=e.comps||[];
  const pos=t[0]&&/^P\d/i.test(t[0])?t[0].toUpperCase():'';
  const codes=[...new Set(cs.map(c=>c.code))];
  const sups=[...new Set(cs.map(c=>(String(c.fk||'').split('-')[1]||'')))];
  const ab=sups.length===1?(AB[sups[0]]||''):'';
  const nf=e.nf||1;const tipo=e.tp==='C'?'COMPUESTO':e.tp==='P'?'INDIVIDUALX'+nf:e.tp==='S'?'INDIVIDUAL/'+nf:'INDIVIDUAL';
  return [pos,ab,codes.join(e.tp==='C'?' Y ':' / '),tipo].filter(Boolean).join(' ');
 }
 const fix=e=>e?Object.assign({},e,{sku:skuReal(e)}):e;
 try{
  if(typeof typeLine==='function'){const o=typeLine;window.typeLine=function(e){
   if(e&&e.tp==='S'){const n=tomar(e);return {rev:1,text:`INDIVIDUAL · TOMAR ${n} PZ`}}
   if(e&&e.tp==='P')return {rev:1,text:`TOMAR ${e.nf} PZ POR ETIQUETA`};
   return o.apply(this,arguments)}}
  if(typeof zplSeg==='function'){const o=zplSeg;window.zplSeg=function(g){return o.call(this,Object.assign({},g,{e:fix(g.e)}))}}
  if(typeof labelSVG==='function'){const o=labelSVG;window.labelSVG=function(e,sn,ref){return o.call(this,fix(e),sn,ref)}}
 }catch(err){console.error('fx rep24',err)}
})();
/* 7-dic-2026 (Angel): vista "Por envío" en la página de cada factura.
   Lo que va a cada envío se ve en términos de publicación de Mercado Libre (código ML, # de tarjeta, unidades ML, tipo)
   con las piezas que salen de esta factura y su caja; al final, lo que se queda en bodega por código del proveedor.
   Las publicaciones ya palomeadas en el envío aparecen como surtidas (mismas palomitas del envío). */
(()=>{
 if(window.__fxPorEnvio)return;window.__fxPorEnvio=true;
 const g=f=>{try{return f()}catch(e){return undefined}};
 const D=()=>g(()=>DATA),I=()=>g(()=>ISO),M=()=>g(()=>EM)||{};
 const es=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const nf=n=>Number(Math.round((+n||0)*10)/10).toLocaleString('es-MX');
 const css=`.fxpe-sw{display:inline-flex;gap:4px;margin-right:6px}.fxpe-sw button{border:1px solid #ccc;background:#fff;padding:7px 12px;border-radius:999px;font:inherit;font-weight:700;cursor:pointer}.fxpe-sw button[aria-pressed=true]{background:#111;color:#fff;border-color:#111}
 .fxpe h2.eg{margin:22px 0 4px;font-size:18px}.fxpe .em{color:#666;font-size:12.5px;margin-bottom:8px}.fxpe .ln{display:grid;grid-template-columns:72px 1fr;gap:10px;border:1px solid #e6e6e6;border-radius:12px;padding:10px;margin:8px 0;background:#fff}
 .fxpe .ln.ok{background:#F1FAF3;border-color:#BFE3C8}.fxpe .ln img.thumb{width:72px;height:72px;object-fit:contain}.fxpe .cm{font-weight:800;font-size:15px}.fxpe .no{display:inline-block;background:#111;color:#fff;border-radius:6px;padding:0 6px;margin-right:6px;font-weight:800}
 .fxpe .ti{font-size:13px;margin:2px 0 4px}.fxpe .tg{display:inline-block;padding:1px 8px;border-radius:999px;font-size:11.5px;font-weight:800;margin-right:6px;background:#FFE9D6;color:#A04A00}
 .fxpe .pc{display:flex;justify-content:space-between;gap:8px;font-size:13px;border-top:1px dashed #e3e3e3;padding-top:4px;margin-top:4px}.fxpe .pc .o{color:#777}.fxpe .pc b{white-space:nowrap}.fxpe .sv{display:inline-block;margin-top:4px;padding:1px 8px;border-radius:999px;background:#DDF1E3;color:#1F7A3E;font-weight:800;font-size:11.5px}
 .fxpe .qd{border-left:4px solid #8E44AD}.fxpe .mini{font-size:12px;color:#666}`;
 function addCss(){if(document.getElementById('fxpe-css'))return;const s=document.createElement('style');s.id='fxpe-css';s.textContent=css;(document.head||document.documentElement).appendChild(s)}
 function keyNow(){const iso=I();if(iso&&iso.k==='f')return iso.key;const h=location.hash||'';if(h.startsWith('#f-'))return decodeURIComponent(h.slice(3));return null}
 function linesOf(key){const d=D();const out={};
  if(d.envlin&&d.envlin[key])return d.envlin[key];
  const E=d.envios||{};for(const n in E){const L=(E[n]&&E[n].lines||[]).filter(l=>l.fk===key||(l.comps||[]).some(c=>c.fk===key));if(L.length)out[n]=L}return out}
 const ST={};let STload=null;
 function loadST(envs){const u=String(window.FX_SYNC_URL||'').trim();if(!u||!envs.length)return Promise.resolve();
  const ks=envs.map(n=>'fx-e-'+n).join(',');
  return fetch(u+(u.includes('?')?'&':'?')+'since=0&keys='+encodeURIComponent(ks),{cache:'no-store'}).then(r=>r.json()).then(j=>{(j.ch||[]).forEach(x=>{const n=String(x[1]).replace('fx-e-','');(ST[n]=ST[n]||{})[x[2]]=x[3]==='true'||x[3]===true})}).catch(()=>{})}
 function doneLine(n,l){const s=ST[n]||{};let loc={};try{loc=JSON.parse(localStorage.getItem('fx-e-'+n)||'{}')}catch(_){}
  const ks=(l.comps||[]).map(c=>l.cml+'|'+c.code);return ks.length&&ks.every(k=>s[k]===true||loc[k]===true)}
 function ordE(a,b){const m=M();const fa=(m[a]&&m[a].fecha)||'9',fb=(m[b]&&m[b].fecha)||'9';return fa.localeCompare(fb)||String(a).localeCompare(String(b),undefined,{numeric:true})}
 function cajaTxt(F,code,c){const it=(F.items||[]).find(i=>i.code===code);const v=(c&&c.caja)||(it&&it.caja)||'';if(!v)return '';try{if(typeof cjItemFmt==='function'&&it)return cjItemFmt(F,it)}catch(_){}try{if(typeof cjFmt==='function')return cjFmt(F,v)}catch(_){}return 'Caja '+v}
 function im(u,alt,big){try{if(typeof img==='function')return img(u,alt,big)}catch(_){}return u?`<img class="thumb" src="${es(u)}" alt="">`:''}
 function render(box,key,st){const d=D();const F=d.facturas[key];const m=M();const LN=linesOf(key);const envs=Object.keys(LN).sort(ordE);
  const q=(st.q||'').trim().toUpperCase();const tpn=t=>t==='C'?'Compuesto':t==='P'?'Individual por ':t==='S'?'Individual sobre ':'';
  const ftit=fk=>{const x=d.facturas&&d.facturas[fk];if(x)return x.title;const t=String(fk).replace(/^[CE]-/,'');return /^STOCK/i.test(t)?'stock de bodega ('+t.replace(/^STOCK-(CVC|EM)-?/i,'').replace(/-/g,' ').toLowerCase()+')':t.replace(/-/g,' ')};
  let h='';
  envs.filter(n=>!st.f||st.f==='all'||st.f===n).forEach(n=>{
   let L=LN[n];if(q)L=L.filter(l=>(l.cml+' '+l.tit+' '+(l.comps||[]).map(c=>c.code).join(' ')+' '+(l.no||'')).toUpperCase().includes(q));
   if(st.s==='pend')L=L.filter(l=>!doneLine(n,l));if(st.s==='done')L=L.filter(l=>doneLine(n,l));
   const all=LN[n];const pz=all.reduce((s,l)=>s+(l.comps||[]).filter(c=>c.fk===key).reduce((a,c)=>a+(+c.pz||0),0),0);const ok=all.filter(l=>doneLine(n,l)).length;
   if(!L.length&&q)return;
   const em=m[n]||{};
   h+=`<h2 class="eg">Envío ${es(em.num||n)}${em.dia?' · '+es(em.dia):''}</h2><div class="em">${all.length} publicaciones · ${nf(all.reduce((s,l)=>s+(+l.u||0),0))} u. ML · ${nf(pz)} pz de esta factura · <b>${ok} de ${all.length} surtidas</b>${em.dest?' · '+es(em.dest):''}</div>`;
   h+=L.slice().sort((a,b)=>(+a.no||0)-(+b.no||0)).map(l=>{const dn=doneLine(n,l);const cs=(l.comps||[]).slice().sort((a,b)=>(b.fk===key)-(a.fk===key));
    return `<div class="ln${dn?' ok':''}">${im(l.img,l.tit,l.big)}<div style="min-width:0"><div class="cm"><span class="no">#${es(l.no)}</span>${es(l.cml)} · ${nf(l.u)} u. ML</div><div class="ti">${l.tp&&l.tp!=='I'?`<span class="tg">${tpn(l.tp)}${l.tp==='C'?'':es(l.nf)}</span>`:''}${es(l.tit)}</div>`+
     cs.map(c=>`<div class="pc"><span>${c.fk===key?'':`<span class="o">De ${es(ftit(c.fk))} · </span>`}<b>${es(c.code)}</b>${c.fk===key&&cajaTxt(F,c.code,c)?' · '+es(cajaTxt(F,c.code,c)):''}</span><b>${nf(c.pz)} pz</b></div>`).join('')+
     (window.fxNotaLinea?window.fxNotaLinea(F,key,n,l):'')+(dn?'<span class="sv">Surtido en el envío</span>':'')+`</div></div>`}).join('')||'<p class="mini">Nada con ese filtro.</p>'});
  if(!st.f||st.f==='all'||st.f==='queda'){let Q=(F.items||[]).filter(i=>(+i.stay||0)>0);if(q)Q=Q.filter(i=>(i.code+' '+i.desc).toUpperCase().includes(q));
   if(Q.length&&st.s!=='done'){h+=`<h2 class="eg">Se queda en bodega</h2><div class="em">${Q.length} códigos · ${nf(Q.reduce((s,i)=>s+(+i.stay||0),0))} pz · por código del proveedor</div>`+
    Q.sort((a,b)=>String(a.caja||'~').localeCompare(String(b.caja||'~'),undefined,{numeric:true})||a.code.localeCompare(b.code)).map(i=>`<div class="ln qd">${im(i.img,i.desc,i.big)}<div style="min-width:0"><div class="cm">${es(i.code)} · ${nf(i.stay)} pz</div><div class="ti">${es(i.desc)}</div>${cajaTxt(F,i.code)?`<div class="mini">${es(cajaTxt(F,i.code))}</div>`:''}${window.fxNotaQueda?window.fxNotaQueda(i):''}</div></div>`).join('')}}
  box.innerHTML=h||'<p class="mini">Esta factura no tiene piezas en envíos.</p>'}
 function mount(){const key=keyNow();if(!key)return;const d=D();if(!d||!d.facturas||!d.facturas[key])return;
  const tools=document.querySelector('main .tools');const lst=document.querySelector('main .lst');if(!tools||!lst||tools.querySelector('.fxpe-sw'))return;
  addCss();let pv='envio';try{pv=localStorage.getItem('fx-fview')||'envio'}catch(_){}const st={on:pv!=='producto',q:'',f:'all',s:'all'};
  /* 9-dic-2026 (Angel, por Yuridia): botón "Por producto" para regresar a la vista anterior de la factura: cada código con su reparto por envío (día y fecha), "Ya separado" y "Observación". La vista que se escoge se recuerda. */
  const sw=document.createElement('div');sw.className='fxpe-sw';sw.innerHTML='<button type="button" data-pv="envio" aria-pressed="true">Por envío</button><button type="button" data-pv="producto" aria-pressed="false">Por producto</button>';tools.insertBefore(sw,tools.firstChild);
  const box=document.createElement('div');box.className='fxpe';lst.parentNode.insertBefore(box,lst.nextSibling);
  const hide=['.lst','.tl','.bxsum','.boxsum'];
  const apply=()=>{sw.querySelectorAll('[data-pv]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.pv==='envio')===st.on));try{localStorage.setItem('fx-fview',st.on?'envio':'producto')}catch(_){}lst.style.display=st.on?'none':'';box.style.display=st.on?'':'none';document.querySelectorAll('main .tl').forEach(x=>x.style.display=st.on?'none':'');
   const vw=tools.querySelector('.vw');if(vw&&st.on)vw.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));const so=tools.querySelector('label.sel');if(so)so.style.display=st.on?'none':'';
   if(st.on){render(box,key,st);const c=tools.querySelector('.cnt');if(c)c.textContent=''}};
  sw.onclick=e=>{const b=e.target.closest('[data-pv]');if(!b)return;const on=b.dataset.pv==='envio';if(on===st.on)return;st.on=on;apply();if(!on){const v=tools.querySelector('.vw [aria-pressed]');const c=tools.querySelector('.vw [data-v="code"]');if(c&&!tools.querySelector('.vw [aria-pressed="true"]'))c.click()}};
  const vw=tools.querySelector('.vw');if(vw)vw.addEventListener('click',e=>{if(e.target.closest('[data-v]')){st.on=false;apply()}});
  const q=document.querySelector('main .q');if(q)q.addEventListener('input',()=>{st.q=q.value;if(st.on)render(box,key,st)});
  const sg=tools.querySelector('.sg');if(sg)sg.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){st.s=b.dataset.s;if(st.on)render(box,key,st)}});
  const fl=document.querySelector('main .fl');if(fl)fl.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){st.f=b.dataset.f;if(st.on)render(box,key,st)}});
  apply();const envs=Object.keys(linesOf(key));loadST(envs).then(()=>{if(st.on)render(box,key,st)})}
 const run=()=>{try{mount()}catch(e){console.error('fx por envío',e)}};
 new MutationObserver(()=>run()).observe(document.documentElement,{childList:true,subtree:true});
 if(document.readyState!=='loading')setTimeout(run,0);else addEventListener('DOMContentLoaded',run);
})();
/* 9-dic-2026 (Angel, por Yuridia): en la página del envío, selector "Por pedido / Por factura" en los botones de facturas.
   "Por pedido" junta en un solo botón las facturas de la misma marca y el mismo pedido (p. ej. REFACOM con 16 facturas);
   "Por factura" deja los botones como están. No cambia el surtido, las palomitas ni las etiquetas. Se recuerda la opción. */
(()=>{
 if(window.__fxPorPedido)return;window.__fxPorPedido=true;
 const g=f=>{try{return f()}catch(e){return undefined}};
 const D=()=>g(()=>DATA),I=()=>g(()=>ISO);
 const es=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const nf=n=>Number(Math.round((+n||0)*10)/10).toLocaleString('es-MX');
 let GF=null; // facturas del pedido escogido
 const lid=e=>e.k||(e.cml+'|'+e.comps.map(c=>c.code).join('+')+(e.ag?'|ag':''));
 function applyFilter(){const lst=document.querySelector('main .lst');if(!lst)return;
  const iso=I(),d=D();if(!iso||!d)return;const E=d.envios&&d.envios[iso.key];if(!E)return;
  let ok=null;if(GF){ok=new Set(E.lines.filter(e=>GF.has(e.fk)||(e.comps||[]).some(c=>GF.has(c.fk))).map(lid))}
  lst.querySelectorAll('.card').forEach(c=>{const x=c.querySelector('input[data-k]');const v=!ok||(x&&ok.has(x.dataset.k));c.style.display=v?'':'none'});
  lst.querySelectorAll('.list').forEach(L=>{const vis=[...L.children].some(c=>c.style.display!=='none');const h=L.previousElementSibling;L.style.display=vis?'':'none';if(h&&h.classList.contains('group'))h.style.display=vis?'':'none'});
  lst.querySelectorAll('section.spblock,section.bodblk').forEach(s=>{const vis=[...s.querySelectorAll('.card')].some(c=>c.style.display!=='none');s.style.display=vis?'':'none'})}
 function mount(){const iso=I(),d=D();if(!iso||iso.k!=='e'||!d||iso.sec)return;
  const dl=document.querySelector('main .dl');if(!dl||dl.hidden||dl.dataset.fxpp)return;
  const chips=[...dl.querySelectorAll('[data-d]')].filter(b=>b.dataset.d!=='all');if(chips.length<2)return;
  const grp={};chips.forEach(b=>{const F=d.facturas&&d.facturas[b.dataset.d];if(!F)return;const br=String(F.title||'').split(' · ')[0];const k=br+'|'+(F.pedido||'');(grp[k]=grp[k]||{br,ped:F.pedido||'',fs:[],chips:[]}).fs.push(b.dataset.d);grp[k].chips.push(b)});
  const multi=Object.values(grp).filter(x=>x.fs.length>1);if(!multi.length)return;
  dl.dataset.fxpp='1';
  const E=d.envios[iso.key];const uOf=fs=>E.lines.filter(e=>fs.includes(e.fk)).reduce((s,e)=>s+e.u,0);
  const sw=document.createElement('span');sw.className='fxpe-sw';sw.style.marginRight='8px';
  sw.innerHTML='<button type="button" data-pp="pedido" aria-pressed="false">Por pedido</button><button type="button" data-pp="factura" aria-pressed="true">Por factura</button>';
  dl.insertBefore(sw,dl.firstChild);
  const gch=multi.map((x,i)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.pg=String(i);b.setAttribute('aria-pressed','false');
   let logo='';try{if(typeof blogo==='function')logo=blogo(x.br)}catch(_){}
   b.innerHTML=`${logo}${es(x.br)} · pedido ${es(x.ped)} · ${x.fs.length} facturas <span class="n">${nf(uOf(x.fs))} u</span>`;b.style.display='none';
   const after=x.chips[0];after.parentNode.insertBefore(b,after);return b});
  let mode='factura';try{mode=localStorage.getItem('fx-eview')||'factura'}catch(_){}
  const setMode=m=>{mode=m;try{localStorage.setItem('fx-eview',m)}catch(_){}
   sw.querySelectorAll('[data-pp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pp===m));
   gch.forEach(b=>b.style.display=m==='pedido'?'':'none');
   multi.forEach(x=>x.chips.forEach(c=>c.style.display=m==='pedido'?'none':''));
   if(m==='factura'&&GF){GF=null;const all=dl.querySelector('[data-d="all"]');if(all)all.click();applyFilter()}};
  sw.addEventListener('click',e=>{const b=e.target.closest('[data-pp]');if(b){e.stopPropagation();setMode(b.dataset.pp)}},true);
  dl.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');
   if(b){e.stopPropagation();const x=multi[+b.dataset.pg];const all=dl.querySelector('[data-d="all"]');GF=null;if(all)all.click();GF=new Set(x.fs);
    dl.querySelectorAll('[data-d],[data-pj],[data-pg]').forEach(c=>c.setAttribute('aria-pressed',c===b));applyFilter();return}
   if(e.target.closest('[data-d],[data-pj]')){GF=null;setTimeout(applyFilter,0)}},true);
  const lst=document.querySelector('main .lst');if(lst)new MutationObserver(()=>{if(GF)applyFilter()}).observe(lst,{childList:true});
  setMode(mode)}
 const run=()=>{try{mount()}catch(e){console.error('fx por pedido',e)}};
 new MutationObserver(()=>run()).observe(document.documentElement,{childList:true,subtree:true});
 if(document.readyState!=='loading')setTimeout(run,0);else addEventListener('DOMContentLoaded',run);
})();
/* 15-dic-2026 (Angel): notas de surtido en las tarjetas de la página de cada factura.
   1) Divisores y multiplicadores: la instrucción del SKU de la publicación en palabras (paquete de N, tomar N pz, juntar N pz).
      Si la publicación está como individual en el RGP pero su SKU trae la instrucción, se avisa (el reparto no la aplicó).
   2) Piezas que son parte de un compuesto: de esta factura solo se saca esta pieza; la foto es ilustrativa del compuesto armado.
   Los datos los agrega notas_factura.py (programa de reparto) a cada pieza: comp, fotode, dest[].ins. */
(()=>{
 if(window.__fxNotas15)return;window.__fxNotas15=true;
 const es=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const N=n=>Number(Math.round((+n||0)*10)/10).toLocaleString('es-MX');
 const pl=(n,a,b)=>(+n===1?a:b);
 /* Instrucción con cantidades: qué sacar de la factura, qué hacer y cuántas etiquetas. pz = piezas de ESTA factura para esa publicación, u = unidades ML. */
 function insTxt(x,pz,u){if(!x)return '';const n=+x.n||1,t=+x.t||1;pz=+pz||0;u=+u||0;
  /* 26-dic-2026 (Angel): QXIO33060 (envío 274) decía "paquete de 2 pz, son 2 piezas sueltas, 1 etiqueta por pieza" y la caja ENDIR-3213-0203 trae 4 direccionales (2 pares).
     El "SE TOMA N PZ" del SKU no siempre cuenta piezas físicas, así que la instrucción ya no cuenta piezas: dice en cuántas partes iguales se divide cada paquete (factor SOBRE) y cuántas etiquetas van. */
  if(x.k==='S'){const partes=pz*n,sobra=partes-u;
   return `Saca ${N(pz)} ${pl(pz,'paquete','paquetes')} de esta factura. Ábre${pz===1?'lo':'los'} y divide lo que trae cada paquete en <b>${n} partes iguales</b> (${N(partes)} ${pl(partes,'parte','partes')} en total). Cada parte es 1 unidad de la publicación (como en la foto): pon 1 etiqueta por parte, <b>${N(u)} ${pl(u,'etiqueta','etiquetas')}</b>.`+
    (sobra>0?` Las ${N(sobra)} partes que sobran se quedan en bodega.`:sobra<0?` <b>Faltan ${N(-sobra)} partes</b>: avisa a oficina.`:'')}
  if(x.k==='P'){const nec=u*n;
   return (x.say?`SAYTO: la caja puede traer varias direccionales, pero cada pieza de la factura es 1 direccional; cuenta piezas sueltas, no cajas. `:'')+`Saca ${N(pz)} pz de esta factura. Junta ${n} pz por etiqueta: <b>${N(u)} ${pl(u,'etiqueta','etiquetas')}</b> (${N(nec)} pz).`+(pz&&pz<nec?` Con lo de esta factura alcanza para ${N(Math.floor(pz/n))}; <b>faltan ${N(nec-pz)} pz</b>.`:'')}
  return es(x.txt)}
 const skuNota=(t,o,c)=>`<div class="fxnf sku"><b>Sustituto:</b> esta publicación se armaba con ${es(o||'otro código')} (${es(t)}). Ahora va ${es(c||'otra pieza')}. Revisa que la cantidad por etiqueta sea la misma que antes; si no cuadra, avisa a oficina antes de etiquetar.</div>`;
 const css=`.fxnf{margin:6px 0;padding:7px 9px;border-radius:9px;font-size:13px;line-height:1.35;border-left:4px solid}
 .fxnf b{font-weight:800}.fxnf.ins{background:#E6F6F3;border-color:#0F766E;color:#0B4F4A}.fxnf.cmp{background:#FFF1E6;border-color:#C2410C;color:#7A2E07}
 .fxnf.alr{background:#FDECEC;border-color:#B42318;color:#7A1A12}.fxnf.sku{background:#F2F4F7;border-color:#667085;color:#344054}
 @media (prefers-color-scheme:dark){.fxnf.ins{background:#0E2E2B;color:#BFF3EA}.fxnf.cmp{background:#3B1D0E;color:#FFD9BF}.fxnf.alr{background:#3A1414;color:#FFD0CC}.fxnf.sku{background:#22262E;color:#D0D5DD}}`;
 function addCss(){if(document.getElementById('fxnf-css'))return;const s=document.createElement('style');s.id='fxnf-css';s.textContent=css;(document.head||document.documentElement).appendChild(s)}
 function notas(i){
  if(!i||!i.code)return '';const code=String(i.code).toUpperCase();let h='';const vis={};
  (i.dest||[]).forEach(d=>{const k=d.env+'|'+d.cml;if(vis[k])return;
   if(d.ins){vis[k]=1;h+=`<div class="fxnf ins"><b>Instrucción (envío ${es(((typeof EM!=='undefined'&&EM&&EM[d.env])||{}).num||d.env)} · ${es(d.cml)}):</b> ${insTxt(d.ins,d.pz,d.ins.u)}</div>`}
   else if(d.skuins){vis[k]=1;h+=skuNota(d.skuins,d.skuorig,i.code)}});
  const dc=(i.dest||[]).filter(d=>d.tp==='C');const fo=i.fotode;const cp=(i.comp||[]);
  const base=c=>String(c).toUpperCase().replace(/-\d{3}$/,'');const otros=cs=>[...new Set((cs||[]).filter(c=>String(c).toUpperCase()!==code&&!(/-\d{3}$/.test(code)&&base(c)===base(code))))];
  if(dc.length||(fo&&fo.tp==='C')||(!(i.dest||[]).length&&cp.length)){
   const c0=fo&&fo.tp==='C'?fo:cp[0]||null;const w=dc.length?[...new Set(dc.flatMap(d=>d.w||[]))]:otros(c0&&c0.codes);
   const fotoC=!!(fo&&fo.tp==='C');
   h+=`<div class="fxnf cmp"><b>Parte de un compuesto.</b> De esta factura solo se saca esta pieza (${es(i.code)})`+
     (w.length?`; el compuesto se arma con ${es(w.join(' + '))}`:'')+'.'+
     (fotoC?` La foto es ilustrativa del compuesto armado${c0&&c0.tit?' ('+es(c0.tit)+')':''}: no hay foto de la pieza sola.`:'')+
     (fotoC&&String(i.desc||'').trim()===String(fo.tit||'').trim()?' La descripción también es la del compuesto.':'')+`</div>`}
  return h}
 /* Vista "Por envío": notas por publicación (piezas de esta factura) y por pieza que se queda en bodega. */
 window.fxNotaLinea=function(F,key,env,l){try{addCss();const items=(F&&F.items)||[];let h='';const vis={};
  (l.comps||[]).filter(c=>c.fk===key).forEach(c=>{const i=items.find(x=>x.code===c.code);if(!i)return;
   const d=(i.dest||[]).find(x=>String(x.env)===String(env)&&x.cml===l.cml);
   if(d&&!vis[c.code]&&d.ins){vis[c.code]=1;const pzc=(l.comps||[]).filter(y=>y.fk===key&&y.code===c.code).reduce((a,y)=>a+(+y.pz||0),0);h+=`<div class="fxnf ins"><b>Instrucción:</b> ${insTxt(d.ins,pzc,l.u)}</div>`}
   else if(d&&!vis[c.code]&&d.skuins){vis[c.code]=1;h+=skuNota(d.skuins,d.skuorig,c.code)}
   if(l.tp==='C'){const w=[...new Set((l.comps||[]).map(x=>x.code).filter(x=>x!==c.code))];
    h+=`<div class="fxnf cmp"><b>Parte de un compuesto.</b> De esta factura solo se saca ${es(c.code)}${w.length?'; se junta con '+es(w.join(' + ')):''}. La foto es del compuesto armado.</div>`}});
  return h}catch(e){console.error('fx nota linea',e);return ''}};
 window.fxNotaQueda=function(i){try{addCss();return notas(Object.assign({},i,{dest:[]}))}catch(e){return ''}};
 try{
  if(typeof pcLine==='function'){const o=pcLine;window.pcLine=function(F,i){let a='';try{a=o.apply(this,arguments)}catch(e){console.error(e)}
   let b='';try{addCss();b=notas(i)}catch(e){console.error('fx notas',e)}return a+b};
   if(typeof route==='function'&&!document.body.classList.contains('rlbody')&&document.querySelector('article.card'))route()}
 }catch(err){console.error('fx notas15',err)}
})();
