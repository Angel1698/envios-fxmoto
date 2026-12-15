const fmt=n=>(Math.round(n*10)/10).toLocaleString('es-MX');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get:k=>FXAPP.progressGet(k),set:(k,v)=>FXAPP.progressSet(k,v)};
const ADMIN=MODE==='admin';
const IM=i=>i==null?null:(typeof i==='string'?i:DATA.imgs[i]);
function img(i,alt,big){const s=IM(i);const b=big||(typeof i==='string'?i:'');return s?`<button type="button" class="zbtn" data-big="${esc(b)}" data-small="${esc(s)}" data-alt="${esc(alt)}" aria-label="Ver foto en grande"><img class="thumb" src="${esc(s)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer"><span class="zic" aria-hidden="true">⤢</span></button>`:`<div class="ph">Sin foto</div>`}
function openZoom(b){let o=document.getElementById('zoom');if(!o){o=document.createElement('div');o.id='zoom';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML='<button type="button" class="zclose" aria-label="Cerrar">✕ Cerrar</button><img alt=""><div class="zcap"></div>';document.body.appendChild(o);o.addEventListener('click',e=>{if(e.target.tagName!=='IMG')closeZoom()})}
 const im=o.querySelector('img');im.onerror=()=>{if(im.src!==b.dataset.small){im.src=b.dataset.small;o.querySelector('.zcap').textContent=b.dataset.alt+' · (sin conexión a la foto original, se muestra la miniatura)'}};
 im.src=b.dataset.big||b.dataset.small;im.alt=b.dataset.alt;o.querySelector('.zcap').textContent=b.dataset.alt;o.hidden=false;document.body.classList.add('zopen');o.querySelector('.zclose').focus()}
function closeZoom(){const o=document.getElementById('zoom');if(o){o.hidden=true;o.querySelector('img').removeAttribute('src')}document.body.classList.remove('zopen')}
document.addEventListener('click',e=>{const b=e.target.closest('.zbtn');if(b){e.preventDefault();openZoom(b)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeZoom()});
const EM=DATA.envmeta;
const BRANDS=[['MOTO AZCAPOTZALCO',/azcapotzalco|marfer/i],['ALESSIA',/alessia/i],['REFACOM',/refacom/i],['SAYTO',/sayto/i],['MRM',/\bmrm\b|roda/i],['KINGMOTO',/king ?moto/i],['TMMP',/tmmp/i],['WINMEX',/winmex/i],['ITALIKA',/italika/i]];
function blogo(s){s=String(s||'');for(const [k,r] of BRANDS)if(r.test(s))return DATA.blogos&&DATA.blogos[k]?`<img class="blogo" src="${DATA.blogos[k]}" alt="${k}">`:'';return ''}
const EORD=Object.keys(EM).sort((a,b)=>(a.startsWith('S')?0:1)-(b.startsWith('S')?0:1)||a.localeCompare(b));
const ord=e=>EORD.indexOf(e);
const THIS=new Set(DATA.week?DATA.week.envs:['241','242','243','276','277','278','279','280']);
const phase=e=>e.startsWith('S')?'prev':(THIS.has(e)?'now':'later');
const PCLS={prev:'c-next',now:'c-now',later:'c-later'};
const big=t=>t==='Grande'||t==='Extragrande';
const elabel=e=>e.startsWith('S')?`Ya salió · ${EM[e].dia.replace(' (ya salió)','')} · ${EM[e].dest}`:`Envío ${e} · ${EM[e].dia}`;
const bodName=b=>b==='G'?'grandes':'medianos';
function link(kind,key){return kind==='r'?'#resumen':`#${kind}-${key}`}
const isoUrl=k=>DATA.links&&DATA.links[k]?BASE+DATA.links[k]:null;
/* ---------- tipos de publicación ---------- */
const TPC={C:'tc',P:'tp',S:'ts',I:'ti'};
const TPG={C:'Compuestos',P:'Individual por',S:'Individual sobre',I:'Individuales'};
const tpTitle=(t,n)=>t==='C'?'COMPUESTO':t==='P'?'INDIVIDUAL POR '+n:t==='S'?'INDIVIDUAL SOBRE '+n:'INDIVIDUAL';
const tpShort=(t,n)=>t==='C'?'Compuesto':t==='P'?'Por '+n:t==='S'?'Sobre '+n:'';
function tpHelp(t,n,k){return t==='C'?`Se arma con ${k} piezas distintas. Junta todas las piezas antes de etiquetar.`:t==='P'?`Cada unidad lleva ${n} piezas.`:t==='S'?`Cada pieza del proveedor rinde ${n} unidades.`:''}
const tband=(t,n,txt)=>`<div class="tband ${TPC[t]}"><b>${tpTitle(t,n)}</b><span>${txt}</span></div>`;
/* ---------- factura ---------- */
function itemBod(i){const g=i.dest.filter(d=>d.cml&&big(d.tam)).reduce((s,d)=>s+d.pz,0),m=i.dest.filter(d=>d.cml&&!big(d.tam)).reduce((s,d)=>s+d.pz,0);
 const sg=i.dest.filter(d=>d.env.startsWith('S')).reduce((a,d)=>{if(EM[d.env].size==='G')a[0]+=d.pz;else a[1]+=d.pz;return a},[0,0]);
 const G=g+sg[0],M=m+sg[1];return {bod:(G||M)?(G>=M?'G':'M'):(big(i.tam0)?'G':'M'),mixed:G>0&&M>0}}
function dsize(d){return EM[d.env]?EM[d.env].size:'M'}
function aggDest(i){const m={};i.dest.forEach(d=>{const k=d.env+'|'+dsize(d)+'|'+(d.tp||'I')+'|'+(d.nf||1);(m[k]=m[k]||{env:d.env,sz:dsize(d),pz:0,tp:d.tp||'I',nf:d.nf||1,w:d.w||[]}).pz+=d.pz});return Object.values(m).sort((a,b)=>ord(a.env)-ord(b.env))}
function itemTp(i){const s=new Set(i.dest.map(d=>d.tp||'I'));return s.has('C')?'C':s.has('P')?'P':s.has('S')?'S':'I'}
const cjParse=(F,c)=>{if(typeof F==='string')F=DATA.facturas[F];const m=String(c||'').match(/^([A-Z]) (\d+)(?:-(\d+))?$/);if(!m||!F||!F.cajas||!F.cajas.groups[m[1]])return null;const G=F.cajas.groups[m[1]];return {g:m[1],a:+m[2],b:m[3]?+m[3]:+m[2],n:G.n,alm:G.alm||''}};
const almTxt=p=>p.alm?'Almacén '+p.alm:'almacén por confirmar';
const cjFmt=(F,c)=>{const p=cjParse(F,c);if(!p)return 'Caja '+c;return `Grupo ${p.g} · ${almTxt(p)} · caja${p.a===p.b?'':'s'} ${p.a===p.b?p.a:p.a+' a '+p.b} de ${p.n}`};
const cjShort=(F,c)=>{const p=cjParse(F,c);if(!p)return 'Caja '+c;return `${p.alm?'Alm '+p.alm:'Grupo '+p.g} · ${p.a===p.b?p.a:p.a+'-'+p.b}/${p.n}`};
const cjItemFmt=(F,i)=>{if(typeof F==='string')F=DATA.facturas[F];if(!F.cajas||!F.cajas.globalNumbering)return cjFmt(F,i.caja);const B=F.cajas.blocks.filter(b=>b.code===i.code);if(!B.length)return cjFmt(F,i.caja);return B.map(b=>{const G=F.cajas.groups[b.g],rack=b.rack||(G&&G.alm)||'';return (F.cajas.singleSequence?'':`Grupo ${b.g} · `)+(rack?`Rack 1 ${rack} · `:'')+(b.a===b.b?`caja ${b.a}`:`cajas ${b.a} a ${b.b}`)+(B.length>1&&b.pz>0?` (${fmt(b.pz)} pz)`:'')}).join('; ')};
const cjItemOrder=(F,a,b)=>{const first=i=>F.cajas.blocks.filter(x=>x.code===i.code).sort((x,y)=>(F.cajas.singleSequence?0:x.g.localeCompare(y.g))||x.a-y.a)[0];const x=first(a),y=first(b);return (!x)-(!y)||(x&&y?((F.cajas.singleSequence?0:x.g.localeCompare(y.g))||x.a-y.a):0)||a.code.localeCompare(b.code)};
const bxName=(b,F)=>{const G=F&&F.cajas&&F.cajas.groups[b.g];const al=G&&G.alm?`Almacén ${G.alm} · `:'';return al+(b.a===b.b?`Caja ${b.a}`:`Cajas ${b.a} a ${b.b}`)+(G?` de ${G.n}`:'')};
const bxN=b=>b.b-b.a+1;
function bxState(F,b){const i=F.items.find(x=>x.code===b.code);if(!i)return {st:'na',i:null,go:0,stay:0,envs:[]};const go=i.qty-i.stay;const envs=[...new Set(i.dest.map(d=>d.env))].sort((a,c)=>ord(a)-ord(c));return {st:i.stay>=i.qty?'queda':i.stay>0?'mixta':'va',i,go,stay:i.stay,envs}}
function boxSummary(F){const C=F.cajas;if(C.globalNumbering)return `<div class="bxsum"><b>${C.total} bultos documentados en total.</b><p class="mini">${esc(C.src)}</p></div>`;let va=0,qd=0,mx=0,pva=0,pqd=0;C.blocks.forEach(b=>{const s=bxState(F,b);const n=bxN(b);if(s.st==='va'){va+=n;pva+=b.pz}else if(s.st==='queda'){qd+=n;pqd+=b.pz}else{mx+=n;pva+=s.go;pqd+=s.stay}});
 const tot=Object.values(C.groups).reduce((s,g)=>s+g.n,0);const qb=C.blocks.filter(b=>bxState(F,b).st==='queda').map(b=>bxName(b,F)+' ('+b.code+')');
 return `<div class="bxsum"><div class="bxk"><b>${tot}</b><span>cajas en ${Object.keys(C.groups).length} grupos</span></div><div class="bxk va"><b>${va}</b><span>van completas a envío</span></div>${mx?`<div class="bxk mx"><b>${mx}</b><span>se abren: parte a envío, parte se queda</span></div>`:''}<div class="bxk qd"><b>${qd}</b><span>se quedan cerradas en bodega</span></div>
  <p class="mini">${qb.length?'<b>No abras</b> '+esc(qb.join(', '))+': se quedan completas en bodega. ':''}Cada grupo es un almacén de ALESSIA y trae su propia numeración. En la etiqueta de ALESSIA de cada caja busca el almacén (abajo, por ejemplo ALMACEN-100) y el número de caja (por ejemplo 19/25). Así sabes de qué grupo es. ${C.src?esc(C.src)+'.':''}</p></div>`}
function boxList(F,bl,bdone){const C=F.cajas;const edo=F.bod==='EDOMEX';
 return Object.keys(C.groups).sort().map(g=>{const r=bl.filter(b=>b.g===g).sort((x,y)=>x.a-y.a);if(!r.length)return '';const G=C.groups[g];
  return `<div class="group"><h2>Grupo ${g} · ${G.alm?'Almacén '+esc(G.alm):'almacén por confirmar'} · ${G.n} cajas</h2><span class="mono">${esc(G.desc||'')}</span></div><div class="bxl">${r.map(b=>{const s=bxState(F,b);const i=s.i;const k=b.g+b.a;
   const dst=s.st==='queda'?`<span class="bxs qd">Se queda en bodega · no abrir</span>`:s.st==='mixta'?`<span class="bxs mx">Abrir: ${fmt(s.go)} pz a ${s.envs.map(e=>e.startsWith('S')?'ya salió':'envío '+e).join(', ')} · ${fmt(s.stay)} pz se quedan</span>`:`<span class="bxs va">Toda va a ${s.envs.map(e=>e.startsWith('S')?'envío que ya salió':'envío '+e).join(', ')}</span>`;
   return `<article class="bx ${s.st}${bdone[k]?' done':''}">${i?img(i.img,i.desc,i.big):''}<div class="bxb"><div class="bxh"><span class="bxn">${bxName(b,F)}</span><span class="mono">${bxN(b)} caja${bxN(b)>1?'s':''}</span></div>
    <div><span class="code">${esc(b.code)}</span> <span class="mono">· ${b.pz>0?fmt(b.pz)+' pz':(()=>{const sb=C.blocks.filter(x=>x.code===b.code&&x.g===b.g).sort((x,y)=>x.a-y.a);return (i?fmt(i.qty-(C.blocks.filter(x=>x.code===b.code&&x.pz>0).reduce((s,x)=>s+x.pz,0)))+' pz entre ':'pz entre ')+(sb.length>1?'las cajas '+sb.map(x=>x.a).join(', '):'esta caja')})()}</span></div>${b.pz>0?'':`<div class="mini" style="color:#8A4B00">La lista de empaque no dice cuántas piezas trae cada caja. Cuéntalas al abrir.</div>`}<div class="desc">${esc(i?i.desc:'')}</div>${dst}
    <label class="tick"><input type="checkbox" data-bx="${k}" ${bdone[k]?'checked':''}> Caja revisada</label></div></article>`}).join('')}</div>`}).join('')}
function renderFactura(key,root){
 const F=DATA.facturas[key];let OB;const edo=F.bod==='EDOMEX';const KEY='fx-f-'+key;let done=store.get(KEY);
 const items=F.items;let all=0,stay=0;const tot={};
 items.forEach(i=>{all+=i.qty;stay+=i.stay;i.envs=new Set();i.dest.forEach(d=>{tot[d.env]=(tot[d.env]||0)+d.pz;i.envs.add(d.env)});if(i.stay>0)i.envs.add('queda');Object.assign(i,itemBod(i));i.tp=itemTp(i)});
 const envs=Object.keys(tot).sort((a,b)=>ord(a)-ord(b));
 const nT=t=>items.filter(i=>i.tp===t).length;
 root.innerHTML=`<div class="docHead"><div><div class="eyebrow">${F.tipo_documento==='REMISION'?'Remisión':'Factura'} · ${edo?'Edo. Méx.':'Cuernavaca'}</div><h1><span class="pedtag">Pedido ${esc(F.pedido)}</span> ${blogo(F.title)}${esc(F.title)}</h1></div>
  <div class="meta"><span>Nuestro pedido <b>${esc(F.pedido)}</b></span>${F.doc?`<span><b>${esc(F.doc)}</b></span>`:''}<span>${F.encamino?"Estado":"Llegó"} <b>${esc(F.llego)}</b></span>${F.bultos?`<span><b>${esc(F.bultos)}</b></span>`:''}${F.recibio?`<span>Recibió <b>${esc(F.recibio)}</b></span>`:''}<span><b>${fmt(all)}</b> piezas</span></div></div>
  ${parcialNote([key])}
  ${ADMIN?shareBar('f',key,'Pedido '+F.pedido+' · '+F.title):''}
  ${obsPanel()}
  <div class="sbar"><input type="search" class="q" placeholder="Buscar código o descripción" aria-label="Buscar código">${FXX.scanBtn()}</div><div class="tools"><label class="sel">Ordenar <select class="so"><option value="env">Por envío más próximo</option><option value="code">Por código</option><option value="caja">Por caja</option><option value="qmax">Más piezas primero</option><option value="qmin">Menos piezas primero</option></select></label>
  <div class="seg sg"><button data-s="all" aria-pressed="true">Todos</button><button data-s="pend" aria-pressed="false">Pendientes</button><button data-s="done" aria-pressed="false">Separados</button></div>${F.cajas?'<div class="seg vw"><button data-v="caja" aria-pressed="true">Por caja</button><button data-v="code" aria-pressed="false">Por código</button></div>':''}<span class="mono cnt"></span></div>
  ${F.cajas?boxSummary(F):''}
  ${noVino(F)}
  ${typeChips(nT)}
  <div class="bar">${envs.map(e=>`<span style="width:${tot[e]/all*100}%;background:var(--${phase(e)==='now'?'now':phase(e)==='later'?'later':'next'});border-right:2px solid var(--bg)"></span>`).join('')}<span style="width:${stay/all*100}%;background:var(--stay)"></span></div>
  <div class="legend fl"><button class="chip" data-f="all" aria-pressed="true">Todo <span class="n">${items.length} códigos · ${fmt(all)} pz</span></button>${envs.map(e=>`<button class="chip ${PCLS[phase(e)]}" data-f="${e}" aria-pressed="false">${elabel(e)} <span class="n">${fmt(tot[e])} pz</span></button>`).join('')}${stay>0?`<button class="chip c-stay" data-f="queda" aria-pressed="false">Se queda en bodega <span class="n">${fmt(stay)} pz</span></button>`:''}</div>
  <div class="lst"></div>`;
 let filt='all',show='all',tfil='all',view=F.cajas&&!F.cajas.globalNumbering?'caja':'code';const q=root.querySelector('.q'),so=root.querySelector('.so'),lst=root.querySelector('.lst');const BK=KEY+'-bx';let bdone=store.get(BK);
 if(F.cajas&&F.cajas.globalNumbering)so.value='caja';const vw=root.querySelector('.vw');if(vw)vw.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;view=b.dataset.v;vw.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
 root.querySelector('.fl').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;filt=b.dataset.f;root.querySelectorAll('.fl [data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
 root.querySelector('.sg').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;show=b.dataset.s;root.querySelectorAll('.sg button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
 root.querySelector('.tl').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tfil=b.dataset.t;root.querySelectorAll('.tl [data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
 q.oninput=draw;so.onchange=draw;
 const first=i=>Math.min(...i.dest.map(d=>ord(d.env)),999);
 function card(i){
  const rows=aggDest(i).map(d=>`<div class="row ${PCLS[phase(d.env)]}"><span class="lbl">${d.env.startsWith('S')?'Ya salió':'Envío '+d.env}</span><span class="det">${d.tp!=='I'?`<span class="ttag ${TPC[d.tp]}">${tpShort(d.tp,d.nf)}</span>`:''}${d.env.startsWith('S')?EM[d.env].dia.replace(' (ya salió)','')+' · '+EM[d.env].dest:EM[d.env].dia}${edo&&i.mixed?' · '+bodName(d.sz):''}${d.tp==='C'&&d.w.length?' · se junta con '+esc(d.w.join(' + ')):''}</span><span class="pz">${fmt(d.pz)} pz</span></div>`).join('')
   +(i.stay>0?`<div class="row c-stay"><span class="lbl">Se queda en bodega</span><span class="det">${edo?bodName(i.bod):''}</span><span class="pz">${fmt(i.stay)} pz</span></div>`:'');
  let band='';
  if(i.tp!=='I'){const d=i.dest.find(x=>x.tp===i.tp);const w=[...new Set(i.dest.filter(x=>x.tp==='C').flatMap(x=>x.w||[]))];
   band=tband(i.tp,d.nf,i.tp==='C'?(w.length?`Esta pieza se junta con ${esc(w.join(' + '))} para armar el producto.`:'Se arma con otras piezas.'):tpHelp(i.tp,d.nf))}
  return `<article class="card${i.tp!=='I'?' sp '+TPC[i.tp]:''}${done[i.code]?' done':''}">${band}${img(i.img,i.desc,i.big)}<div style="min-width:0">
   <div class="top"><span class="code">${esc(i.code)}</span><span class="qty">${fmt(i.qty)} <small>${F.recepcion_documental?"documentadas":(DATA.facturas[key]&&DATA.facturas[key].encamino?"facturadas":"llegaron")}</small></span></div>
   ${edo?`<div class="bodtag ${i.bod==='G'?'bg':'bm'}">Bodega asignada: ${i.mixed?'grandes y medianos':bodName(i.bod)}</div>`:''}${i.caja?`<div class="bodtag bc">${esc(cjItemFmt(F,i))}</div>`:''}
   <div class="desc">${esc(i.desc)}</div>${pcLine(F,i)}<div class="rows">${rows}</div>
   ${obsView(OB.get(i.code))}<div class="cfoot"><label class="tick"><input type="checkbox" data-c="${esc(i.code)}" ${F.encamino?'disabled':''} ${done[i.code]?'checked':''}> ${F.encamino?'Pendiente de recepción':'Ya separado'}</label>${obsBtn(i.code,i.code+' · '+i.desc)}${FXX.difBtnF(key,i)}</div></div></article>`}
 function draw(){
  const s=q.value.trim().toUpperCase();const o=so.value;
  const cmp=(x,y)=>o==='code'?x.code.localeCompare(y.code):o==='caja'?(x.caja||'~').localeCompare(y.caja||'~',undefined,{numeric:true}):o==='qmax'?y.qty-x.qty:o==='qmin'?x.qty-y.qty:(first(x)-first(y)||x.code.localeCompare(y.code));
  const list=items.filter(i=>(filt==='all'||i.envs.has(filt))&&(tfil==='all'||i.tp===tfil)&&(show==='all'||(show==='done')===!!done[i.code])&&(!s||i.code.toUpperCase().includes(s)||String(i.desc).toUpperCase().includes(s)||String(i.caja).toUpperCase()===s));
  if(F.cajas&&F.cajas.globalNumbering){root.querySelector('.cnt').textContent=`${list.length} de ${items.length} códigos`;lst.innerHTML='<div class="list">'+list.sort((a,b)=>cjItemOrder(F,a,b)).map(card).join('')+'</div>';return}if(view==='caja'){const ok=new Set(list.map(i=>i.code));const bl=F.cajas.blocks.filter(b=>ok.has(b.code));root.querySelector('.cnt').textContent=`${bl.length} de ${F.cajas.blocks.length} grupos de cajas`;lst.innerHTML=boxList(F,bl,bdone)||'<p>No hay cajas con ese filtro.</p>';return}
  root.querySelector('.cnt').textContent=`${list.length} de ${items.length} códigos`;
  const sp=list.filter(i=>i.tp!=='I'),ind=list.filter(i=>i.tp==='I');let h='';
  if(sp.length)h+=`<section class="spblock"><div class="sphead"><h2>Revisar primero</h2><span>Compuestos e individuales por / sobre de esta factura</span></div>`+['C','P','S'].map(t=>{const l=sp.filter(i=>i.tp===t).sort(cmp);if(!l.length)return '';
    return `<div class="group tg ${TPC[t]}"><h2>${TPG[t]}</h2><span class="mono">${l.length} códigos · ${fmt(l.reduce((s,i)=>s+i.qty,0))} pz</span></div><div class="list">${l.map(card).join('')}</div>`}).join('')+`</section>`;
  const groups=edo?[['G','Bodega de grandes y extragrandes'],['M','Bodega de pequeños y medianos']]:[[null,sp.length?'Individuales':'']];
  h+=groups.map(([b,t])=>{const l=ind.filter(i=>!b||i.bod===b).sort(cmp);if(!l.length)return '';
    return (t?`<div class="group"><h2>${t}${b&&sp.length?' · individuales':''}</h2><span class="mono">${l.length} códigos · ${fmt(l.reduce((s,i)=>s+i.qty,0))} pz</span></div>`:'')+`<div class="list">${l.map(card).join('')}</div>`}).join('');
  lst.innerHTML=h||'<p>No hay códigos con ese filtro.</p>';
 }
 lst.onchange=e=>{const x=e.target.dataset.bx;if(x){bdone[x]=e.target.checked;store.set(BK,bdone);e.target.closest('.bx').classList.toggle('done',e.target.checked);return}
  const c=e.target.dataset.c;if(!c)return;done[c]=e.target.checked;store.set(KEY,done);if(show!=='all')draw();else e.target.closest('.card').classList.toggle('done',e.target.checked)};
 OB=setupObs(root,'fx-o-f-'+key,()=>`Factura ${F.title} · pedido ${F.pedido}`,()=>{const d=items.filter(i=>done[i.code]).length;return `Avance: ${d} de ${items.length} códigos separados`},new Set(items.map(i=>i.code)),()=>draw());
 draw();FXX.afterFactura(root,key);
}
function typeChips(nT){const t=['C','P','S'].filter(x=>nT(x));if(!t.length)return '<div class="tl" hidden></div>';
 return `<div class="legend tl"><button class="chip" data-t="all" aria-pressed="true">Todos</button>${t.map(x=>`<button class="chip k-${TPC[x]}" data-t="${x}" aria-pressed="false">${TPG[x]} <span class="n">${nT(x)}</span></button>`).join('')}<button class="chip" data-t="I" aria-pressed="false">Individuales <span class="n">${nT('I')}</span></button></div>`}
/* ---------- envío ---------- */
const ftitle=fk=>DATA.facturas[fk]?`Pedido ${DATA.facturas[fk].pedido} · ${DATA.facturas[fk].title}`:fk;
const fab=fk=>DATA.facturas[fk]?DATA.facturas[fk].ab:'';
const cjn=e=>{const m=String(e.comps[0].caja||'').match(/(\d+)/);return m?+m[1]:9999};
/* ---------- FXX 1.1.5: funciones por usuario, compartir a almacén, diferencias y escaneo ---------- */
const FXX=(()=>{
 const inApp=()=>typeof MODE!=='undefined'&&MODE==='app'&&!!(window.FXAPP&&FXAPP.user);
 const U=()=>{try{return inApp()?FXAPP.user():null}catch(_){return null}};
 const has=r=>{const u=U();return !!(u&&(u.puede||[]).includes(r))};
 const isAdmin=()=>typeof ADMIN!=='undefined'&&ADMIN;
 const DEST={'ALMACEN-CVC':'Almacén Cuernavaca','ALMACEN-G':'Edo. Méx. · grandes','ALMACEN-M':'Edo. Méx. · medianos'};
 const DEST_BOD={'ALMACEN-CVC':'CUERNAVACA','ALMACEN-G':'EDOMEX','ALMACEN-M':'EDOMEX'};
 const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
 const hex=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')};
 const url=()=>String(window.FX_SYNC_URL||'').trim();
 const getJ=async q=>{const u=url();if(!u)throw Error('La página no está conectada a la hoja de Google.');const r=await fetch(u+(u.includes('?')?'&':'?')+q,{cache:'no-store'});const j=await r.json();if(!j.ok)throw Error(j.error||'Error del servidor');return j};
 const postJ=async o=>{const u=url();if(!u)throw Error('La página no está conectada a la hoja de Google.');const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)});const j=await r.json();if(!j.ok){const e=Error(j.error||'El servidor rechazó la operación.');e.code=j.code;throw e}return j};
 const toast=t=>{let d=document.querySelector('.fx-toast');if(!d){d=document.createElement('div');d.className='fx-toast';d.setAttribute('role','status');document.body.appendChild(d)}d.textContent=t;d.classList.add('on');clearTimeout(d._t);d._t=setTimeout(()=>d.classList.remove('on'),3200)};
 const css=`.fx-toast{position:fixed;left:50%;bottom:72px;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;font-size:14px;z-index:9999;opacity:0;transition:opacity .2s;pointer-events:none;max-width:90vw}.fx-toast.on{opacity:1}
 .fxshare{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;padding:10px 12px;border:1px solid var(--line,#ddd);border-radius:10px;background:var(--card,#fff)}.fxshare .btn[aria-pressed=true]{background:#E0242E;color:#fff;border-color:#E0242E}.fxshare form{display:flex;flex-wrap:wrap;gap:6px;width:100%}.fxshare input{padding:7px;border:1px solid #ccc;border-radius:8px;font:inherit}
 .fxdif{margin-left:6px}.fxdifm{display:block;margin-top:6px;font-size:12px;color:#b0001c;font-weight:600}
 .fxscan{white-space:nowrap;margin-left:6px}.sbar{display:flex;gap:6px;align-items:center}.sbar .q{flex:1}
 .fxov{position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:9990;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:14px;color:#fff;overflow:auto}.fxov video{width:100%;max-width:560px;max-height:52vh;border-radius:12px;background:#000;object-fit:cover}.fxov .fxmarco{position:relative;width:100%;max-width:560px}.fxov .fxmarco i{position:absolute;left:5%;right:5%;top:30%;bottom:30%;border:3px solid #fff;border-radius:10px;box-shadow:0 0 0 999px rgba(0,0,0,.25)}.fxov .fxmarco.ok i{border-color:#3c3}
 .fxov .fxrow{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0;max-width:560px}.fxov .btn{background:#fff;color:#111}.fxov .fxmsg{max-width:560px;text-align:center;font-size:15px;margin:8px 0}.fxov .fxres{background:#fff;color:#111;border-radius:12px;padding:14px;max-width:560px;width:100%;margin-top:8px}.fxres h3{margin:0 0 6px;font-size:20px}.fxres .big{font-size:22px;font-weight:800;margin:6px 0}.fxres .ok{color:#127a2b}.fxres .warn{color:#b0001c}.fxres .ln{border-top:1px solid #eee;padding:8px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between}.fxres input{padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;width:100%}.fxov input[type=search]{padding:9px;border-radius:8px;border:0;font:inherit;width:100%;max-width:560px}
 .fxdlg label{display:block;margin:8px 0}.fxdlg .opt{display:flex;gap:8px;align-items:flex-start;padding:8px;border:1px solid #ddd;border-radius:8px;margin:6px 0}.fxdlg input[type=number],.fxdlg input[type=text],.fxdlg textarea,.fxdlg select{width:100%;padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;box-sizing:border-box}.fxdlg .lrow{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}`;
 let cssOn=false;const addCss=()=>{if(cssOn)return;cssOn=true;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)};
 /* ---------- funciones por usuario ---------- */
 const mine=()=>{const d=[];if(has('almacen'))d.push('ALMACEN-CVC');if(has('almacen-g'))d.push('ALMACEN-G');if(has('almacen-m'))d.push('ALMACEN-M');if(has('etiquetas'))d.push('ALMACEN-G','ALMACEN-M');return [...new Set(d)]};
 const full=()=>!inApp()||isAdmin()||has('compartir')||has('documentos');
 const seesEnvios=()=>full()||mine().length>0;
 const labels=()=>isAdmin()||has('compartir')||has('etiquetas');
 const canTick=()=>!inApp()||has('registrar')||has('compartir')||has('documentos')||has('almacen')||has('almacen-g')||has('almacen-m');
 const compKey=b=>'fx-comp-'+b;
 const compCached=b=>LS.get(compKey(b),{at:0,list:[]});
 async function compLoad(b){try{const j=inApp()?await FXAPP.compartidos():await getJ('tipo=compartidos&bod='+encodeURIComponent(b));LS.set(compKey(b),{at:Date.now(),list:j.compartidos||[]});return j.compartidos||[]}catch(e){return compCached(b).list}}
 const sharedTo=(b,list)=>{const L=list||compCached(b).list,M=mine();return new Set(L.filter(x=>M.includes(x.destino)).map(x=>String(x.envio)))};
 function visibleEnvios(keys){if(full())return keys;const b=ISO&&ISO.key||'';const S=sharedTo(b);return keys.filter(k=>S.has(String(k)))}
 /* ---------- compartir a almacén ---------- */
 function shareBox(num){if(!(isAdmin()||has('compartir')))return '';addCss();return `<div class="fxshare" data-env="${esc(num)}"><b>Compartir a almacén</b><span class="mini">Cargando…</span></div>`}
 const cred=b=>{if(inApp())return null;const a=LS.get('fx-of-'+b,null)||LS.get('fx-lu-'+b,null);return a&&a.usuario&&a.clave?a:null};
 async function shareFill(root,num){const box=root.querySelector('.fxshare');if(!box)return;const b=DATA.envios[num].bod;
  const dests=Object.keys(DEST).filter(d=>DEST_BOD[d]===b);
  const paint=(list,msg)=>{const on=new Set(list.filter(x=>String(x.envio)===String(num)).map(x=>x.destino));
   box.innerHTML=`<b>Compartir a almacén</b>${dests.map(d=>`<button type="button" class="btn" data-dest="${d}" aria-pressed="${on.has(d)}">${DEST[d]}${on.has(d)?' · compartido':''}</button>`).join('')}<span class="mini">${msg||'Toca para compartir o retirar. Lo compartido a Edo. Méx. también lo ve la cuenta de etiquetas.'}</span>`};
  paint(compCached(b).list);paint(await compLoad(b));
  box.onclick=async e=>{const t=e.target.closest('[data-dest]');if(!t)return;const dest=t.dataset.dest,activo=t.getAttribute('aria-pressed')!=='true';
   const go=async c=>{t.disabled=true;try{const j=inApp()?await FXAPP.compartir(num,dest,activo):await postJ({tipo:'compartir',bod:b,usuario:c.usuario,clave:c.clave,envio:num,destino:dest,activo});if(!j.compartidos)throw Error('el servidor aún no tiene la actualización; avisa a oficina');
     LS.set(compKey(b),{at:Date.now(),list:j.compartidos||[]});paint(j.compartidos||[],activo?`Envío ${num} compartido a ${DEST[dest]}.`:`Envío ${num} retirado de ${DEST[dest]}.`)}
    catch(err){if(!inApp()&&/clave|Usuario/i.test(err.message))LS.set('fx-of-'+b,null);paint(compCached(b).list,'No se pudo: '+err.message)}};
   if(inApp())return go(null);const c=cred(b);if(c)return go(c);
   box.insertAdjacentHTML('beforeend',`<form class="fxlog"><span class="mini">Entra una vez con tu usuario de ${b==='EDOMEX'?'Edo. Méx.':'Cuernavaca'} (función compartir):</span><input name="u" placeholder="Usuario" autocomplete="username" required><input name="c" type="password" placeholder="Clave" autocomplete="current-password" required><button class="btn pri">Entrar y compartir</button></form>`);
   const f=box.querySelector('.fxlog');f.querySelector('[name=u]').focus();f.onsubmit=ev=>{ev.preventDefault();const c2={usuario:f.u.value.trim(),clave:f.c.value.trim()};LS.set('fx-of-'+b,c2);go(c2)}};
 }
 /* ---------- diferencias ---------- */
 const CLASES=[['FALTANTE','No lo encontré: no viene en el pedido'],['DANADO','Viene en mal estado'],['SOBRANTE','Llegó de más o no está en la factura']];
 const CTXT={FALTANTE:'falta',DANADO:'mal estado',SOBRANTE:'de más'};
 const difKey=b=>'fx-dif-'+b;
 const refE=(num,no)=>'E|'+num+'|'+no,refF=(key,code)=>'F|'+key+'|'+code;
 const marks=(b,ref)=>LS.get(difKey(b),[]).filter(x=>x.ref===ref&&x.estado!=='Encontrado');
 const markTxt=(b,ref)=>{const m=marks(b,ref);return m.length?`<span class="fxdifm">Reportado: ${m.map(x=>x.cant+' '+CTXT[x.clase]).join(' · ')}</span>`:''};
 function difBtnE(num,e){addCss();const b=DATA.envios[num].bod,r=refE(num,e.no);return `<button type="button" class="btn fxdif" data-dif="${esc(r)}">Reportar</button>${markTxt(b,r)}`}
 function difBtnF(key,i){addCss();const b=DATA.facturas[key].bod,r=refF(key,i.code);return `<button type="button" class="btn fxdif" data-dif="${esc(r)}">Reportar</button>${markTxt(b,r)}`}
 const provOf=fk=>{const F=DATA.facturas[fk];return F?String(F.title).split(' · ')[0]:''};
 function ctxOf(ref){const [t,k,x]=ref.split('|');
  if(t==='E'){const E=DATA.envios[k];const e=E&&E.lines.find(l=>String(l.no)===String(x));if(!e)return null;
   return {bod:E.bod,ref,label:'#'+e.no+' · '+e.cml,titulo:e.tit,envio:k,piezas:e.comps.map(c=>({code:c.code,fk:c.fk,pz:c.pz}))}}
  if(t==='F'){const F=DATA.facturas[k];const i=F&&F.items.find(z=>z.code===x);if(!i)return null;return {bod:F.bod,ref,label:i.code,titulo:i.desc,envio:'',piezas:[{code:i.code,fk:k,pz:i.qty}]}}
  if(t==='X'){return {bod:k,ref,label:x,titulo:'',envio:'',piezas:[{code:x,fk:'',pz:1}],libre:true}}
  return null}
 const shrinkImg=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))};im.onerror=no;im.src=r.result};r.onerror=no;r.readAsDataURL(f)});
 function difOpen(ref,opts={}){const C=ctxOf(ref);if(!C)return;addCss();const prev=marks(C.bod,ref);
  const facts=opts.facts||[...new Set(C.piezas.map(p=>p.fk))].filter(Boolean);
  const d=dialog(`<div class="fxdlg"><h2 style="margin:0 0 4px">Reportar diferencia</h2><div class="mini"><b>${esc(C.label)}</b>${C.titulo?' · '+esc(C.titulo):''}</div>
   ${prev.length?`<div class="note" style="margin:8px 0">Ya reportado en este equipo: ${prev.map(p=>`${p.cant} ${CTXT[p.clase]} <button type="button" class="btn" data-found="${esc(p.id)}">Ya lo encontré</button>`).join(' · ')}</div>`:''}
   ${C.piezas.length>1?`<label>Pieza<select name="pz">${C.piezas.map((p,i)=>`<option value="${i}">${esc(p.code)} · ${fmt(p.pz)} pz · ${esc(provOf(p.fk))}</option>`).join('')}</select></label>`:''}
   ${C.libre?`<label>Factura<select name="fk">${facts.map(f=>`<option value="${esc(f)}">${esc(ftitle(f))}</option>`).join('')}<option value="">No sé</option></select></label>`:''}
   ${CLASES.map(([v,t],i)=>`<label class="opt"><input type="radio" name="cl" value="${v}" ${(opts.clase||'FALTANTE')===v?'checked':''}> <span>${t}</span></label>`).join('')}
   <label>Cantidad de piezas<input type="number" name="n" min="1" step="1" inputmode="numeric" value="${Math.max(1,Math.round(opts.cant||C.piezas[0].pz||1))}" required></label>
   <label>Nota (opcional)<textarea name="nota" rows="2" maxlength="500" placeholder="Por ejemplo: la caja venía abierta"></textarea></label>
   <label>Foto (opcional, recomendada si viene en mal estado)<input type="file" name="foto" accept="image/*" capture="environment"></label>
   ${inApp()?'':`<label>Tu nombre<input type="text" name="who" maxlength="60" required value="${esc(LS.get('fx-who-s','')||(()=>{try{return localStorage.getItem('fx-who')||''}catch(_){return ''}})())}"></label>`}
   <p class="mini fxerr" style="color:#b0001c"></p>
   <div class="lrow"><button type="button" class="btn" data-x>Cancelar</button><button type="button" class="btn pri" data-ok>Enviar reporte</button></div></div>`);
  d.querySelector('[data-x]').onclick=closeDialog;
  d.querySelectorAll('[data-found]').forEach(bt=>bt.onclick=async()=>{bt.disabled=true;try{await difState(C.bod,bt.dataset.found,'Encontrado',d.querySelector('[name=who]')?.value);closeDialog();toast('Marcado como encontrado.');refresh(ref)}catch(e){d.querySelector('.fxerr').textContent=e.message;bt.disabled=false}});
  d.querySelector('[data-ok]').onclick=async ev=>{const bt=ev.target,err=d.querySelector('.fxerr');err.textContent='';
   const p=C.piezas[Number(d.querySelector('[name=pz]')?.value||0)],n=Number(d.querySelector('[name=n]').value),cl=(d.querySelector('[name=cl]:checked')||{}).value;
   const who=d.querySelector('[name=who]');if(who&&!who.value.trim()){err.textContent='Escribe tu nombre.';return}
   if(!Number.isInteger(n)||n<1){err.textContent='Revisa la cantidad.';return}
   bt.disabled=true;bt.textContent='Enviando…';
   try{const fk=C.libre?(d.querySelector('[name=fk]')?.value||''):p.fk;const F=DATA.facturas[fk];const ff=d.querySelector('[name=foto]').files[0];
    const o={id:'DF'+hex(),clase:cl,cant:n,prov:fk?provOf(fk):(opts.prov||''),pedido:F?String(F.pedido):'',fact:fk,codigo:p.code,titulo:C.titulo,envio:C.envio,nota:d.querySelector('[name=nota]').value.trim(),foto:ff?await shrinkImg(ff):''};
    if(who){LS.set('fx-who-s',who.value.trim());try{localStorage.setItem('fx-who',who.value.trim())}catch(_){}}
    await difSend(C.bod,o,who&&who.value.trim());
    const L=LS.get(difKey(C.bod),[]);L.push({id:o.id,ref,clase:cl,cant:n,at:Date.now()});LS.set(difKey(C.bod),L.slice(-500));
    closeDialog();toast('Reporte guardado'+(inApp()?'. Se envía al sincronizar.':'.'));refresh(ref)}
   catch(e){err.textContent='No se pudo guardar: '+e.message;bt.disabled=false;bt.textContent='Enviar reporte'}};
 }
 function refresh(ref){document.querySelectorAll('[data-dif]').forEach(b=>{if(b.dataset.dif!==ref)return;const C=ctxOf(ref);const n=b.nextElementSibling;if(n&&n.classList.contains('fxdifm'))n.remove();b.insertAdjacentHTML('afterend',markTxt(C.bod,ref))})}
 const QK='fx-difq';
 async function difSend(bod,o,who){
  if(inApp())return FXAPP.diferencia(o);
  const body={tipo:'diferencia',bod,who,...o};
  try{const j=await postJ(body);if(!j.id)throw Error('pendiente');return j}catch(e){if(e.code)throw e;const q=LS.get(QK,[]);q.push(body);LS.set(QK,q);return {ok:true,pendiente:true}}}
 async function difFlush(){const q=LS.get(QK,[]);if(!q.length||!url())return;const keep=[];for(const b of q){try{const j=await postJ(b);if(!j.id)keep.push(b)}catch(e){if(!e.code)keep.push(b)}}LS.set(QK,keep)}
 async function difState(bod,id,estado,who){if(inApp())return FXAPP.diferenciaEstado(id,estado);await postJ({tipo:'diferencia_estado',bod,who:who||LS.get('fx-who-s','')||'almacén',id,estado});const L=LS.get(difKey(bod),[]);const x=L.find(z=>z.id===id);if(x)x.estado=estado;LS.set(difKey(bod),L)}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-dif]');if(b){e.preventDefault();difOpen(b.dataset.dif)}});
 addEventListener('online',()=>difFlush());setTimeout(()=>difFlush().catch(()=>{}),4000);
 /* ---------- escaneo ---------- */
 const scanBtn=()=>{addCss();return `<button type="button" class="btn fxscan" aria-label="Escanear código de barras o QR">Escanear</button>`};
 const esLote=t=>/^S\d{3}[A-Z]?-[A-Z]{3}\d{2}$/.test(t);
 const tokens=u=>u.split(/[^A-Z0-9\-\.\/]+/).map(x=>x.replace(/^[\-\.\/]+|[\-\.\/]+$/g,'')).filter(Boolean);
 const MAPK='fx-scanmap';
 async function mapLoad(){try{const j=inApp()?await FXAPP.scanMap():await getJ('tipo=scan');LS.set(MAPK,j.codigos||{})}catch(_){}}
 function resolve(t,IDX){const u=String(t).toUpperCase().trim();const M=LS.get(MAPK,{});if(M[u]&&IDX[String(M[u].codigo).toUpperCase()])return String(M[u].codigo).toUpperCase();if(IDX[u])return u;
  const tk=tokens(u).filter(x=>!esLote(x)&&/[0-9\-]/.test(x));
  for(const k of tk){for(const v of [k,'W-'+k,'EN'+k,k.replace(/^EN(?=[A-Z]{3}-)/,''),k.replace(/^W-/,'')])if(IDX[v])return v;if(M[k]&&IDX[String(M[k].codigo).toUpperCase()])return String(M[k].codigo).toUpperCase()}
  for(const k of tk){const s=k.replace(/^0+/,'');if(s.length>3&&IDX[s])return s}return null}
 const probable=t=>{const tk=tokens(String(t).toUpperCase().trim()).filter(x=>!esLote(x)&&/[0-9]/.test(x)&&x.length>=4);return tk.length?tk[0]:String(t).trim().slice(0,60)};
 let ZXP=null;const loadZX=()=>ZXP||(ZXP=new Promise(ok=>{if(window.ZXing)return ok(true);const add=(src,next)=>{const s=document.createElement('script');s.src=src;s.onload=()=>ok(!!window.ZXing);s.onerror=next;document.head.appendChild(s)};add('zxing.min.js',()=>add('https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js',()=>ok(false)))}));
 let BD=null;async function detector(){if(BD!==null)return BD;try{if('BarcodeDetector' in window){const f=await BarcodeDetector.getSupportedFormats();const ok=['code_128','code_39','code_93','qr_code','ean_13','ean_8','upc_a','upc_e','itf','data_matrix','codabar'].filter(x=>f.includes(x));BD=ok.includes('code_128')?new BarcodeDetector({formats:ok}):false}else BD=false}catch(_){BD=false}if(!BD)await loadZX();return BD}
 async function decode(c){if(BD)return (await BD.detect(c)).map(x=>x.rawValue);if(window.ZXing){try{const rd=new ZXing.MultiFormatReader();const H=new Map();H.set(ZXing.DecodeHintType.TRY_HARDER,true);rd.setHints(H);return [rd.decode(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(c)))).getText()]}catch(_){return []}}return []}
 let CV=null;const frame=(v,full)=>{const vw=v.videoWidth,vh=v.videoHeight;if(!vw)return null;let sx=0,sy=0,sw=vw,sh=vh;if(!full){sw=Math.round(vw*.9);sh=Math.round(vh*(vw>vh?.6:.4));sx=(vw-sw)/2;sy=(vh-sh)/2}const k=Math.min(1,1100/Math.max(sw,sh));CV=CV||document.createElement('canvas');CV.width=Math.round(sw*k);CV.height=Math.round(sh*k);CV.getContext('2d',{willReadFrequently:true}).drawImage(v,sx,sy,sw,sh,0,0,CV.width,CV.height);return CV};
 const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(_){}};
 /* ctx: {title, IDX:{CODE:[...]}, onHit(code,raw,box), onMiss(raw,box)} */
 function scan(ctx){addCss();mapLoad();let st=null,live=false,t=0,full=false,last='',lastN=0;
  const ov=document.createElement('div');ov.className='fxov';ov.innerHTML=`<div class="fxmsg"><b>${esc(ctx.title)}</b><br>Apunta al código de barras o QR de la pieza o de la caja.</div><div class="fxmarco"><video playsinline muted></video><i></i></div><div class="fxmsg fxest"></div>
   <div class="fxrow"><button type="button" class="btn" data-a="torch" hidden>Linterna</button><button type="button" class="btn" data-a="foto">Tomar foto</button><button type="button" class="btn" data-a="close">Cerrar</button></div>
   <input type="search" class="fxman" placeholder="O escribe el código y presiona Enter" autocapitalize="characters" spellcheck="false"><input type="file" accept="image/*" capture="environment" hidden><div class="fxres" hidden></div>`;
  document.body.appendChild(ov);const vid=ov.querySelector('video'),est=ov.querySelector('.fxest'),res=ov.querySelector('.fxres'),fin=ov.querySelector('input[type=file]'),man=ov.querySelector('.fxman');
  const stop=()=>{live=false;clearTimeout(t);if(st)st.getTracks().forEach(x=>{try{x.stop()}catch(_){}});st=null;try{vid.pause();vid.srcObject=null}catch(_){}};
  const close=()=>{stop();ov.remove();ctx.onClose&&ctx.onClose()};
  const show=raw=>{stop();ov.querySelector('.fxmarco').hidden=true;res.hidden=false;const code=resolve(raw,ctx.IDX);vib(code?120:[200,100,200]);
   res.innerHTML='';if(code)ctx.onHit(code,raw,res,again,close);else ctx.onMiss(raw,res,again,close);res.scrollIntoView({block:'nearest'})};
  const again=()=>{res.hidden=true;ov.querySelector('.fxmarco').hidden=false;man.value='';start()};
  const pick=r=>{const good=r.filter(x=>resolve(x,ctx.IDX));if(good.length)return good[0];const tk=r.filter(x=>tokens(String(x).toUpperCase()).some(k=>!esLote(k)&&/[0-9]/.test(k)&&k.length>=4));if(!tk.length){est.textContent='Ese código solo trae el lote. Apunta al código de la pieza.';return null}if(tk[0]===last)lastN++;else{last=tk[0];lastN=1}est.textContent='Leyendo: '+String(tk[0]).slice(0,30);return lastN>=2?tk[0]:null};
  const loop=async()=>{if(!live)return;if(vid.readyState<2){t=setTimeout(loop,100);return}full=!full;const c=frame(vid,full);let r=[];try{r=c?await decode(c):[]}catch(_){}if(!live)return;if(r.length){const p=pick(r);if(p){ov.querySelector('.fxmarco').classList.add('ok');setTimeout(()=>{ov.querySelector('.fxmarco').classList.remove('ok');show(p)},200);return}}t=setTimeout(loop,BD?60:90)};
  async function start(){est.textContent='Abriendo cámara…';await detector();if(!BD&&!window.ZXing){est.textContent='Este equipo no puede leer códigos sin internet la primera vez. Escribe el código.';return}
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){est.textContent='La cámara en vivo no está disponible. Usa Tomar foto o escribe el código.';return}
   try{st=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});vid.srcObject=st;await vid.play();live=true;est.textContent='Buscando código…';
    const tr=st.getVideoTracks()[0];try{const cp=tr.getCapabilities?tr.getCapabilities():{};if(cp.focusMode&&cp.focusMode.includes('continuous'))tr.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});if(cp.torch)ov.querySelector('[data-a=torch]').hidden=false}catch(_){}loop()}
   catch(e){est.textContent='No se pudo abrir la cámara'+(e&&e.name==='NotAllowedError'?' (falta dar permiso de cámara)':'')+'. Usa Tomar foto o escribe el código.'}}
  let torch=false;ov.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;if(a.dataset.a==='close')close();if(a.dataset.a==='foto'){stop();fin.click()}if(a.dataset.a==='torch'&&st){torch=!torch;st.getVideoTracks()[0].applyConstraints({advanced:[{torch}]}).catch(()=>{});a.textContent=torch?'Apagar luz':'Linterna'}};
  fin.onchange=async()=>{const f=fin.files[0];if(!f)return;est.textContent='Leyendo foto…';await detector();const im=new Image();im.onload=async()=>{let out=[];for(const m of [1600,1000]){const k=Math.min(2.5,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);try{out=out.concat(await decode(c))}catch(_){}if(out.some(x=>resolve(x,ctx.IDX)))break}
    fin.value='';if(!out.length){est.textContent='No se encontró ningún código en la foto. Intenta otra con el código derecho y buena luz, o escríbelo.';return}show(out.find(x=>resolve(x,ctx.IDX))||out[0])};im.src=URL.createObjectURL(f)};
  man.onkeydown=e=>{if(e.key==='Enter'&&man.value.trim()){e.preventDefault();show(man.value.trim())}};
  start()}
 const learnBox=(raw,IDX,bod,after)=>{const opts=Object.keys(IDX).sort();return `<div class="ln" style="display:block"><b>¿Es un código de otro formato?</b><div class="mini">Elige el producto y la próxima vez se reconocerá solo.</div><input type="search" class="fxlq" list="fxll" placeholder="Escribe parte del código"><datalist id="fxll">${opts.slice(0,3000).map(o=>`<option value="${esc(o)}">`).join('')}</datalist><button type="button" class="btn" data-learn="${esc(raw)}">Guardar relación</button></div>`};
 function wireLearn(box,raw,IDX,bod,onDone){const b=box.querySelector('[data-learn]');if(!b)return;b.onclick=async()=>{const v=box.querySelector('.fxlq').value.trim().toUpperCase();if(!IDX[v]){toast('Elige un código de la lista.');return}
  const M=LS.get(MAPK,{});M[String(raw).toUpperCase().trim()]={codigo:v,prov:''};LS.set(MAPK,M);b.disabled=true;
  try{if(inApp())await FXAPP.scanLearn({leido:String(raw).trim(),prov:'',codigo:v});else await postJ({tipo:'scan_aprender',bod,who:LS.get('fx-who-s','')||(()=>{try{return localStorage.getItem('fx-who')}catch(_){return ''}})()||'almacén',leido:String(raw).trim(),prov:'',codigo:v})}catch(e){toast('Se guardó en este equipo; no se pudo enviar: '+e.message)}
  onDone(v)}}
 const seen={};const bump=k=>(seen[k]=(seen[k]||0)+1);
 function afterEnvio(root,num,sec){shareFill(root,num);const btn=root.querySelector('.fxscan');if(!btn)return;const E=DATA.envios[num];const q=root.querySelector('.q');
  btn.onclick=()=>{const IDX={};E.lines.forEach(e=>{e.comps.forEach(c=>{if(sec&&c.fk!==sec)return;const k=c.code.toUpperCase();(IDX[k]=IDX[k]||[]).push({e,c})});(IDX[e.cml]=IDX[e.cml]||[]).push({e,c:e.comps[0],ml:true})});
   const facts=[...new Set(E.lines.flatMap(e=>e.comps.map(c=>c.fk)))];const other={};facts.forEach(fk=>{const F=DATA.facturas[fk];if(F)F.items.forEach(i=>{other[i.code.toUpperCase()]={fk,i}})});
   const ALL=Object.assign({},Object.fromEntries(Object.keys(other).map(k=>[k,1])),IDX);
   scan({title:`Envío ${num}${sec?' · '+ftitle(sec):''}`,IDX:ALL,
    onHit:(code,raw,box,again,close)=>{const hits=IDX[code];
     if(hits){const n=bump(num+'|'+code);const pz=hits.reduce((s,h)=>s+(h.ml?0:h.c.pz),0);
      box.innerHTML=`<h3 class="ok">Va en este envío</h3><div class="big">${esc(code)}</div><div class="mini">Escaneado ${n} ${n===1?'vez':'veces'} en esta sesión${pz?' · se necesitan '+fmt(pz)+' pz en total':''}</div>`+hits.map(h=>`<div class="ln"><span><b>#${h.e.no}</b> · ${esc(h.e.cml)} · ${fmt(h.e.u)} u. ML${h.ml?'':' · '+esc(h.c.code)+' '+fmt(h.c.pz)+' pz'}${h.c.caja?' · '+esc(cjItemFmt(h.c.fk,h.c)):''}${h.e.tp==='C'?' · <b>compuesto</b>: junta '+esc(h.e.comps.map(c=>c.code).join(' + ')):''}</span><span><button type="button" class="btn" data-go="${h.e.no}">Ver</button></span></div>`).join('')+`<div class="fxrow"><button type="button" class="btn pri" data-a2="again">Escanear otro</button><button type="button" class="btn" data-a2="rep">Reportar</button><button type="button" class="btn" data-a2="close">Cerrar</button></div>`;
      box.onclick=e=>{const g=e.target.closest('[data-go]');if(g){close();q.value='#'+g.dataset.go;q.dispatchEvent(new Event('input'));return}const a=e.target.closest('[data-a2]');if(!a)return;if(a.dataset.a2==='again')again();if(a.dataset.a2==='close')close();if(a.dataset.a2==='rep'){close();difOpen(refE(num,hits[0].e.no))}};return}
     const o=other[code],ds=o.i.dest||[];
     box.innerHTML=`<h3 class="warn">No va en este envío</h3><div class="big">${esc(code)}</div><div class="mini">${esc(ftitle(o.fk))} · ${esc(o.i.desc)}</div>`+(ds.length?ds.map(d=>`<div class="ln"><span>${d.env.startsWith('S')?'Ya salió':'Va en el envío <b>'+esc(d.env)+'</b>'+(EM[d.env]?' · '+esc(EM[d.env].dia):'')}</span><b>${fmt(d.pz)} pz</b></div>`).join(''):'')+(o.i.stay>0?`<div class="ln"><span>Se queda en bodega</span><b>${fmt(o.i.stay)} pz</b></div>`:'')+`<div class="fxrow"><button type="button" class="btn pri" data-a2="again">Escanear otro</button><button type="button" class="btn" data-a2="close">Cerrar</button></div>`;
     box.onclick=e=>{const a=e.target.closest('[data-a2]');if(!a)return;if(a.dataset.a2==='again')again();else close()}},
    onMiss:(raw,box,again,close)=>{const p=probable(raw);box.innerHTML=`<h3 class="warn">No está en este envío ni en sus facturas</h3><div class="big">${esc(p)}</div><div class="mini">Leído: ${esc(String(raw).slice(0,120))}</div>`+learnBox(raw,IDX,E.bod)+`<div class="fxrow"><button type="button" class="btn pri" data-a2="again">Escanear otro</button><button type="button" class="btn" data-a2="rep">Reportar: llegó de más</button><button type="button" class="btn" data-a2="close">Cerrar</button></div>`;
     wireLearn(box,raw,IDX,E.bod,v=>{close();q.value=v;q.dispatchEvent(new Event('input'));toast('Relación guardada: '+v)});
     box.onclick=e=>{const a=e.target.closest('[data-a2]');if(!a)return;if(a.dataset.a2==='again')again();if(a.dataset.a2==='close')close();if(a.dataset.a2==='rep'){close();difOpen('X|'+E.bod+'|'+p,{clase:'SOBRANTE',cant:1,facts})}}}})}}
 function afterFactura(root,key){const btn=root.querySelector('.fxscan');if(!btn)return;const F=DATA.facturas[key];const q=root.querySelector('.q');
  btn.onclick=()=>{const IDX={};F.items.forEach(i=>{(IDX[i.code.toUpperCase()]=IDX[i.code.toUpperCase()]||[]).push(i)});
   scan({title:F.title+' · pedido '+F.pedido,IDX,
    onHit:(code,raw,box,again,close)=>{const i=IDX[code][0],n=bump(key+'|'+code),ds=i.dest||[];
     box.innerHTML=`<h3 class="ok">Viene en esta factura</h3><div class="big">${esc(code)}</div><div class="mini">${esc(i.desc)} · ${fmt(i.qty)} pz · escaneado ${n} ${n===1?'vez':'veces'}${i.caja?' · '+esc(cjItemFmt(F,i)):''}</div>`+ds.map(d=>`<div class="ln"><span>${d.env.startsWith('S')?'Ya salió':'Envío <b>'+esc(d.env)+'</b>'+(EM[d.env]?' · '+esc(EM[d.env].dia)+' · '+esc(EM[d.env].dest):'')}</span><b>${fmt(d.pz)} pz</b></div>`).join('')+(i.stay>0?`<div class="ln"><span>Se queda en bodega</span><b>${fmt(i.stay)} pz</b></div>`:'')+`<div class="fxrow"><button type="button" class="btn pri" data-a2="again">Escanear otro</button><button type="button" class="btn" data-a2="ver">Ver en la lista</button><button type="button" class="btn" data-a2="rep">Reportar</button><button type="button" class="btn" data-a2="close">Cerrar</button></div>`;
     box.onclick=e=>{const a=e.target.closest('[data-a2]');if(!a)return;const v=a.dataset.a2;if(v==='again')return again();close();if(v==='ver'){q.value=i.code;q.dispatchEvent(new Event('input'))}if(v==='rep')difOpen(refF(key,i.code))}},
    onMiss:(raw,box,again,close)=>{const p=probable(raw);box.innerHTML=`<h3 class="warn">No viene en esta factura</h3><div class="big">${esc(p)}</div><div class="mini">Leído: ${esc(String(raw).slice(0,120))}</div>`+learnBox(raw,IDX,F.bod)+`<div class="fxrow"><button type="button" class="btn pri" data-a2="again">Escanear otro</button><button type="button" class="btn" data-a2="rep">Reportar: llegó de más</button><button type="button" class="btn" data-a2="close">Cerrar</button></div>`;
     wireLearn(box,raw,IDX,F.bod,v=>{close();q.value=v;q.dispatchEvent(new Event('input'));toast('Relación guardada: '+v)});
     box.onclick=e=>{const a=e.target.closest('[data-a2]');if(!a)return;if(a.dataset.a2==='again')again();if(a.dataset.a2==='close')close();if(a.dataset.a2==='rep'){close();difOpen('X|'+F.bod+'|'+p,{clase:'SOBRANTE',cant:1,facts:[key]})}}}})}}
 const seesRecepcion=()=>!inApp()||has('registrar')||has('autorizar')||has('compartir')||has('documentos');
 const visSet=()=>new Set(visibleEnvios(Object.keys(DATA.envios)));
 const envOk=k=>full()||visSet().has(String(k));
 const factOk=k=>{if(full())return true;const V=visSet();return [...V].some(n=>DATA.envios[n]&&DATA.envios[n].lines.some(e=>e.comps.some(c=>c.fk===k)))};
 return {has,full,mine,seesEnvios,seesRecepcion,labels,canTick,visibleEnvios,envOk,factOk,compLoad,compCached,shareBox,difBtnE,difBtnF,difOpen,scanBtn,afterEnvio,afterFactura,DEST};
})();
/* ---------- FXI: inventario en bodega (sobrantes de facturas desde el pedido 53; solo consulta) ---------- */
const FXI=(()=>{
 const MES={ene:1,feb:2,mar:3,abr:4,may:5,jun:6,jul:7,ago:8,sep:9,oct:10,nov:11,dic:12};
 const d0=s=>{s=String(s||'');let m=s.match(/(\d{4})-(\d\d)-(\d\d)/);if(m)return new Date(+m[1],+m[2]-1,+m[3]);m=s.toLowerCase().match(/(\d{1,2})\s+(?:de\s+)?(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*\.?(?:\s+(?:de\s+)?(\d{4}))?/);return m?new Date(m[3]?+m[3]:2026,MES[m[2]]-1,+m[1]):null};
 const pedOk=p=>{const n=parseFloat(p);return n>=53};
 const BOD={CVC:'Cuernavaca',G:'Edo. Méx. · grandes',M:'Edo. Méx. · medianos'};
 const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
 function rows(){const X=DATA.invx||{cost:{},pub:{}};const T=new Date();T.setHours(0,0,0,0);const out=[];
  const inEnv={};Object.entries(DATA.envios||{}).forEach(([n,E])=>E.lines.forEach(l=>l.comps.forEach(c=>{(inEnv[c.code]=inEnv[c.code]||new Set()).add(l.cml)})));
  for(const [k,F] of Object.entries(DATA.facturas||{})){if(F.encamino||!pedOk(F.pedido))continue;const ll=d0(F.llego);const prov=String(F.title).split(' · ')[0];
   for(const i of F.items||[]){if(!(i.stay>0))continue;let b='CVC';if(F.bod==='EDOMEX'){let g=null;try{g=itemBod(i).bod}catch(_){g=/grande|extra/i.test(i.tam0||'')?'G':'M'}b=g==='G'?'G':'M'}
    const cost=X.cost[i.code]||null;const pubs=(X.pub[i.code]||[]).concat(inEnv[i.code]?[...inEnv[i.code]]:[]);const tp=(i.dest||[]).some(d=>d.tp==='C')?'C':'';
    out.push({k,F,i,prov,b,pz:+i.stay,cost,val:cost?cost*i.stay:null,dias:ll?Math.round((T-ll)/864e5):null,ped:String(F.pedido),pubs:[...new Set(pubs)].slice(0,4),comp:tp==='C'})}}
  return out}
 const ages=[[0,30,'0 a 30 días'],[31,60,'31 a 60'],[61,90,'61 a 90'],[91,1e9,'Más de 90']];
 const n0=x=>fmt(Math.round(x));const money=v=>v==null?'—':'$'+Math.round(v).toLocaleString('es-MX');
 function render(root,only){const all=rows().filter(r=>!only||(only==='EDOMEX'?r.b!=='CVC':r.b==='CVC'));let st=LS.get('fx-inv-f',{});
  const bods=only==='EDOMEX'?['G','M']:only==='CUERNAVACA'?['CVC']:['CVC','G','M'];
  const sum=b=>{const L=all.filter(r=>r.b===b);return {n:new Set(L.map(r=>r.i.code)).size,pz:L.reduce((s,r)=>s+r.pz,0),val:L.reduce((s,r)=>s+(r.val||0),0),old:L.filter(r=>r.dias>60).reduce((s,r)=>s+r.pz,0),nopub:L.filter(r=>!r.pubs.length).reduce((s,r)=>s+r.pz,0),comp:L.filter(r=>r.comp).reduce((s,r)=>s+r.pz,0),ages:ages.map(([a,z])=>L.filter(r=>r.dias!=null&&r.dias>=a&&r.dias<=z).reduce((s,r)=>s+r.pz,0))}};
  const provs=[...new Set(all.map(r=>r.prov))].sort();const peds=[...new Set(all.map(r=>r.ped))].sort((a,b)=>parseFloat(b)-parseFloat(a));
  const sel=(n,o,v)=>`<select data-i="${n}">${o.map(([a,t])=>`<option value="${esc(a)}"${String(v||'')===String(a)?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
  root.innerHTML=`<style>.fxi .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin:10px 0}.fxi .tile{border:1px solid var(--line,#ddd);border-radius:12px;padding:12px;background:var(--surface,#fff)}.fxi .tile h3{margin:0 0 6px;font-size:16px}.fxi .big{font-size:26px;font-weight:800;font-variant-numeric:tabular-nums}.fxi .ag{display:flex;height:8px;border-radius:4px;overflow:hidden;background:#eee;margin:6px 0}.fxi .ag i{display:block}.fxi .flt{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin:10px 0}.fxi select,.fxi input{padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;background:#fff;color:#222}.fxi table{border-collapse:collapse;width:100%;font-size:13px}.fxi th,.fxi td{border-bottom:1px solid var(--line,#eee);padding:6px;text-align:left;vertical-align:top}.fxi td.n,.fxi th.n{text-align:right;font-variant-numeric:tabular-nums}.fxi .thumb{width:44px;height:44px;object-fit:contain;background:#fff;border-radius:6px}.fxi .al{color:#b0001c;font-weight:600}.fxi .tag{display:inline-block;padding:1px 6px;border-radius:999px;background:#eee;font-size:11px;margin:1px}.fxi .tag.r{background:#fde8ea;color:#b0001c}</style>
  <div class="fxi"><div class="docHead"><div><div class="eyebrow">Inventario en bodega</div><h1>Inventario</h1></div><div class="meta">Lo que se quedó en bodega de las facturas desde el pedido 53. Lo actualiza oficina con cada reparto; aquí solo se consulta.</div></div>
  <div class="tiles">${bods.map(b=>{const S=sum(b),t=S.ages.reduce((a,c)=>a+c,0)||1;return `<div class="tile"><h3>${BOD[b]}</h3><div class="big">${n0(S.pz)} pz</div><div class="mini">${fmt(S.n)} códigos · ${money(S.val)} a costo</div><div class="ag">${S.ages.map((v,ix)=>`<i style="width:${v/t*100}%;background:${['#127a2b','#2a7de1','#f0a020','#E0242E'][ix]}" title="${ages[ix][2]}: ${n0(v)} pz"></i>`).join('')}</div><div class="mini">${ages.map((a,ix)=>`${a[2]}: <b>${n0(S.ages[ix])}</b>`).join(' · ')}</div>${S.old||S.nopub||S.comp?`<div class="mini al" style="margin-top:6px">${S.old?n0(S.old)+' pz con más de 60 días':''}${S.old&&S.nopub?' · ':''}${S.nopub?n0(S.nopub)+' pz sin publicación':''}${(S.old||S.nopub)&&S.comp?' · ':''}${S.comp?n0(S.comp)+' pz de compuestos':''}</div>`:''}</div>`}).join('')}</div>
  <div class="flt"><input data-i="q" type="search" placeholder="Buscar código, descripción o factura" value="${esc(st.q||'')}">${bods.length>1?sel('b',[['','Todas las bodegas']].concat(bods.map(b=>[b,BOD[b]])),st.b):''}${sel('p',[['','Todos los proveedores']].concat(provs.map(p=>[p,p])),st.p)}${sel('ped',[['','Todos los pedidos']].concat(peds.map(p=>[p,'Pedido '+p])),st.ped)}${sel('a',[['','Cualquier antigüedad'],['60','Más de 60 días'],['90','Más de 90 días']],st.a)}${sel('x',[['','Sin alerta y con alerta'],['nopub','Sin publicación'],['comp','Piezas de compuestos'],['alerta','Con cualquier alerta']],st.x)}${sel('o',[['pz','Más piezas primero'],['val','Más valor primero'],['old','Más antiguo primero'],['code','Por código']],st.o||'pz')}</div>
  <p class="mini cnt"></p><div style="overflow-x:auto"><table><thead><tr><th></th><th>Código</th><th>Descripción</th><th>Bodega</th><th class="n">Piezas</th><th class="n">Costo</th><th class="n">Valor</th><th>Factura · pedido</th><th class="n">Días</th><th>Publicaciones</th><th>Alertas</th></tr></thead><tbody class="ib"></tbody></table></div></div>`;
  const v=n=>{const e=root.querySelector(`[data-i="${n}"]`);return e?e.value:''};
  const draw=()=>{const s={q:v('q'),b:v('b'),p:v('p'),ped:v('ped'),a:v('a'),x:v('x'),o:v('o')};LS.set('fx-inv-f',s);const q=s.q.trim().toLowerCase();
   let L=all.filter(r=>(!s.b||r.b===s.b)&&(!s.p||r.prov===s.p)&&(!s.ped||r.ped===s.ped)&&(!s.a||(r.dias||0)>+s.a)&&(!s.x||(s.x==='nopub'?!r.pubs.length:s.x==='comp'?r.comp:(!r.pubs.length||r.comp||(r.dias||0)>60)))&&(!q||(r.i.code+' '+r.i.desc+' '+r.F.title).toLowerCase().includes(q)));
   L.sort(s.o==='val'?(a,b)=>(b.val||0)-(a.val||0):s.o==='old'?(a,b)=>(b.dias||0)-(a.dias||0):s.o==='code'?(a,b)=>a.i.code.localeCompare(b.i.code):(a,b)=>b.pz-a.pz);
   root.querySelector('.cnt').textContent=`${L.length} renglones · ${n0(L.reduce((x,r)=>x+r.pz,0))} piezas · ${money(L.reduce((x,r)=>x+(r.val||0),0))} a costo`;
   root.querySelector('.ib').innerHTML=L.slice(0,400).map(r=>{const al=[];if((r.dias||0)>60)al.push(r.dias+' días');if(!r.pubs.length)al.push('sin publicación');if(r.comp)al.push('pieza de compuesto');
    return `<tr><td>${r.i.img?`<img class="thumb" loading="lazy" referrerpolicy="no-referrer" src="${esc(typeof r.i.img==='string'?r.i.img:(DATA.imgs||{})[r.i.img]||'')}" alt="">`:''}</td><td><b>${esc(r.i.code)}</b>${r.i.caja?`<div class="mini">${esc(r.i.caja)}</div>`:''}</td><td>${esc(r.i.desc)}</td><td>${BOD[r.b]}</td><td class="n"><b>${n0(r.pz)}</b></td><td class="n">${money(r.cost)}</td><td class="n">${money(r.val)}</td><td><a href="${typeof link==='function'?link('f',r.k):'#f-'+encodeURIComponent(r.k)}">${esc(r.F.title)}</a><div class="mini">Pedido ${esc(r.ped)}</div></td><td class="n">${r.dias==null?'—':r.dias}</td><td>${r.pubs.map(p=>`<span class="tag">${esc(p)}</span>`).join('')||'<span class="mini">—</span>'}</td><td>${al.map(a=>`<span class="tag r">${esc(a)}</span>`).join('')}</td></tr>`}).join('')+(L.length>400?`<tr><td colspan="11" class="mini">Se muestran 400 de ${L.length}. Usa los filtros para ver el resto.</td></tr>`:'')};
  root.querySelectorAll('[data-i]').forEach(e=>e[e.tagName==='INPUT'?'oninput':'onchange']=draw);draw()}
 return {render,rows};
})();
function renderEnvio(num,root,sec){
 const E=DATA.envios[num];const m=EM[num];let OB;const KEY='fx-e-'+num;let done=store.get(KEY);let show='all',dfil='all',tfil='all';
 const env=sec?E.lines.filter(e=>e.comps.some(c=>c.fk===sec)):E.lines;
 const docs=E.fo.filter(f=>env.some(e=>e.fk===f||e.comps.some(c=>c.fk===f)));
 const uOf=f=>env.filter(e=>e.fk===f).reduce((s,e)=>s+e.u,0);
 const tot=env.reduce((s,e)=>s+e.u,0);const pal=['--accent','--later','--stay','--now','--next','--ink'];const colr=d=>pal[docs.indexOf(d)%6];
 const edo=E.bod==='EDOMEX';const nT=t=>env.filter(e=>e.tp===t).length;
 const bxOf=(e,f)=>{const c=e.comps.find(c=>c.fk===f&&c.caja);return c?cjParse(f,c.caja):null};
 const boxSort=(f,ls)=>{const F=DATA.facturas[f];if(!F||!F.cajas)return ls;return ls.slice().sort((a,b)=>{const x=bxOf(a,f),y=bxOf(b,f);if(!x||!y)return (!x)-(!y)||a.no-b.no;return x.g.localeCompare(y.g)||x.a-y.a||a.no-b.no})};
 const scopes=sec?[{fk:sec,name:ftitle(sec),short:fab(sec),lines:boxSort(sec,env.filter(e=>e.fk===sec))}]
  :[{name:`Todo el envío ${num}`,short:'',lines:env}].concat(docs.length>1?docs.map(f=>({fk:f,name:ftitle(f),short:fab(f),lines:boxSort(f,env.filter(e=>e.fk===f))})).filter(s=>s.lines.length):[]);
 (sec?[sec]:docs).forEach(f=>{const FF=DATA.facturas[f];if(!FF||!FF.cajas)return;Object.keys(FF.cajas.groups).sort().forEach(g=>{const ls=boxSort(f,env.filter(e=>{const p=bxOf(e,f);return e.fk===f&&p&&p.g===g}));const G=FF.cajas.groups[g];if(ls.length){const at=scopes.reduce((x,S,i)=>S.fk===f||(S.grp&&S.grp.f===f)?i:x,-1);scopes.splice(at+1,0,{name:`${ftitle(f)} · Grupo ${g} · ${G.alm?'Almacén '+G.alm:'almacén por confirmar'} (${G.n} cajas)`,short:fab(f)+g,lines:ls,grp:{f,g,n:G.n,alm:G.alm||''}})}})});
 // Las etiquetas sin caja confirmada también deben poder descargarse por sección.
 (sec?[sec]:docs).forEach(f=>{const FF=DATA.facturas[f];if(!FF||!FF.cajas)return;const ls=env.filter(e=>e.fk===f&&!bxOf(e,f));if(!ls.length)return;const at=scopes.reduce((x,S,i)=>S.fk===f||(S.grp&&S.grp.f===f)?i:x,-1);scopes.splice(at+1,0,{fk:f,name:`${ftitle(f)} · Sin caja confirmada`,short:fab(f)+' PEND',lines:ls,unlocated:true})})

 scopes.forEach(s=>s.n=s.lines.reduce((x,e)=>x+e.u,0));
 root.innerHTML=`<div class="docHead"><div><div class="eyebrow">Envío a Full · ${edo?'Edo. Méx. · bodega de '+(m.size==='G'?'grandes':'medianos'):'Cuernavaca'}</div><h1>Envío ${num} · ${m.dia}</h1>${sec?`<div class="sechead">Solo esta sección: ${blogo(ftitle(sec))}<b>${esc(ftitle(sec))}</b></div>`:''}</div>
  <div class="meta"><span>Destino <b>${m.dest}</b>${edo?(m.size==='G'?' (grande / extragrande)':' (pequeño / mediano)'):''}</span><span><b>${fmt(tot)}</b> unidades ML${!sec&&m.meta?' de '+fmt(m.meta):''}</span></div></div>
  <div class="prog2"><div class="ptxt"><span><b class="dn">0</b> de <b>${env.length}</b> publicaciones surtidas</span><span><b class="du">0</b> de <b>${fmt(tot)}</b> unidades surtidas</span><b class="dp">0%</b></div><div class="pbar" role="progressbar" aria-label="Avance de surtido" aria-valuemin="0" aria-valuemax="100"><i class="dpi"></i></div></div>
  ${ADMIN?shareBar('e',num,'Envío '+num+' · '+m.dia+' · '+m.dest)+sectionLinks(num,docs,env):''}${FXX.shareBox(num)}
  <div class="sbar"><div class="stk"><span class="stt"><b>Envío ${num}</b> · ${esc(m.dia)} · ${esc(m.dest)}${sec?` · <b>Sección ${esc(ftitle(sec))}</b>`:''}</span><span class="stsel"></span><span class="stprog mono"></span><span class="stgrp"></span></div><input type="search" class="q" placeholder="Buscar Código ML, código de proveedor, caja o #" aria-label="Buscar código">${FXX.scanBtn()}</div><div class="tools"><label class="sel">Ordenar <select class="so"><option value="fact">Por número de etiqueta</option><option value="caja">Por caja</option><option value="code">Por código de proveedor</option><option value="cml">Por Código ML</option><option value="qmax">Más unidades primero</option><option value="qmin">Menos unidades primero</option></select></label>
  <div class="seg sg"><button data-s="all" aria-pressed="true">Todos</button><button data-s="pend" aria-pressed="false">Pendientes</button><button data-s="done" aria-pressed="false">Surtidos</button></div><span class="mono cnt"></span></div>
  ${obsPanel()}
  ${FXX.labels()?labelsPanel(num,scopes):''}
  ${typeChips(nT)}
  ${!sec&&docs.length>1?`<div class="bar">${docs.map(d=>`<span style="width:${uOf(d)/tot*100}%;background:var(${colr(d)})"></span>`).join('')}</div>
  <div class="legend dl"><button class="chip" data-d="all" aria-pressed="true">Todas las facturas <span class="n">${fmt(tot)} u</span></button>${docs.map(d=>`<button class="chip" data-d="${esc(d)}" aria-pressed="false"><span style="width:10px;height:10px;border-radius:3px;background:var(${colr(d)})"></span>${blogo(ftitle(d))}${esc(ftitle(d))} <span class="n">${fmt(uOf(d))} u</span></button>`).join('')}</div>`:'<div class="dl" hidden></div>'}
  <div class="lst"></div>`;
 const q=root.querySelector('.q'),so=root.querySelector('.so'),lst=root.querySelector('.lst');
 root.querySelector('.dl').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;dfil=b.dataset.d;root.querySelectorAll('.dl [data-d]').forEach(x=>x.setAttribute('aria-pressed',x===b));const FD=DATA.facturas[dfil];so.value=FD&&FD.cajas?'caja':(sec&&DATA.facturas[sec]&&DATA.facturas[sec].cajas?'caja':'fact');draw()};
 root.querySelector('.sg').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;show=b.dataset.s;root.querySelectorAll('.sg button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
 root.querySelector('.tl').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tfil=b.dataset.t;root.querySelectorAll('.tl [data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
 q.oninput=draw;so.onchange=draw;if(sec&&DATA.facturas[sec]&&DATA.facturas[sec].cajas)so.value='caja';
 const id=e=>e.cml+'|'+e.comps.map(c=>c.code).join('+');const cc=e=>{const f=sec||(dfil!=='all'?dfil:null);return (f&&e.comps.find(c=>c.fk===f))||e.comps[0]};const cj=e=>cc(e).caja||'~';const cjk=e=>{const c=cc(e);return c.caja?c.fk+'|'+c.caja:'~'};
 const C={fact:(a,b)=>a.no-b.no,caja:(a,b)=>cjk(a).localeCompare(cjk(b),undefined,{numeric:true})||cc(a).code.localeCompare(cc(b).code),code:(a,b)=>a.comps[0].code.localeCompare(b.comps[0].code),cml:(a,b)=>a.cml.localeCompare(b.cml),qmax:(a,b)=>b.u-a.u,qmin:(a,b)=>a.u-b.u};
 const count=()=>{const d=env.filter(e=>done[id(e)]);const u=d.reduce((s,e)=>s+e.u,0);const p=tot?Math.floor(u/tot*100):0;root.querySelector('.dn').textContent=d.length;root.querySelector('.du').textContent=fmt(u);root.querySelector('.dp').textContent=p+'%';const pi=root.querySelector('.dpi');pi.style.width=p+'%';pi.parentNode.setAttribute('aria-valuenow',p);pi.classList.toggle('ok',p>=100)};
const fsn=f=>ftitle(f).replace(/^Pedido [^·]+·\s*/,'');
const xnote=e=>{const fks=[...new Set(e.comps.map(c=>c.fk))];if(e.tp!=='C'||fks.length<2)return '';
 if(!sec)return `<div class="xnote"><b>Compuesto de ${fks.length} facturas.</b> Cada pieza se saca de su factura (${fks.map(f=>esc(fsn(f))).join(' y ')}). Junta las piezas y pon una sola etiqueta por juego.</div>`;
 const mine=fks.includes(sec),others=fks.filter(f=>f!==sec).map(f=>esc(fsn(f))).join(' y ');
 return `<div class="xnote"><b>Ojo: este compuesto también aparece en la sección ${others}.</b> Aquí solo saca la pieza de ${esc(fsn(sec))}; la otra se saca en la sección ${others}. No saques nada dos veces. ${e.fk===sec?'Aquí se juntan las piezas y se pone la etiqueta.':'Lleva tu pieza a la sección '+esc(fsn(e.fk))+': ahí se juntan y se etiqueta.'}</div>`};
 const sourceRows=e=>{
  const source=c=>{const other=sec&&c.fk!==sec;return `<div class="shipment-source${other?' dim':''}"><b class="source-code mono">${esc(c.code)}</b><span class="source-detail">${c.caja?esc(cjItemFmt(c.fk,c))+' · ':''}${blogo(ftitle(c.fk))}${esc(ftitle(c.fk))}${other?`<br><b class="nohere">NO la saques aquí: se saca en la sección ${esc(fsn(c.fk))}</b>`:''}</span><b class="source-pz">${fmt(c.pz)} pz</b></div>`};
  if(e.tp!=='C')return shipmentSources(e.comps).map(source).join('');
  return shipmentComponents(e).map((g,ix)=>`<div class="shipment-component"><div class="component-head"><b>Pieza ${ix+1}</b><span>${fmt(g.pz/e.u)} por unidad ML</span><b>${fmt(g.pz)} pz en total</b></div>${g.sources.map(source).join('')}</div>`).join('');
 };

 const card=e=>{const sp=e.tp!=='I';const pz=e.comps.reduce((s,c)=>s+c.pz,0);
  return `<article class="card${sp?' sp '+TPC[e.tp]:''}${done[id(e)]?' done':''}">${sp?tband(e.tp,e.nf,tpHelp(e.tp,e.nf,shipmentComponents(e).length)):''}${img(e.img,e.tit,e.big)}<div style="min-width:0">
   <div class="top"><span class="code"><span class="no">#${e.no}</span>${e.cml}</span><span class="qty">${fmt(e.u)} <small>u. ML${e.tp==='P'||e.tp==='S'?' = '+fmt(pz)+' pz':''}</small></span></div>
   <div class="desc">${esc(e.tit)}</div>
   <div class="rows">${sourceRows(e)}</div>
   ${xnote(e)}
   ${obsView(OB.get(id(e)))}<div class="cfoot"><label class="tick"><input type="checkbox" data-k="${esc(id(e))}" ${done[id(e)]?'checked':''}> Surtido</label>${obsBtn(id(e),'#'+e.no+' '+e.cml+' · '+e.comps.map(c=>c.code).join(' + '))}${FXX.difBtnE(num,e)}</div></div></article>`};
 function draw(){
  const s=q.value.trim().toUpperCase();const sn=s.replace(/^#/,'');
  const rows=env.filter(e=>(dfil==='all'||e.comps.some(c=>c.fk===dfil))&&(tfil==='all'||e.tp===tfil)&&(show==='all'||(show==='done')===!!done[id(e)])&&(!s||e.cml.includes(s)||String(e.no)===sn||e.comps.some(c=>c.code.toUpperCase().includes(s)||String(c.caja).toUpperCase()===s)||String(e.tit).toUpperCase().includes(s))).sort(C[so.value]);
  root.querySelector('.cnt').textContent=`${rows.length} de ${env.length} publicaciones`;
  const sp=rows.filter(e=>e.tp!=='I'),ind=rows.filter(e=>e.tp==='I');let h='';
  const byBox=so.value==='caja'&&rows.some(e=>cc(e).caja);
  if(sp.length&&!byBox)h+=`<section class="spblock"><div class="sphead"><h2>Revisar primero</h2><span>Compuestos e individuales por / sobre</span></div>`+['C','P','S'].map(t=>{const r=sp.filter(e=>e.tp===t);if(!r.length)return '';
    return `<div class="group tg ${TPC[t]}"><h2>${TPG[t]}</h2><span class="mono">${r.length} publicaciones · ${fmt(r.reduce((x,e)=>x+e.u,0))} u</span></div><div class="list">${r.map(card).join('')}</div>`}).join('')+`</section>`;
  if(byBox){const gs=[];rows.forEach(e=>{const c=cc(e);const p=c.caja?cjParse(c.fk,c.caja):null;const gk=p?c.fk+'|'+p.g:'~'+c.fk;let G=gs.find(x=>x.k===gk);if(!G){G={k:gk,f:c.fk,p,bx:[]};gs.push(G)}const bk=cj(e);let b=G.bx.find(x=>x.c===bk);if(!b){b={c:bk,r:[]};G.bx.push(b)}b.r.push(e)});gs.sort((x,y)=>(!!y.p-!!x.p));
   h+=gs.map(G=>{const all=G.bx.flatMap(b=>b.r);const FF=DATA.facturas[G.f];const GD=G.p&&FF.cajas.groups[G.p.g];
    const head=G.p?`<div class="ggrp"><div class="group"><h2>${blogo(ftitle(G.f))}${esc(fsn(G.f))} · Grupo ${G.p.g} · ${esc(almTxt(G.p))} · ${FF.cajas.globalNumbering?'numeración global de '+G.p.n+' bultos':G.p.n+' cajas'}</h2><span class="mono">${all.length} publicaciones · ${fmt(all.reduce((x,e)=>x+e.u,0))} u${GD&&GD.desc?' · '+esc(GD.desc):''}</span></div>`:`<div class="ggrp"><div class="group"><h2>${blogo(ftitle(G.f))}${esc(fsn(G.f))} · sin lista de cajas</h2><span class="mono">${all.length} publicaciones · ${fmt(all.reduce((x,e)=>x+e.u,0))} u</span></div>`;
    return head+G.bx.map(b=>{const p=cjParse(G.f,b.c);if(!p)return `<div class="list">${b.r.map(card).join('')}</div>`;return `<div class="group sub"><h2>${p?(p.a===p.b?'Caja '+p.a:'Cajas '+p.a+' a '+p.b)+' de '+p.n+(p.alm?' · Almacén '+esc(p.alm):''):esc(b.c==='~'?'Sin caja':b.c)}</h2><span class="mono">${b.r.length} publicaciones · ${fmt(b.r.reduce((x,e)=>x+e.u,0))} u</span></div><div class="list">${b.r.map(card).join('')}</div>`}).join('')+'</div>'}).join('')}
  else if(ind.length){
   if(so.value==='fact'&&!sec&&docs.length>1)h+=docs.map(d=>{const r=ind.filter(e=>e.fk===d);if(!r.length)return '';return `<div class="group"><h2>${blogo(ftitle(d))}${esc(ftitle(d))}</h2><span class="mono">${r.length} publicaciones · ${fmt(r.reduce((x,e)=>x+e.u,0))} u</span></div><div class="list">${r.map(card).join('')}</div>`}).join('');
   else if(so.value==='caja'){const gs=[];ind.forEach(e=>{const k=e.fk+'|'+cj(e);let g=gs.find(x=>x.k===k);if(!g){g={k,f:e.fk,c:cj(e),r:[]};gs.push(g)}g.r.push(e)});
    h+=gs.map(g=>`<div class="group"><h2>${g.c==='~'?blogo(ftitle(g.f))+esc(fsn(g.f))+' · sin caja':esc(cjFmt(g.f,g.c))+' · '+esc(fsn(g.f))}</h2><span class="mono">${g.r.length} publicaciones · ${fmt(g.r.reduce((x,e)=>x+e.u,0))} u</span></div><div class="list">${g.r.map(card).join('')}</div>`).join('')}
   else h+=`<div class="group"><h2>Individuales</h2><span class="mono">${ind.length} publicaciones · ${fmt(ind.reduce((x,e)=>x+e.u,0))} u</span></div><div class="list">${ind.map(card).join('')}</div>`}
  lst.innerHTML=h||'<p>No hay publicaciones con ese filtro.</p>';
 }
 lst.onchange=e=>{const k=e.target.dataset.k;if(!k)return;done[k]=e.target.checked;store.set(KEY,done);count();if(show!=='all')draw();else e.target.closest('.card').classList.toggle('done',e.target.checked)};
 OB=setupObs(root,'fx-o-e-'+num,()=>`Envío ${num} · ${m.dia} · ${m.dest}${sec?' · solo '+DATA.facturas[sec].title:''}`,()=>{const d=env.filter(e=>done[id(e)]);const u=d.reduce((s,e)=>s+e.u,0);return `Avance: ${d.length} de ${env.length} publicaciones · ${fmt(u)} de ${fmt(tot)} unidades (${tot?Math.floor(u/tot*100):0}%)`},new Set(env.map(id)),()=>draw());
 const SOL={fact:'por número de etiqueta',caja:'por caja',code:'por código de proveedor',cml:'por Código ML',qmax:'más unidades primero',qmin:'menos unidades primero'};
 const stUpd=()=>{const t=root.querySelector('.stsel');if(!t)return;t.textContent=(sec?'':(dfil==='all'?'Todas las facturas':'Factura '+fsn(dfil)))+(sec?'':' · ')+'Orden '+SOL[so.value]+(show==='pend'?' · solo pendientes':show==='done'?' · solo surtidos':'');
  root.querySelector('.stprog').textContent=root.querySelector('.dn').textContent+' de '+env.length+' surtidas · '+root.querySelector('.dp').textContent};
 const stGrp=()=>{const g=root.querySelector('.stgrp');if(!g||!root.isConnected)return;const lim=root.querySelector('.sbar').getBoundingClientRect().bottom+4;let cur='',sub='';
  root.querySelectorAll('.lst .ggrp>.group h2, .lst .group.sub h2, .lst > .group h2, .lst .spblock .sphead h2').forEach(h=>{if(h.getBoundingClientRect().top<lim){if(h.closest('.group.sub'))sub=h.textContent;else{cur=h.textContent;sub=''}}});
  g.textContent=cur?('Estás en: '+cur+(sub?' › '+sub:'')):'';g.hidden=!cur};
 window.addEventListener('scroll',stGrp,{passive:true});
 const _draw=draw;draw=function(){_draw();stUpd();stGrp()};const _count=count;
 root.addEventListener('change',()=>setTimeout(stUpd,0));root.addEventListener('click',()=>setTimeout(stUpd,0));
 count();draw();setupLabels(root,num,scopes);FXX.afterEnvio(root,num,sec);
}
function sectionLinks(num,docs,env){
 const rows=[{k:'e:'+num,name:`Todo el envío ${num}`,lines:env,f:null}].concat(docs.map(f=>({k:`e:${num}|${f}`,name:ftitle(f),f,lines:env.filter(e=>e.comps.some(c=>c.fk===f))})));
 return `<details class="secs"><summary><span class="ltitle">Links para almacén</span><span class="mono">envío completo o una sola factura</span></summary><div class="tbl"><table style="min-width:640px"><thead><tr><th>Qué ven</th><th style="text-align:right">Publicaciones</th><th style="text-align:right">Unidades</th><th>Link</th></tr></thead><tbody>${rows.map(r=>{const url=isoUrl(r.k);const t=`Envío ${num} · ${EM[num].dia} · ${EM[num].dest}${r.f?' · solo '+DATA.facturas[r.f].title:''}`;
  return `<tr><td>${r.f?blogo(ftitle(r.f))+esc(r.name)+` <span class="mono">(${esc(fab(r.f))})</span>`:'<b>'+esc(r.name)+'</b>'}</td><td class="n">${r.lines.length}</td><td class="n">${fmt(r.lines.reduce((s,e)=>s+e.u,0))}</td><td style="white-space:nowrap">${url?`<button class="btn cp" data-url="${esc(url)}">Copiar link</button> <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t+'\n'+url)}">WhatsApp</a> <a class="btn" target="_blank" rel="noopener" href="${esc(url)}">Abrir</a>`:'—'}</td></tr>`}).join('')}</tbody></table></div><p class="mini">Cada link muestra solo ese envío (o solo esa factura dentro del envío), sin menú ni acceso a otros envíos.</p></details>`}
/* ---------- etiquetas ---------- */
const C128=["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"];
function c128(s){const v=[104];for(const ch of String(s)){const c=ch.charCodeAt(0)-32;v.push(c<0||c>94?0:c)}let sum=104;for(let i=1;i<v.length;i++)sum+=v[i]*i;v.push(sum%103,106);return v.map(x=>C128[x]).join('')}
function barPath(s,x0,y0,h,mod){const p=c128(s);let x=x0,d='';for(let i=0;i<p.length;i++){const w=+p[i]*mod;if(i%2===0)d+=`M${x} ${y0}h${w}v${h}h-${w}z`;x+=w}return d}
const trunc=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s};
function wrapT(t,max,lines){const w=String(t||'').split(/\s+/).filter(Boolean);const out=[];let cur='';for(const x of w){if((cur+' '+x).trim().length<=max)cur=(cur+' '+x).trim();else{out.push(cur);cur=x;if(out.length===lines)break}}if(out.length<lines&&cur)out.push(cur);
 const used=out.join(' ').length;if(used<String(t||'').trim().length&&out.length)out[out.length-1]=trunc(out[out.length-1]+' ',max);return out.slice(0,lines)}
// View-only grouping: keep the original reservation rows and progress IDs intact.
function shipmentSources(comps){
 const groups=new Map();
 for(const c of comps){
  const key=JSON.stringify(Object.keys(c).filter(k=>k!=='pz').sort().map(k=>[k,c[k]]));
  if(!groups.has(key))groups.set(key,{...c,pz:0});
  groups.get(key).pz+=Number(c.pz);
 }
 return [...groups.values()];
}
function shipmentComponents(e){
 const groups=new Map();
 for(const c of e.comps){
  const key=String(c.sust&&/^en lugar de\s+/i.test(c.sust)?c.sust.replace(/^en lugar de\s+/i,''):c.code).trim().toUpperCase();
  if(!groups.has(key))groups.set(key,{code:key,pz:0,sources:[]});
  const g=groups.get(key);g.pz+=Number(c.pz);g.sources.push(c);
 }
 return [...groups.values()].map(g=>({...g,sources:shipmentSources(g.sources)}));
}

function typeLine(e){const c=e.comps[0];
 if(e.tp==='I'&&e.nf===1&&e.comps.length>1&&e.comps.reduce((s,c)=>s+c.pz,0)===e.u)return {rev:0,text:'INDIVIDUAL'};
 if(e.tp==='C')return {rev:1,text:`COMPUESTO · ${shipmentComponents(e).length} PIEZAS`};
 if(e.tp==='P')return {rev:1,text:`POR ${e.nf} · ${e.nf} PZ POR UNIDAD`};
 if(e.tp==='S')return {rev:1,text:`SOBRE ${e.nf} · 1 PZ = ${e.nf} UNIDADES`};
 const F=DATA.facturas[e.fk];return {rev:0,text:trunc((F?F.title:'')+(c.caja?' · '+cjShort(e.fk,c.caja):''),38)}}
const zEsc=s=>Array.from(new TextEncoder().encode(String(s||''))).map(b=>b<128&&/[A-Za-z0-9 ]/.test(String.fromCharCode(b))?String.fromCharCode(b):'_'+b.toString(16).toUpperCase().padStart(2,'0')).join('');
function zplSeg(g){const e=g.e;const w=String(e.u).length;const tl=typeLine(e);const T=wrapT(e.tit,38,2).join(' ');const sku=e.sku||e.comps.map(c=>c.code).join(' + ');
 return `^XA
^CI28
^PW400
^LL200
^LH0,0
^FO24,12^A0N,26,26^FD${e.no}^FS
^FO25,12^A0N,26,26^FD${e.no}^FS
^FO24,44^A0N,18,18^FH^FD${zEsc(fab(e.fk))}^FS
^FO24,66^A0N,${w>2?17:20},${w>2?17:20}^SN${String(g.from).padStart(w,'0')},1,Y^FS
^FO${30+w*(w>2?9:11)},66^A0N,${w>2?17:20},${w>2?17:20}^FDde ${e.u}^FS
^FO112,10^BY2^BCN,52,N,N^FD${e.cml}^FS
^FO112,66^A0N,24,24^FB268,1,0,C^FD${e.cml}^FS
^FO113,66^A0N,24,24^FB268,1,0,C^FD${e.cml}^FS
^FO24,96^A0N,17,17^FB364,2,0,L^FH^FD${zEsc(T)}^FS
^FO24,136^A0N,15,15^FB364,1,0,L^FH^FDSKU: ${zEsc(trunc(sku,38))}^FS
${tl.rev?`^FO8,156^GB384,38,38^FS
^FO8,164^A0N,24,24^FR^FB384,1,0,C^FH^FD${zEsc(tl.text)}^FS`:`^FO24,164^A0N,20,20^FB364,1,0,L^FH^FD${zEsc(tl.text)}^FS`}
^PQ${g.to-g.from+1},0,1,Y
^XZ`}
function sepInfo(num,scope,i,nl,n,st){return [`ENVÍO ${num} · ${EM[num].dest}`,trunc(scope.name,44),`LOTE ${i+1} DE ${nl} · ${fmt(n)} ETIQUETAS`,`Etiquetas ${fmt(st)} a ${fmt(st+n-1)}`]}
function zplSep(L){return `^XA
^CI28
^PW400
^LL200
^LH0,0
^FO0,14^A0N,30,30^FB400,1,0,C^FH^FD${zEsc(L[0])}^FS
^FO10,56^A0N,22,22^FB380,2,0,C^FH^FD${zEsc(L[1])}^FS
^FO8,112^GB384,40,40^FS
^FO8,122^A0N,22,22^FR^FB384,1,0,C^FH^FD${zEsc(L[2])}^FS
^FO0,166^A0N,20,20^FB400,1,0,C^FH^FD${zEsc(L[3])}^FS
^XZ`}
const SVGF='font-family="Arial Narrow,Arial,Helvetica,sans-serif"';
function labelSVG(e,sn,ref){const w=String(e.u).length;const tl=typeLine(e);const T=wrapT(e.tit,38,2);const sku=e.sku||e.comps.map(c=>c.code).join(' + ');
 return `<svg viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="200" fill="#fff"/><g ${SVGF} fill="#000" dominant-baseline="hanging">
<text x="24" y="12" font-size="29" font-weight="700">${e.no}</text><text x="24" y="44" font-size="19" font-weight="700">${esc(fab(e.fk))}</text><text x="24" y="66" font-size="${w>2?18:21}">${String(sn).padStart(w,'0')} de ${e.u}</text>
${ref?`<use href="#bc-${e.cml}"/>`:`<path d="${barPath(e.cml,112,10,52,2)}"/>`}
<text x="246" y="66" font-size="26" font-weight="700" text-anchor="middle">${e.cml}</text>
${T.map((t,i)=>`<text x="24" y="${96+i*19}" font-size="19">${esc(t)}</text>`).join('')}
<text x="24" y="136" font-size="16">SKU: ${esc(trunc(sku,38))}</text>
${tl.rev?`<rect x="8" y="156" width="384" height="38"/><text x="200" y="163" font-size="25" font-weight="700" fill="#fff" text-anchor="middle">${esc(tl.text)}</text>`:`<text x="24" y="164" font-size="21">${esc(tl.text)}</text>`}
</g></svg>`}
function sepSVG(L){return `<svg viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="200" fill="#fff"/><g ${SVGF} fill="#000" dominant-baseline="hanging" text-anchor="middle">
<text x="200" y="14" font-size="29" font-weight="700">${esc(L[0])}</text>${wrapT(L[1],34,2).map((t,i)=>`<text x="200" y="${56+i*24}" font-size="23">${esc(t)}</text>`).join('')}
<rect x="8" y="112" width="384" height="40"/><text x="200" y="122" font-size="23" font-weight="700" fill="#fff">${esc(L[2])}</text><text x="200" y="166" font-size="21">${esc(L[3])}</text></g></svg>`}
function lots(lines,k){const out=[];let cur=[],n=0;
 for(const e of lines){let left=e.u,from=1;while(left>0){const take=k?Math.min(left,k-n):left;cur.push({e,from,to:from+take-1});n+=take;from+=take;left-=take;if(k&&n>=k){out.push(cur);cur=[];n=0}}}
 if(cur.length)out.push(cur);return out}
const lotN=l=>l.reduce((s,g)=>s+g.to-g.from+1,0);
function labelsPanel(num,scopes){const S=scopes[0];
 return `<details class="labs"><summary><span class="ltitle">Imprimir etiquetas</span><span class="mono">${fmt(S.n)} etiquetas · por lotes de 50 o 100</span></summary><div class="lbody">
  ${scopes.length>1?`<label class="sel">Qué imprimir <select class="lsc">${scopes.map((s,i)=>`<option value="${i}">${s.grp?'\u00a0\u00a0\u00a0↳ ':''}${esc(s.grp?s.name.replace(/^.*? · (Grupo )/,'$1'):s.name)}${s.short?' ('+esc(s.short)+')':''} · ${fmt(s.n)} etiquetas</option>`).join('')}</select></label>`:`<div><b>${esc(S.name)}</b> <span class="mono">· ${fmt(S.n)} etiquetas</span></div>`}
  <div class="lrow lrng" hidden><span class="mini">Cajas del grupo:</span><label class="sel">de la <input type="number" class="lra" min="1" step="1" inputmode="numeric"></label><label class="sel">a la <input type="number" class="lrb" min="1" step="1" inputmode="numeric"></label><span class="mini lrn"></span><button class="btn lrall" type="button">Grupo completo</button></div><div class="lrbx"></div>
  <div class="lrow"><span class="mini">Dividir en lotes de</span><div class="seg lseg"><button data-k="0" aria-pressed="false">Sin dividir</button><button data-k="50" aria-pressed="false">50</button><button data-k="100" aria-pressed="true">100</button></div><label class="sel">Otro <input type="number" class="lk" min="1" step="1" inputmode="numeric" placeholder="Ej. 30"></label><label class="tick" style="margin:0"><input type="checkbox" class="lsep" checked> Etiqueta separadora al inicio de cada lote</label></div>
  <div class="lone"><label class="sel" style="flex:1">Reimprimir una sola etiqueta <input type="search" class="l1q" placeholder="Número de etiqueta (#), código ML, SKU o título" style="min-width:240px"></label><div class="l1res"></div></div>
  <div class="lots"></div><div class="lmsg mini" role="status"></div><div class="lprev"></div>
  <p class="mini">Imprimir abre la ventana de impresión del navegador: elige la impresora de etiquetas, tamaño 2 x 1 pulgadas (50.8 x 25.4 mm) y márgenes en cero. Descargar ZPL da el archivo en el mismo formato de la plantilla full, para mandarlo directo a la impresora.</p></div></details>`}
function setupLabels(root,num,scopes){const P=root.querySelector('.labs');if(!P)return;let sci=0,k=100,L=[],ra=0,rb=0;
 const rng=P.querySelector('.lrng'),iA=P.querySelector('.lra'),iB=P.querySelector('.lrb'),rbx=P.querySelector('.lrbx');
 const bxL=(e,G)=>{const c=e.comps.find(c=>c.fk===G.f&&c.caja);return c?cjParse(G.f,c.caja):null};
 const cur=()=>{const S=scopes[sci];const G=S.grp;if(!G||!ra||!rb||(ra===1&&rb===G.n))return S;const lo=Math.min(ra,rb),hi=Math.max(ra,rb);
  const ls=S.lines.filter(e=>{const p=bxL(e,G);return p&&p.b>=lo&&p.a<=hi});return {name:S.name.replace(/ \(\d+ cajas\)$/,'')+` · caja${lo===hi?' '+lo:'s '+lo+' a '+hi} de ${G.n}`,short:S.short+lo+(hi!==lo?'-'+hi:''),lines:ls,n:ls.reduce((x,e)=>x+e.u,0)}};
 function setRng(){const G=scopes[sci].grp;rng.hidden=!G;rbx.innerHTML='';if(!G){ra=rb=0;return}iA.max=iB.max=G.n;if(!ra){ra=1;rb=G.n}iA.value=ra;iB.value=rb;
  const S=cur();P.querySelector('.lrn').textContent=`de ${G.n} · ${fmt(S.n!=null?S.n:scopes[sci].n)} etiquetas`;
  const blocks=[];scopes[sci].lines.forEach(e=>{const p=bxL(e,G);if(p&&!blocks.some(b=>b.a===p.a&&b.b===p.b))blocks.push(p)});blocks.sort((x,y)=>x.a-y.a);
  rbx.innerHTML=`<div class="chips bxch"><span class="mini">Caja por caja:</span>${blocks.map(b=>`<button type="button" class="chip${ra===b.a&&rb===b.b?' sel':''}" data-ra="${b.a}" data-rb="${b.b}">${b.a===b.b?'Caja '+b.a:'Cajas '+b.a+'–'+b.b}</button>`).join('')}</div>${blocks.some(b=>b.a!==b.b)?'<p class="mini">Cuando un mismo producto viene repartido en varias cajas (por ejemplo cajas 1–8), sus etiquetas salen juntas aunque elijas solo una de esas cajas.</p>':''}`}
 rbx.onclick=ev=>{const b=ev.target.closest('[data-ra]');if(!b)return;ra=+b.dataset.ra;rb=+b.dataset.rb;setRng();drawLots()};
 iA.oninput=iB.oninput=()=>{const G=scopes[sci].grp;const a=parseInt(iA.value,10),b=parseInt(iB.value,10);if(a>0&&b>0&&a<=G.n&&b<=G.n){ra=a;rb=b;setRng();drawLots()}};
 P.querySelector('.lrall').onclick=()=>{const G=scopes[sci].grp;ra=1;rb=G.n;setRng();drawLots()};
 const lotsEl=P.querySelector('.lots'),prev=P.querySelector('.lprev'),msg=P.querySelector('.lmsg'),sep=P.querySelector('.lsep');
 const starts=()=>{let s=1;return L.map(l=>{const a=s;s+=lotN(l);return a})};
 function drawLots(){L=lots(cur().lines,k);const st=starts();prev.innerHTML='';msg.textContent='';
  lotsEl.innerHTML=L.map((l,i)=>{const n=lotN(l);const a=l[0].e.no,b=l[l.length-1].e.no;return `<div class="lot"><div><b>Lote ${i+1}</b> <span class="mono">· etiquetas ${fmt(st[i])} a ${fmt(st[i]+n-1)} · #${a}${b!==a?' a #'+b:''} · ${fmt(n)} etiq.</span></div><div class="lbtn"><button class="btn" data-a="ver" data-i="${i}">Ver</button><button class="btn pri" data-a="imp" data-i="${i}">Imprimir</button><button class="btn" data-a="zpl" data-i="${i}">Descargar ZPL</button><button class="btn" data-a="cpz" data-i="${i}">Copiar ZPL</button></div></div>`}).join('')||'<p class="mini" style="padding:8px">Sin etiquetas.</p>'}
 const sepL=i=>sepInfo(num,cur(),i,L.length,lotN(L[i]),starts()[i]);
 const zplLot=i=>(sep.checked?zplSep(sepL(i))+'\n':'')+L[i].map(zplSeg).join('\n');
 const fname=i=>`Etiquetas_Envio${num}${cur().short?'_'+cur().short.replace(/\s+/g,''):''}_lote${i+1}de${L.length}.zpl`;
 const sl=P.querySelector('.lsc');if(sl)sl.onchange=()=>{sci=+sl.value;ra=rb=0;setRng();drawLots()};
 P.querySelector('.lseg').onclick=ev=>{const b=ev.target.closest('[data-k]');if(!b)return;k=+b.dataset.k;P.querySelector('.lk').value='';P.querySelectorAll('.lseg button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawLots()};
 P.querySelector('.lk').oninput=ev=>{const v=parseInt(ev.target.value,10);if(v>0){k=v;P.querySelectorAll('.lseg button').forEach(x=>x.setAttribute('aria-pressed','false'));drawLots()}};
 lotsEl.onclick=async ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const i=+b.dataset.i;const a=b.dataset.a;
  if(a==='ver'){const items=[];if(sep.checked)items.push(sepSVG(sepL(i)));for(const g of L[i]){for(let s=g.from;s<=g.to&&items.length<40;s++)items.push(labelSVG(g.e,s,false));if(items.length>=40)break}
   const n=lotN(L[i])+(sep.checked?1:0);prev.innerHTML=`<div class="group" style="grid-column:1/-1;margin:0"><h3>Vista previa · lote ${i+1}</h3><span class="mono">${n>40?'primeras 40 de '+fmt(n):fmt(n)+' etiquetas'}</span></div>`+items.map(x=>`<div class="lp">${x}</div>`).join('');prev.scrollIntoView({block:'nearest',behavior:'smooth'})}
  else if(a==='imp')printLot(L[i],sep.checked?sepL(i):null,msg);
  else if(a==='zpl'){await saveText(fname(i),zplLot(i));msg.textContent=`Lote ${i+1}: archivo ZPL generado.`}
  else if(a==='cpz'){try{await navigator.clipboard.writeText(zplLot(i));msg.textContent=`Lote ${i+1}: ZPL copiado.`}catch(_){msg.textContent='No se pudo copiar; usa Descargar ZPL.'}}};
 const l1q=P.querySelector('.l1q'),l1r=P.querySelector('.l1res');const ALLL=(scopes[0]&&scopes[0].lines)||[];
 if(l1q){l1q.oninput=()=>{const q=l1q.value.trim().replace(/^#/,'').toLowerCase();if(!q){l1r.innerHTML='';return}
  const hits=ALLL.filter(e=>/^\d+$/.test(q)?String(e.no)===q:((e.cml||'')+' '+(e.sku||'')+' '+(e.tit||'')+' '+e.comps.map(c=>c.code).join(' ')).toLowerCase().includes(q)).slice(0,12);
  l1r.innerHTML=hits.length?hits.map((e,i)=>`<div class="lot"><div><b>#${e.no}</b> <span class="mono">· ${esc(e.cml)} · ${fmt(e.u)} pz</span><div class="mini">${esc(trunc(e.tit,70))}</div></div><div class="lbtn"><label class="sel">Pieza <select class="l1s" data-i="${i}">${Array.from({length:e.u},(_,s)=>`<option value="${s+1}">${s+1} de ${e.u}</option>`).join('')}</select></label><button class="btn" data-l1="ver" data-i="${i}">Ver</button><button class="btn pri" data-l1="imp" data-i="${i}">Imprimir</button><button class="btn" data-l1="zpl" data-i="${i}">ZPL</button></div></div>`).join(''):'<p class="mini">No se encontró esa etiqueta en este envío.</p>';
  l1r.onclick=async ev=>{const b=ev.target.closest('[data-l1]');if(!b)return;const e=hits[+b.dataset.i];const s=+l1r.querySelector(`.l1s[data-i="${b.dataset.i}"]`).value;const g={e,from:s,to:s};
   if(b.dataset.l1==='ver'){prev.innerHTML=`<div class="lp">${labelSVG(e,s,false)}</div>`;prev.scrollIntoView({block:'nearest',behavior:'smooth'})}
   else if(b.dataset.l1==='imp')printLot([g],null,msg);
   else{await saveText(`Etiqueta_Envio${num}_${e.no}_${s}de${e.u}.zpl`,zplSeg(g));msg.textContent=`Etiqueta #${e.no} (${s} de ${e.u}): archivo ZPL generado.`}}}}
 setRng();drawLots()}
function printLot(lot,sepL,msg){const pa=document.getElementById('printArea');if(!pa)return;
 const codes=[...new Set(lot.map(g=>g.e.cml))];
 let h=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${codes.map(c=>`<path id="bc-${c}" d="${barPath(c,112,10,52,2)}"/>`).join('')}</defs></svg>`;
 if(sepL)h+=`<div class="pl">${sepSVG(sepL)}</div>`;
 lot.forEach(g=>{for(let s=g.from;s<=g.to;s++)h+=`<div class="pl">${labelSVG(g.e,s,true)}</div>`});
 pa.innerHTML=h;const st=document.createElement('style');st.textContent='@page{size:50.8mm 25.4mm;margin:0}';document.head.appendChild(st);document.body.classList.add('plab');
 const clean=()=>{document.body.classList.remove('plab');st.remove();pa.innerHTML='';removeEventListener('afterprint',clean)};addEventListener('afterprint',clean);
 setTimeout(()=>{try{window.print()}catch(_){clean();if(msg)msg.textContent='Esta vista no permite imprimir; abre el link del envío o usa Descargar ZPL.'}},60)}
async function saveText(name,text){
 try{if(window.claude&&window.claude.use){const dl=await window.claude.use('downloads');if(dl){try{await dl.save({filename:name.replace(/\.zpl$/,'.txt'),data:text});return}catch(e){if(e&&e.code==='declined')return}}}}catch(_){}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
/* ---------- aviso de factura incompleta ---------- */
function parcialNote(keys){return keys.filter(k=>DATA.facturas[k]&&DATA.facturas[k].parcial).map(k=>{const F=DATA.facturas[k];
 return `<div class="note warn"><b>${F.encamino?'En camino':'Factura incompleta'} · ${esc(F.title)}.</b> ${esc(F.parcial)}${F.obsr&&F.obsr.length?`<div class="mini" style="margin-top:4px">Recepción: ${esc(F.obsr.join(' '))}</div>`:''}</div>`}).join('')}
/* ---------- observaciones ---------- */
const OREAS=['Dañado','Color o modelo distinto','Falta pieza','Sobra pieza','Código o etiqueta no coincide','Otro'];
const obsBtn=(id,label)=>`<button type="button" class="btn obtn" data-oid="${esc(id)}" data-olabel="${esc(label)}">Observación</button>`;
const obsView=o=>o?`<div class="obsv"><b>${esc(o.r)}</b>${o.t?': '+esc(o.t):''}</div>`:'';
function obsPanel(){return `<details class="obsp"><summary><span class="ltitle">Observaciones</span><span class="ocount mono">sin observaciones</span></summary><div class="lbody">
 <p class="mini" style="margin:0">Anota daños, piezas que faltan o sobran, colores o modelos distintos a lo pedido. Usa el botón <b>Observación</b> de cada producto, o agrega una general (por ejemplo, una caja abierta).</p>
 <div class="olist"></div>
 <div class="lrow"><button type="button" class="btn ogen">Agregar observación general</button></div>
 <div class="lrow"><label class="sel">Quién anota <input type="text" class="owho" autocomplete="name" placeholder="Tu nombre"></label><button type="button" class="btn wa osend">Enviar a oficina por WhatsApp</button><button type="button" class="btn ocopy">Copiar texto</button><span class="mini omsg" role="status"></span></div></div></details>`}
function setupObs(root,key,titleFn,progFn,valid,redraw){
 let O=store.get(key);const P=root.querySelector('.obsp');
 const mine=()=>Object.entries(O).filter(([k])=>valid.has(k)||k.startsWith('g:')).sort((a,b)=>a[1].ts-b[1].ts);
 const who=P.querySelector('.owho');try{who.value=localStorage.getItem('fx-who')||''}catch(_){}
 who.oninput=()=>{try{localStorage.setItem('fx-who',who.value)}catch(_){}};
 function list(){const L=mine();P.querySelector('.ocount').textContent=L.length?`${L.length} anotada${L.length>1?'s':''}`:'sin observaciones';P.classList.toggle('has',L.length>0);
  P.querySelector('.olist').innerHTML=L.length?L.map(([k,o])=>`<div class="orow"><div><b>${esc(o.r)}</b> · <span class="mono">${esc(o.label)}</span>${o.t?`<div>${esc(o.t)}</div>`:''}</div><button type="button" class="btn" data-oed="${esc(k)}">Editar</button></div>`).join(''):''}
 function text(){const L=mine();const d=new Date();
  return [`OBSERVACIONES · ${titleFn()}`,`Anotó: ${who.value.trim()||'(sin nombre)'} · ${d.toLocaleString('es-MX',{dateStyle:'short',timeStyle:'short'})}`,progFn(),'',...L.map(([k,o],i)=>`${i+1}. ${o.label} — ${o.r}${o.t?': '+o.t:''}`)].join('\n')}
 function edit(id,label){const o=O[id]||{};const dl=dialog(`<h2>Observación</h2><div class="mono" style="margin:4px 0 10px">${esc(label)}</div>
   <div class="legend oreas">${OREAS.map(r=>`<button type="button" class="chip" data-r="${esc(r)}" aria-pressed="${o.r===r}">${esc(r)}</button>`).join('')}</div>
   <label class="mini" style="display:block;margin-top:10px">Detalle (qué pasó, cuántas piezas, qué color llegó…)</label><textarea class="otxt" rows="4">${esc(o.t||'')}</textarea>
   <div class="lrow" style="margin-top:10px"><button type="button" class="btn pri osave">Guardar</button>${O[id]?'<button type="button" class="btn odel">Borrar</button>':''}<button type="button" class="btn ocancel">Cancelar</button><span class="mini oerr" role="status"></span></div>`);
  let r=o.r||'';dl.querySelector('.oreas').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;r=b.dataset.r;dl.querySelectorAll('.oreas [data-r]').forEach(x=>x.setAttribute('aria-pressed',x===b))};
  dl.querySelector('.osave').onclick=()=>{const t=dl.querySelector('.otxt').value.trim();if(!r&&!t){dl.querySelector('.oerr').textContent='Elige un motivo o escribe el detalle.';return}
   O[id]={r:r||'Otro',t,label,ts:o.ts||Date.now()};store.set(key,O);closeDialog();list();redraw()};
  const del=dl.querySelector('.odel');if(del)del.onclick=()=>{delete O[id];store.set(key,O);closeDialog();list();redraw()};
  dl.querySelector('.ocancel').onclick=closeDialog;setTimeout(()=>dl.querySelector('.otxt').focus(),50)}
 root.addEventListener('click',e=>{const b=e.target.closest('.obtn');if(b){edit(b.dataset.oid,b.dataset.olabel);return}
  const ed=e.target.closest('[data-oed]');if(ed){const k=ed.dataset.oed;edit(k,O[k].label);return}});
 P.querySelector('.ogen').onclick=()=>edit('g:'+Date.now(),'General');
 P.querySelector('.osend').onclick=()=>{if(!mine().length){P.querySelector('.omsg').textContent='Todavía no hay observaciones.';return}window.open('https://wa.me/?text='+encodeURIComponent(text()),'_blank','noopener')};
 P.querySelector('.ocopy').onclick=async()=>{try{await navigator.clipboard.writeText(text());P.querySelector('.omsg').textContent='Texto copiado.'}catch(_){P.querySelector('.omsg').textContent='No se pudo copiar.'}};
 list();return {get:id=>O[id]}}
/* ---------- ventanas ---------- */
function dialog(html){let o=document.getElementById('dlg');if(!o){o=document.createElement('div');o.id='dlg';o.className='dlgwrap';o.innerHTML='<div class="dlg" role="dialog" aria-modal="true"></div>';document.body.appendChild(o);o.addEventListener('click',e=>{if(e.target===o)closeDialog()})}
 o.querySelector('.dlg').innerHTML=html;o.hidden=false;document.body.classList.add('zopen');return o.querySelector('.dlg')}
function closeDialog(){const o=document.getElementById('dlg');if(o){o.hidden=true;o.querySelector('.dlg').innerHTML=''}document.body.classList.remove('zopen')}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDialog()});
/* ---------- ayuda ---------- */
const HELP=`<h2>Cómo usar esta página</h2>
<p>Aquí está lo que tienes que surtir. Cada tarjeta es una publicación de Mercado Libre (envío) o un código del proveedor (factura). El link solo muestra tu envío, tu factura o tu parte de una factura.</p>
<h3>Paso a paso para surtir un envío</h3>
<ol>
<li><b>Empieza por el recuadro “Revisar primero”.</b> Ahí están los compuestos y los individuales por y sobre, que se arman distinto.</li>
<li><b>Busca el código</b> en la barra de arriba: Código ML, código del proveedor, número de caja o número de etiqueta (#12). Solo se quedan en pantalla los que coinciden.</li>
<li><b>Toma exactamente las piezas que dice cada renglón</b>, de la factura y la caja que indica. No tomes la caja completa.</li>
<li><b>Pega una etiqueta por cada unidad.</b> El número grande de la etiqueta es el mismo # de la tarjeta.</li>
<li><b>Marca “Surtido”.</b> Arriba ves cuántas publicaciones y unidades llevas y el porcentaje de avance. Con el botón <b>Pendientes</b> ves solo lo que falta.</li>
</ol>
<p class="mini">Las palomitas y las observaciones se guardan en este celular o computadora. Si cambias de equipo no aparecen.</p>
<h3>Los tres tipos especiales</h3>
<div class="htype tc"><b>COMPUESTO</b> (naranja): una unidad se arma con dos o más piezas distintas, por ejemplo un juego de rin delantero y trasero o una caja de velocidades con sus engranes. Junta todas las piezas del juego y pon <b>una sola etiqueta por juego</b>. Si una pieza viene de otra factura, la tarjeta lo indica.</div>
<div class="htype tp"><b>INDIVIDUAL POR</b> (azul): cada unidad lleva varias piezas iguales. “Por 10” quiere decir 10 piezas en cada unidad; si dice 5 unidades, son 50 piezas y 5 etiquetas.</div>
<div class="htype ts"><b>INDIVIDUAL SOBRE</b> (verde): una pieza del proveedor alcanza para varias unidades. “Sobre 2” quiere decir que un par se separa en 2 unidades (por ejemplo, un par de direccionales). Separa y etiqueta cada unidad.</div>
<p><b>Individual</b> (sin color): una pieza es una unidad.</p>
<h3>¿Por qué solo se toman unas piezas de una factura?</h3>
<p>Lo que llega no se va todo a Full. Se manda solo lo que se va a vender en los próximos días; el resto se queda en bodega o se aparta para los siguientes envíos. Por eso cada renglón dice cuántas piezas tomar y la factura marca en morado lo que <b>se queda en bodega</b>.</p>
<h3>¿Por qué un envío usa varias facturas?</h3>
<p>Un envío se arma con lo que llegó de distintos proveedores y días. Cada renglón dice de qué factura y caja sale. Si te pasaron el link de una sola factura, solo ves lo que te toca de ella.</p>
<h3>Observaciones</h3>
<p>Si algo llega dañado, falta o sobra, o el proveedor mandó otro color o modelo, presiona <b>Observación</b> en esa tarjeta, elige el motivo y escribe el detalle. Para algo que no es de un producto (por ejemplo, una caja abierta) usa <b>Agregar observación general</b>. Al terminar, abre <b>Observaciones</b> arriba, escribe tu nombre y presiona <b>Enviar a oficina por WhatsApp</b>.</p>

<h3>Fotos</h3>
<p>Toca la foto para verla en grande y revisar detalles (color, modelo, conector).</p>
<p>Si tienes dudas, anótalo en observaciones o pregúntale a tu encargado.</p>`;
function openHelp(){const d=dialog(HELP+`<div class="lrow" style="margin-top:14px"><button type="button" class="btn pri hok">Entendido</button></div>`);d.classList.add('help');
 d.querySelector('.hok').onclick=()=>{try{localStorage.setItem('fx-help-v1','1')}catch(_){}closeDialog()};d.scrollTop=0}
function addHelpBtn(){if(document.querySelector('.helpfab'))return;const b=document.createElement('button');b.type='button';b.className='helpfab';b.textContent='Ayuda';b.onclick=openHelp;document.body.appendChild(b)}

/* ---------- resumen ---------- */
function track(F){const t={};let qM=0,qG=0;F.items.forEach(i=>{const b=itemBod(i);i.dest.forEach(d=>t[d.env]=(t[d.env]||0)+d.pz);if(i.stay>0){if(b.bod==='G')qG+=i.stay;else qM+=i.stay}});return {t,qM,qG}}
function renderResumen(root){
 const W=(DATA.week?DATA.week.envs:['241','242','243','276','277','278','279','280']).filter(n=>DATA.envios[n]);
 const rowsE=W.map(n=>{const E=DATA.envios[n]||{lines:[]};const m=EM[n];const a=E.lines.reduce((s,l)=>s+l.u,0);
   const byf={};E.lines.forEach(l=>{const fk=l.comps[0].fk;byf[fk]=(byf[fk]||0)+l.u});
   const st=a>=m.meta?'Armado':`Falta ${fmt(m.meta-a)}`;const nc=E.lines.filter(l=>l.tp!=='I').length;
   return `<tr><td class="mono"><b><a href="${link('e',n)}">${n}</a></b></td><td>${m.dia}</td><td>${m.bod==='EDOMEX'?'Edo. Méx. · '+(m.size==='G'?'grandes':'medianos')+' · '+m.dest:'Cuernavaca'}</td><td class="n">${fmt(m.meta)}</td><td class="n">${fmt(a)}</td><td><div class="prog"><i style="width:${Math.min(100,a/m.meta*100)}%"></i></div></td><td><span class="status ${a>=m.meta?'c-now':'c-later'}">${st}</span>${nc?` <span class="ttag tc">${nc} ${nc===1?"especial":"especiales"}</span>`:''}</td><td>${Object.entries(byf).sort((x,y)=>y[1]-x[1]).map(([f,u])=>`<span style="white-space:nowrap">${blogo(ftitle(f))}<a href="${link('f',f)}">${esc(ftitle(f))}</a> (${fmt(u)})</span>`).join(' · ')}</td></tr>`});
 const arm=W.reduce((s,n)=>s+(DATA.envios[n]?DATA.envios[n].lines.reduce((x,l)=>x+l.u,0):0),0),meta=W.reduce((s,n)=>s+EM[n].meta,0);
 const NX=Object.keys(DATA.envios).filter(n=>!W.includes(n)).sort();
 const keys=Object.keys(DATA.facturas).filter(k=>!DATA.facturas[k].encamino);
 const arr=keys.map(k=>{const F=DATA.facturas[k];const edo=F.bod==='EDOMEX';const {t,qM,qG}=track(F);const all=F.items.reduce((s,i)=>s+i.qty,0);
   let sal=0,sem=0,esp=0,med=0,gra=0;Object.entries(t).forEach(([e,v])=>{const p=phase(e);if(p==='prev')sal+=v;else if(p==='now')sem+=v;else esp+=v;if(EM[e].size==='G')gra+=v;else med+=v});
   const q=qM+qG;
   const chips=Object.keys(t).sort((a,b)=>ord(a)-ord(b)).map(e=>`<span class="status ${PCLS[phase(e)]}" style="margin:0 4px 4px 0">${e.startsWith('S')?'Sáb 10 · '+EM[e].dest:'Envío '+e}${edo?' · '+(EM[e].size==='G'?'G':'M'):''} · ${fmt(t[e])}</span>`).join('')+(q>0?`<span class="status c-stay" style="margin:0 4px 4px 0">Bodega${edo?' · M '+fmt(qM)+' · G '+fmt(qG):''} · ${fmt(q)}</span>`:'');
   return {k,F,html:`<tr><td style="white-space:nowrap">${esc(F.llego)}</td><td>${edo?'Edo. Méx.':'Cuernavaca'}</td><td><span class="status c-next">Pedido ${esc(F.pedido)}</span></td><td>${blogo(F.title)}<a href="${link('f',k)}">${esc(F.title)}</a>${F.doc||F.bultos?`<div class="mono" style="color:var(--muted)">${esc([F.doc,F.bultos].filter(Boolean).join(' · '))}</div>`:''}</td><td class="n">${fmt(all)}</td><td class="n">${sal?fmt(sal):'—'}</td><td class="n">${sem?fmt(sem):'—'}</td><td class="n">${esp?fmt(esp):'—'}</td><td class="n">${q?fmt(q):'—'}</td><td class="n">${edo?fmt(med+qM):'—'}</td><td class="n">${edo?fmt(gra+qG):'—'}</td><td style="min-width:260px">${chips}</td></tr>`}});
 const DO=d=>{const x=String(d).match(/(\d+)/);return x?+x[1]:0};
 arr.sort((a,b)=>DO(a.F.llego)-DO(b.F.llego));
 root.innerHTML=`<div class="docHead"><div><div class="eyebrow">Envíos a Full · ${esc(DATA.week?DATA.week.label:'')}</div><h1>Cómo vamos esta semana</h1></div>
  <div class="meta"><span>Actualizado <b>${DATA.updated}</b></span><span>Meta <b>${fmt(meta)} u.</b></span><span>Armado <b>${fmt(arm)} u. (${Math.round(arm/meta*100)}%)</b></span></div></div>
  <div class="share"><button class="btn xls" data-xk="r" data-xkey="resumen">Exportar a Excel</button><span class="mini">Esta vista es solo para oficina. Al almacén compártele el link de cada envío o factura.</span></div>
  ${alertsBlock(true)}
  <div class="tbl"><table><thead><tr><th>Envío</th><th>Día</th><th>Bodega / destino</th><th style="text-align:right">Meta</th><th style="text-align:right">Armado</th><th>Avance</th><th>Estado</th><th>De qué facturas sale (u. ML)</th></tr></thead><tbody>${rowsE.join('')}</tbody></table></div>
  <h2 style="margin-top:22px">Siguientes envíos (ya apartados)</h2>
  <div class="legend" style="margin-top:8px">${NX.map(n=>`<a class="chip c-later" href="${link('e',n)}">Envío ${n} · ${EM[n].dia} · ${EM[n].dest} <span class="n">${fmt(DATA.envios[n].lines.reduce((s,l)=>s+l.u,0))} u</span></a>`).join('')}</div>
  <h2 style="margin-top:22px">Ya llegó</h2>
  <div class="tbl" style="margin-top:8px"><table style="min-width:1250px"><thead><tr><th>Llegó</th><th>Bodega</th><th>Pedido</th><th>Proveedor · documento</th><th style="text-align:right">Piezas</th><th style="text-align:right">Ya salió</th><th style="text-align:right">Envíos de esta semana</th><th style="text-align:right">En espera (siguientes)</th><th style="text-align:right">Se queda en bodega</th><th style="text-align:right">Bodega medianos</th><th style="text-align:right">Bodega grandes</th><th>Reparto por envío (piezas)</th></tr></thead><tbody>${arr.map(a=>a.html).join('')}
   <tr><td>Mar 07 oct</td><td>Cuernavaca</td><td><span class="status c-next">Pedido 53</span></td><td>${blogo('KINGMOTO')}KINGMOTO · cotización 29782</td><td class="n">785</td><td class="n">762</td><td class="n">—</td><td class="n">—</td><td class="n">23</td><td class="n">—</td><td class="n">—</td><td><span class="status c-next">Vie 09 · envío 239 · 762</span><span class="status c-stay">Bodega · 23</span></td></tr>
   <tr><td>Antes del 10</td><td>Edo. Méx.</td><td><span class="status c-next">Pedido 53</span></td><td>${blogo('Azcapotzalco')}Moto Azcapotzalco · G-163424</td><td class="n">33</td><td class="n">33</td><td class="n">—</td><td class="n">—</td><td class="n">—</td><td class="n">16</td><td class="n">17</td><td><span class="status c-next">Sáb 10 · MXRC03 · 16</span><span class="status c-next">Sáb 10 · MXCD05 · 17</span></td></tr></tbody></table></div>
  <h2 style="margin-top:22px">Falta por llegar</h2>
  <div class="tbl" style="margin-top:8px"><table style="min-width:640px"><thead><tr><th>Pedido</th><th>Bodega</th><th>Proveedor · documento</th><th style="text-align:right">Piezas</th><th>Cómo va</th></tr></thead><tbody>${DATA.pend.map(r=>`<tr><td><span class="status ${r[0]==='53'?'c-next':'c-later'}">Pedido ${r[0]}</span></td><td>${r[1]}</td><td>${blogo(r[2])}${r[2]}</td><td class="n">${r[3]==null?'—':fmt(r[3])}</td><td>${r[4]}</td></tr>`).join('')}</tbody></table></div>
  <div class="note" style="border-left-color:var(--stay)"><b>Se queda en bodega:</b> cada factura lo marca en morado y por bodega. Eso no sale en ningún envío.</div>`;
}
/* ---------- listas ---------- */
let _EF=null;function envsOf(fk){if(!fk)return '';if(!_EF){_EF={};for(const k of Object.keys(DATA.envios).sort())for(const l of DATA.envios[k].lines)for(const c of l.comps)(_EF[c.fk]=_EF[c.fk]||new Set()).add(k)}
 const es=[...(_EF[fk]||[])];return es.length?` <span class="envto">→ ${es.map(k=>`<a class="envlk" href="${link('e',k)}">Envío ${k}</a>`).join(' ')}</span>`:` <span class="envto none">→ sin envío asignado</span>`}
function pedStatus(){
 const P=DATA.peds;const g={};P.forEach(r=>{const k=r[0]+'|'+r[1]+'|'+r[2];(g[k]=g[k]||[]).push(r)});
 const peds=[...new Set(P.map(r=>r[0]))];
 return peds.map(p=>{const bods=[...new Set(P.filter(r=>r[0]===p).map(r=>r[1]))];
  const docsAll=P.filter(r=>r[0]===p);const ok=docsAll.filter(r=>r[5]).length;
  return `<div class="group"><h2><span class="pedtag">Pedido ${p}</span> ${ok} de ${docsAll.length} documentos llegaron</h2></div>`+bods.map(b=>{
   const keys=Object.keys(g).filter(k=>k.startsWith(p+'|'+b+'|'));
   const rows=keys.map(k=>{const L=g[k];const n=L.length,ll=L.filter(r=>r[5]).length;const exp=L.reduce((s,r)=>s+(r[4]||0),0),got=L.filter(r=>r[5]).reduce((s,r)=>s+(r[4]||0),0);
     const part=L.some(r=>r[7]);const st=ll===n&&!part?['Completo','c-now']:ll>0?['Parcial','c-later']:['Sin llegar','c-stay'];
     const det=L.map(r=>r[5]?`<div class="dl ${r[7]?'dpar':'dok'}">${r[7]?'◐':'✓'} ${r[6]?`<a href="${link('f',r[6])}">${esc(r[3])}</a>`:esc(r[3])} <span class="mono">· ${fmt(r[4])} pz · llegó ${esc(r[5])}</span>${envsOf(r[6])}</div>`:`<div class="dl dpen">◻ ${r[6]?`<a href="${link('f',r[6])}">${esc(r[3])}</a>`:esc(r[3])} <span class="mono">· ${r[4]==null?'—':fmt(r[4])+' pz'} · ${r[6]?'en camino (facturado)':'pendiente'}</span></div>`).join('');
     return {st,html:`<tr><td style="white-space:nowrap">${blogo(L[0][2])}<b>${esc(L[0][2])}</b></td><td class="n">${ll} / ${n}</td><td class="n">${exp?fmt(got)+' / '+fmt(exp):'—'}</td><td style="min-width:90px"><div class="prog"><i style="width:${exp?got/exp*100:0}%"></i></div></td><td><span class="status ${st[1]}">${st[0]}</span></td><td>${det}</td></tr>`}});
   const order={'Sin llegar':0,'Parcial':1,'Completo':2};rows.sort((a,b)=>order[a.st[0]]-order[b.st[0]]);
   return `<h3 style="margin:12px 0 6px">${b}</h3><div class="tbl"><table style="min-width:760px"><thead><tr><th>Marca</th><th style="text-align:right">Documentos</th><th style="text-align:right">Piezas llegadas</th><th>Avance</th><th>Estado</th><th>Documentos</th></tr></thead><tbody>${rows.map(r=>r.html).join('')}</tbody></table></div>`}).join('')}).join('');
}
function renderFacturas(root){
 const ks=Object.keys(DATA.facturas);
 root.innerHTML=`<div class="docHead"><div><div class="eyebrow">Recepción</div><h1>Cómo van llegando los pedidos</h1></div><div class="regbtns">${['CUERNAVACA','EDOMEX'].filter(b=>(DATA.llinks||{})[b]).map(b=>`<a class="btn pri" target="_blank" rel="noopener" href="${esc(DATA.llinks[b])}">Registro recepción · ${b==='EDOMEX'?'Edo. Méx.':'Cuernavaca'}</a>`).join('')}</div></div>`+alertsBlock(false)+llegadasAdmin()+cmpTable()+pedStatus()+
  `<div class="group" style="margin-top:26px"><h2>Facturas que llegaron (detalle por producto)</h2></div>`+['CUERNAVACA','EDOMEX'].map(b=>`<h3 style="margin:10px 0 6px">${b==='EDOMEX'?'Edo. Méx.':'Cuernavaca'}</h3><div class="legend">${ks.filter(k=>DATA.facturas[k].bod===b&&!DATA.facturas[k].encamino).map(k=>{const F=DATA.facturas[k];return `<a class="chip" href="${link('f',k)}"><span class="pedtag sm">Pedido ${esc(F.pedido)}</span> ${blogo(F.title)}${esc(F.title)} · ${esc(F.llego)} <span class="n">${fmt(F.items.reduce((s,i)=>s+i.qty,0))} pz</span></a>`}).join('')}</div>`).join('');
 loadLlegadasAdmin(root);
}
function envSummary(k){const E=DATA.envios[k],M=EM[k];const fx={};let tu=0;const tc={C:0,P:0,S:0,I:0};
 for(const l of E.lines){tu+=l.u;tc[l.tp]=(tc[l.tp]||0)+1;const seen=new Set();const own=l.fk||l.comps[0].fk;const multi=new Set(l.comps.map(x=>x.fk)).size>1;for(const c of l.comps){const f=fx[c.fk]=fx[c.fk]||{pubs:0,u:0,pz:0,shared:0,shu:0,own:{}};f.pz+=c.pz;if(!seen.has(c.fk)){seen.add(c.fk);if(c.fk===own){f.pubs++;f.u+=l.u;if(multi)f.shared++}else{f.shu+=l.u;f.own[own]=(f.own[own]||0)+1}}}}
 const br={};for(const fk in fx){const t=DATA.facturas[fk]?DATA.facturas[fk].title:fk;const b=t.split(' · ')[0];(br[b]=br[b]||{u:0,pz:0,pubs:0,fs:[]}).fs.push(fk);br[b].u+=fx[fk].u;br[b].pz+=fx[fk].pz;br[b].pubs+=fx[fk].pubs}
 const bs=Object.keys(br).sort((a,b)=>br[b].u-br[a].u);const sh=Object.values(fx).some(f=>f.shared);
 const rows=bs.map(b=>`<tr class="bsum"><td>${blogo(b)}<b>${esc(b)}</b></td><td class="n">${br[b].pubs}</td><td class="n">${fmt(br[b].u)}</td><td class="n">${fmt(br[b].pz)}</td></tr>`+br[b].fs.sort((x,y)=>fx[y].u-fx[x].u).map(fk=>{const F=DATA.facturas[fk]||{};const num=(F.title||fk).split(' · ').slice(1).join(' · ');return `<tr class="fsub"><td><a href="${link('f',fk)}">${esc(num||fk)}</a> <span class="mini">· Pedido ${esc(F.pedido||'')}${F.doc?' · '+esc(F.doc):''}</span>${fx[fk].shared?` <span class="mini">· incluye ${fx[fk].shared} publ. con piezas de otra factura</span>`:''}${fx[fk].shu?` <span class="mini">· además pone piezas en ${Object.values(fx[fk].own).reduce((a,b)=>a+b,0)} publ. (${fmt(fx[fk].shu)} u) cuyas etiquetas salen con ${Object.keys(fx[fk].own).map(o=>esc(fab(o)||o)).join(', ')}</span>`:''}</td><td class="n">${fx[fk].pubs}</td><td class="n">${fmt(fx[fk].u)}</td><td class="n">${fmt(fx[fk].pz)}</td></tr>`}).join('')).join('');
 const esp=(tc.C||0)+(tc.P||0)+(tc.S||0);
 return `<div class="eyebrow">${M.bod==='EDOMEX'?'Edo. Méx.':'Cuernavaca'}${M.size?' · '+(M.size==='G'?'grandes':'pequeños y medianos'):''}</div><h2 style="margin:2px 0 6px">Envío ${k}</h2>
 <div class="esmeta"><span><b>${esc(M.dia)}</b></span><span>Destino <b>${esc(M.dest)}</b></span><span><b>${fmt(tu)}</b> u${M.meta?` de meta ${fmt(M.meta)}`:''}</span><span><b>${E.lines.length}</b> publicaciones</span>${esp?`<span><b>${esp}</b> especiales (${tc.C||0} comp. · ${tc.P||0} por · ${tc.S||0} sobre)</span>`:''}</div>
 <div class="tbl"><table class="estab"><thead><tr><th>Marca / factura</th><th style="text-align:right">Publ.</th><th style="text-align:right">u. ML</th><th style="text-align:right">Piezas</th></tr></thead><tbody>${rows}</tbody></table></div>
 ${sh?'<p class="mini">Una publicación con piezas de dos facturas se cuenta una sola vez, con la factura donde salen sus etiquetas.</p>':''}
 <a class="btn primary" href="${link('e',k)}">Abrir envío ${k}</a>`}
function renderEnvios(root){if(!FXX.full()&&!root._fxc){root._fxc=1;const was=JSON.stringify(FXX.compCached(ISO.key).list);FXX.compLoad(ISO.key).then(l=>{root._fxc=0;if(JSON.stringify(l)!==was&&location.hash==='#envios')renderEnvios(root)})}
 const _MS={enero:1,febrero:2,marzo:3,abril:4,mayo:5,junio:6,julio:7,agosto:8,septiembre:9,octubre:10,noviembre:11,diciembre:12};const dk=k=>{const m=EM[k];if(!m)return '9999-12-31';if(m.fecha)return m.fecha;const x=String(m.dia||'').toLowerCase().match(/(\d{1,2})\s+de\s+([a-z]+)/);return x&&_MS[x[2]]?'2026-'+String(_MS[x[2]]).padStart(2,'0')+'-'+x[1].padStart(2,'0'):'9999-12-31'};const _t=new Date(),TODAY=_t.getFullYear()+'-'+String(_t.getMonth()+1).padStart(2,'0')+'-'+String(_t.getDate()).padStart(2,'0');
 const _vis=new Set(FXX.visibleEnvios(Object.keys(DATA.envios)));const all=Object.keys(DATA.envios).filter(k=>EM[k]&&_vis.has(k)).sort((a,b)=>dk(a).localeCompare(dk(b))||a.localeCompare(b,undefined,{numeric:true}));const ks=all.filter(k=>dk(k)>=TODAY);const past=all.filter(k=>dk(k)<TODAY).reverse();let sel=ks[0]||all[all.length-1];
 const chip=k=>{const nc=DATA.envios[k].lines.filter(l=>l.tp!=='I').length;return `<a class="chip ${PCLS[phase(k)]}" data-k="${k}" href="${link('e',k)}">Envío ${k} · ${EM[k].dia} · ${EM[k].dest} <span class="n">${fmt(DATA.envios[k].lines.reduce((s,l)=>s+l.u,0))} u</span>${nc?` <span class="ttag tc">${nc} esp.</span>`:''}</a>`};
 root.innerHTML=`<div class="docHead"><div><div class="eyebrow">Envíos a Full</div><h1>Envíos</h1></div><div class="meta">Toca un envío para ver de qué facturas se compone.</div></div><div class="elay"><div>`+['CUERNAVACA','EDOMEX'].map(b=>`<div class="group"><h2>${b==='EDOMEX'?'Edo. Méx.':'Cuernavaca'}</h2></div><div class="legend">${ks.filter(k=>EM[k].bod===b).map(chip).join('')||'<p class="mini">Sin envíos próximos.</p>'}</div>`).join('')+`<details style="margin-top:24px"><summary>Fechas anteriores (${past.length} envíos)</summary><div class="legend">${past.map(k=>`<a class="chip" data-k="${k}" href="${link('e',k)}">Envío ${k} · ${EM[k].dia} · ${EM[k].dest}</a>`).join('')}</div></details></div><aside class="eside"></aside></div>`;
 const side=root.querySelector('.eside');
 const show=k=>{if(!k)return;sel=k;side.innerHTML=envSummary(k);root.querySelectorAll('.chip[data-k]').forEach(c=>c.classList.toggle('sel',c.dataset.k===k))};
 root.querySelectorAll('.chip[data-k]').forEach(c=>c.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();show(c.dataset.k);if(innerWidth<900)side.scrollIntoView({behavior:'smooth',block:'start'})});
 show(sel);
}
/* ---------- pedido contra lo que llegó ---------- */
function pcLine(F,i){const c=F.cmp&&F.cmp.it&&F.cmp.it[i.code];if(!c)return '';const [p,k]=c;const dif=i.qty-p;
 return `<div class="pcl"><span>Pedido <b>${p?fmt(p):'—'}</b></span>${k!=null?`<span>Cotizado <b>${fmt(k)}</b></span>`:''}<span>${F.recepcion_documental?"Remisión":(F.encamino?"Facturado":"Llegó")} <b>${fmt(i.qty)}</b></span>${p&&dif!==0?`<span class="${dif<0?'neg':'pos'}">${dif<0?'Faltan '+fmt(-dif):'De más '+fmt(dif)}</span>`:''}</div>`}
function noVino(F){const L=F.cmp&&F.cmp.nv;if(!L||!L.length)return '';
 return `<details class="nvp"><summary><b>${L.length} código${L.length>1?'s':''} del pedido ${F.encamino?'no facturados':'no vinieron'}</b> <span class="mono">${fmt(L.reduce((s,r)=>s+r[2],0))} pz pedidas</span></summary><div class="tbl"><table><thead><tr><th>Código</th><th>Descripción</th><th style="text-align:right">Pedido</th><th style="text-align:right">Cotizado</th></tr></thead><tbody>${L.map(r=>`<tr><td class="mono">${esc(r[0])}</td><td>${esc(r[1])}</td><td class="n">${fmt(r[2])}</td><td class="n">${r[3]==null?'—':fmt(r[3])}</td></tr>`).join('')}</tbody></table></div></details>`}
function cmpTable(){const ks=Object.keys(DATA.facturas).filter(k=>!DATA.facturas[k].encamino&&DATA.facturas[k].cmp&&DATA.facturas[k].cmp.r);if(!ks.length)return '';
 return `<div class="group" style="margin-top:22px"><h2>Pedido contra lo que llegó</h2><span class="mono">últimas llegadas</span></div><div class="tbl"><table style="min-width:900px"><thead><tr><th>Llegó</th><th>Bodega</th><th>Proveedor · documento</th><th style="text-align:right">Pedido</th><th style="text-align:right">Cotizado</th><th style="text-align:right">Llegó</th><th style="text-align:right">% surtido</th><th style="text-align:right">No vinieron</th><th>Nota</th></tr></thead><tbody>${ks.map(k=>{const F=DATA.facturas[k],r=F.cmp.r;
  return `<tr><td style="white-space:nowrap">${esc(F.llego)}</td><td>${F.bod==='EDOMEX'?'Edo. Méx.':'Cuernavaca'}</td><td>${blogo(F.title)}<a href="${link('f',k)}">${esc(F.title)}</a> <span class="pedtag sm">Pedido ${esc(F.pedido)}</span></td><td class="n">${r.p?fmt(r.p):'—'}</td><td class="n">${r.k?fmt(r.k):'—'}</td><td class="n">${fmt(r.f)}</td><td class="n">${r.p?Math.round(r.f/r.p*100)+'%':'—'}</td><td class="n">${r.nv?r.nv+' cód.':'—'}</td><td class="mini">${esc(r.nota||'')}</td></tr>`}).join('')}</tbody></table></div>`}
/* ---------- alertas (solo recepción y resumen) ---------- */
function alertsBlock(compact){const A=DATA.alerts||[];if(!A.length)return '';
 const L=compact?A.filter(a=>a.lvl==='alta'):A;
 const one=a=>`<div class="alrt ${a.lvl}"><div><span class="atag">${a.lvl==='alta'?'Atender':'Pendiente'}</span> <b>${esc(a.t)}</b> <span class="mini">· ${a.bod==='EDOMEX'?'Edo. Méx.':a.bod==='CUERNAVACA'?'Cuernavaca':esc(a.bod||'')}</span></div><div class="ax">${esc(a.x)}</div>${a.url?`<a class="btn" href="${esc(a.url)}">${esc(a.linktext||'Ver evidencia')}</a>`:''}${a.wa?`<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(a.wa)}">${esc(a.wal||'Mandar mensaje por WhatsApp')}</a>`:''}</div>`;
 return `<section class="alrts"><div class="group"><h2>Alertas de llegadas y facturas</h2><span class="mono">${A.length} abiertas${compact&&L.length<A.length?' · aquí solo las urgentes; todas en Recepción':''}</span></div>${L.map(one).join('')}${compact&&L.length<A.length?`<a class="btn" href="#facturas">Ver todas en Recepción</a>`:''}</section>`}
/* ---------- llegadas registradas por almacén ---------- */
const SYNC=()=>String(window.FX_SYNC_URL||'').trim();
async function getLlegadas(bod,o){return FXAPP.arrivals(bod,o)}
async function postSync(o){return FXAPP.post(o)}
const fdt=v=>{v=String(v||'');if(/^\d{4}-\d\d-\d\dT/.test(v)){const d=new Date(v);if(!isNaN(d))return d.toLocaleString('es-MX',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}return v.replace('T',' ')};
const lstat=e=>e==='Autorizada'?'c-now':e==='Autorizada con diferencias'?'c-later':'c-stay';
function llegadasAdmin(){const L=DATA.llinks||{};
 return `<div class="group" style="margin-top:22px"><h2>Llegadas registradas por almacén</h2><span class="mono">las captura el almacén en su link</span></div>
 <div class="share">${['CUERNAVACA','EDOMEX'].map(b=>L[b]?`<span class="mini"><b>Link de registro ${b==='EDOMEX'?'Edo. Méx.':'Cuernavaca'}:</b></span><a class="wa btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Registro de llegadas '+(b==='EDOMEX'?'Edo. Méx.':'Cuernavaca')+'\n'+L[b])}">WhatsApp</a><button class="btn cp" data-url="${esc(L[b])}">Copiar link</button><a class="btn" target="_blank" rel="noopener" href="${esc(L[b])}">Abrir</a>`:'').join('')}</div>
 <div class="llad"><p class="mini">Cargando llegadas…</p></div>`}
function llConteo(x){const c=x.conteo,f=x.nfotos||{};let h='';
 if(c&&x.modo==='cajas'){const fal=c.grupos.reduce((s,g)=>s+g.nf,0);h+=`<div><b>${fmt(c.n)}</b> cajas contadas de ${esc(x.cajas||x.bultos)}${+x.cajas&&c.n<+x.cajas?` · <b style="color:var(--accent)">faltan ${fmt(+x.cajas-c.n)}</b>`:''}</div>`+c.grupos.map(g=>`<div class="mini">Pedido ${esc(g.p)} · alm ${esc(g.a)}: ${g.n} de ${g.t}${g.nf?` · faltan ${g.faltan.join(', ')}${g.nf>g.faltan.length?'…':''}`:''}</div>`).join('');if(f.lista)h+=`<div class="mini">Lista de empaque: ${f.lista} hoja(s)</div>`}
 if(x.modo==='tarimas')h+=`<div class="mini">Tarimas: ${f.tarima_paq||0} etiq. paquetería · ${f.tarima_prov||0} etiq. proveedor de ${esc(x.tarimas)}</div>`;
 if(f.documentos)h+=`<div class="mini">Hojas DOCUMENTOS: ${f.documentos}</div>`;
 if(x.carpeta)h+=`<div><a href="${esc(x.carpeta)}" target="_blank" rel="noopener">Carpeta de fotos</a></div>`;
 return h}
async function loadLlegadasAdmin(root){const box=root.querySelector('.llad');if(!box)return;
 if(!SYNC()){box.innerHTML='<p class="mini">Esta copia de la página no está conectada a la hoja de Google; las llegadas registradas se ven en la versión publicada.</p>';return}
 try{const L=(await getLlegadas('')).slice().reverse();
  box.innerHTML=L.length?`<div class="tbl"><table style="min-width:1000px"><thead><tr><th>Llegó</th><th>Bodega</th><th>Proveedor</th><th>Documentos</th><th style="text-align:right">Bultos</th><th>Recibió</th><th>Estado</th><th>Conteo y fotos</th><th>Observaciones</th></tr></thead><tbody>${L.map(x=>`<tr><td style="white-space:nowrap">${esc(fdt(x.hora||x.reg))}</td><td>${x.bod==='EDOMEX'?'Edo. Méx.':'Cuernavaca'}</td><td>${blogo(x.prov)}${esc(x.prov)}</td><td>${esc([x.doc,x.pedido&&'Pedido '+x.pedido,x.cot&&'Cot. '+x.cot,x.fact&&'Fact. '+x.fact].filter(Boolean).join(' · '))}</td><td class="n">${esc(x.bultos)} ${esc(x.tbultos)}</td><td>${esc(x.recibio)}</td><td><span class="status ${x.estado==='En captura'?'c-stay':lstat(x.estado)}">${esc(x.estado)}</span>${x.pend?`<div class="mini" style="color:var(--later);font-weight:600">Falta: ${esc(x.pend)}</div>`:''}${x.autorizo?`<div class="mini">${esc(x.autorizo)} · ${esc(fdt(x.fautoriza))}${x.contados?' · contó '+esc(x.contados):''}</div>`:''}${x.dif?`<div class="mini"><b>Diferencias:</b> ${esc(x.dif)}</div>`:''}</td><td>${llConteo(x)}<div>${x.fotos.map((f,i)=>`<a href="${esc(f)}" target="_blank" rel="noopener">Papel ${i+1}</a>`).join(' ')}${x.firma?` <a href="${esc(x.firma)}" target="_blank" rel="noopener">Firma</a>`:''}</div></td><td class="mini">${esc(x.obs)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mini">Todavía no hay llegadas registradas.</p>'}
 catch(e){box.innerHTML=`<p class="mini">No se pudieron leer las llegadas (${esc(e.message)}). Revisa la conexión y recarga.</p>`}}
/* pantalla del almacén: registrar y autorizar llegadas (diseño Motofix, celular primero) */
function shrinkOld(file,max=1600,q=.72){return new Promise((ok,ko)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',q))};im.onerror=e=>{URL.revokeObjectURL(u);ko(e)};im.src=u})}
/* foto más rápida: se decodifica una sola vez (fuera de la pantalla) y se reusa para la foto grande y la miniatura */
const _bmC=new WeakMap();
function shrink(file,max=1600,q=.72){if(!window.createImageBitmap||!(file instanceof Blob))return shrinkOld(file,max,q);let p=_bmC.get(file);if(!p){p=createImageBitmap(file,{imageOrientation:'from-image'});_bmC.set(file,p);setTimeout(()=>{_bmC.delete(file);p.then(b=>b.close&&b.close()).catch(()=>{})},15000)}return p.then(bm=>{const k=Math.min(1,max/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}).catch(()=>shrinkOld(file,max,q))}
function sigPad(cv){const x=cv.getContext('2d');let on=false,used=false;const fit=()=>{const r=cv.getBoundingClientRect();cv.width=r.width*2;cv.height=r.height*2;x.scale(2,2);x.lineWidth=2.2;x.lineCap='round';x.strokeStyle='#111'};fit();
 const pt=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 cv.addEventListener('pointerdown',e=>{on=true;used=true;cv.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...pt(e))});
 cv.addEventListener('pointermove',e=>{if(!on)return;x.lineTo(...pt(e));x.stroke()});
 const end=()=>on=false;cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 return {clear(){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);fit();used=false},empty:()=>!used,data:()=>cv.toDataURL('image/png')}}
const nowLocal=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
/* reglas por marca: ALESSIA se cuenta caja por caja con foto; SAYTO, MRM y REFACOM llegan por tarima y se fotografían sus dos etiquetas */
const RL_CAJAS=['ALESSIA'],RL_TARIMAS=['SAYTO','MRM','REFACOM'];
const rlModo=(prov,tar)=>RL_CAJAS.includes(prov)?'cajas':RL_TARIMAS.includes(prov)&&tar>0?'tarimas':'normal';
const RL_COL=[['#E0242E','#FDE7E8'],['#1D4FB8','#E4ECFF'],['#15803D','#E3F4E8'],['#B2480A','#FFEDD8'],['#6D28D9','#EFE6FA'],['#0E7490','#DDF4F8'],['#A16207','#FEF3C7'],['#BE185D','#FCE7F3']];
const rlId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const RL_ICO={cam:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 box:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
 pal:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 6h18v4H3zM3 14h18v4H3z"/><path d="M6 10v4M12 10v4M18 10v4"/></svg>',
 bag:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
 ok:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 back:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
 doc:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>'};
/* cola de subida: guarda en el teléfono (IndexedDB) lo que falta subir, para no perder nada si se cae el internet */
const RLQ=(()=>{let db=null,mem=[],busy=false,subs=[];
 const open=()=>new Promise(ok=>{try{const r=indexedDB.open('fx-app-fotos',1);r.onupgradeneeded=()=>r.result.createObjectStore('q',{keyPath:'k'});r.onsuccess=()=>{db=r.result;ok()};r.onerror=()=>ok()}catch(_){ok()}});
 const ready=open();
 const all=async()=>{await ready;if(!db)return mem.slice();return new Promise(ok=>{try{const t=db.transaction('q').objectStore('q').getAll();t.onsuccess=()=>ok(t.result.sort((a,b)=>a.t-b.t));t.onerror=()=>ok([])}catch(_){ok([])}})};
 const put=async it=>{await ready;if(!db){mem=mem.filter(x=>x.k!==it.k);mem.push(it);return}await new Promise(ok=>{try{const t=db.transaction('q','readwrite');t.objectStore('q').put(it);t.oncomplete=ok;t.onerror=ok}catch(_){mem.push(it);ok()}})};
 const del=async k=>{await ready;mem=mem.filter(x=>x.k!==k);if(!db)return;await new Promise(ok=>{try{const t=db.transaction('q','readwrite');t.objectStore('q').delete(k);t.oncomplete=ok;t.onerror=ok}catch(_){ok()}})};
 const emit=(it,st,res)=>subs.forEach(f=>{try{f(it,st,res)}catch(_){}});
 async function run(){if(busy)return;busy=true;try{for(;;){const L=await all();const it=L.find(x=>!x.err);if(!it)break;emit(it,'sending');
   try{const r=await postSync(it.body);await del(it.k);emit(it,'ok',r)}
   catch(e){if(/Failed to fetch|NetworkError|network|Load failed|timeout/i.test(e.message)){emit(it,'wait');await new Promise(r=>setTimeout(r,6000));continue}
    it.err=e.message;await put(it);emit(it,'error',e.message)}}}finally{busy=false}}
 addEventListener('online',()=>run());
 return {add:async(k,body)=>{await put({k,t:Date.now(),body});run()},all,del,retry:async k=>{const L=await all();const it=L.find(x=>x.k===k);if(it){delete it.err;await put(it);run()}},edit:async(k,fn)=>{const L=await all();const it=L.find(x=>x.k===k);if(it){fn(it.body);delete it.err;await put(it);run()}},on:f=>subs.push(f),run}})();
async function getDetalle(id){return FXAPP.detail(id)}
function renderLlegadas(bod,root){
 const SK='fx-app-lu-'+bod,CK='fx-app-cap-'+bod;
 const ls={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}},set(k,v){try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch(_){}}};
 const bn=bod==='EDOMEX'?'Edo. Méx.':'Cuernavaca';let U=ls.get(SK);
 document.body.classList.add('rlbody');
 const logo=p=>{const k=Object.keys(DATA.blogos||{}).find(x=>x===p);return k?`<img src="${DATA.blogos[k]}" alt="${esc(p)}">`:`<b>${esc(p)}</b>`};
 const top=(t,sub,step,steps,back)=>`<header class="rl-top">${back?`<button class="rl-back" data-go="${back}" aria-label="Regresar">${RL_ICO.back}</button>`:'<span class="rl-fx">FX</span>'}<div><h1>${t}</h1><p>${sub}</p></div></header>${steps?`<div class="rl-steps">${Array.from({length:steps},(_,i)=>`<i class="${i<step?'on':''}"></i>`).join('')}</div>`:''}`;
 const shell=(h,foot)=>{root.innerHTML=`<div class="rl">${h}</div>${foot?`<div class="rl-foot">${foot}</div>`:''}`;window.scrollTo(0,0)};
 const toast=t=>{let d=document.querySelector('.rl-toast');if(!d){d=document.createElement('div');d.className='rl-toast';document.body.appendChild(d)}d.textContent=t;d.classList.add('on');clearTimeout(d._t);d._t=setTimeout(()=>d.classList.remove('on'),2600)};
 if(!SYNC()){shell(top('Registro de llegadas','Almacén '+bn)+'<div class="rl-note warn"><b>Esta página no está conectada.</b> Avisa a oficina; por ahora anota la llegada en papel.</div>');return}
 /* ---------- entrar ---------- */
 if(!U){shell(top('Registro de llegadas','Almacén '+bn)+`<form class="rl-card rl-form lin" autocomplete="off"><p class="rl-mini">Solo el personal autorizado de ${bn} puede registrar o autorizar llegadas. Entra con el usuario y la clave que te dio oficina.</p><label>Usuario<input name="u" required autocapitalize="words"></label><label>Clave<input name="c" type="password" autocapitalize="off" autocomplete="off" required></label><button class="rl-btn pri" type="submit">Entrar</button><p class="rl-mini lm" role="status"></p></form>`);
  const f=root.querySelector('.lin');f.onsubmit=async e=>{e.preventDefault();const m=f.querySelector('.lm');m.textContent='Revisando…';
   try{const r=await postSync({tipo:'login',bod,usuario:f.u.value.trim(),clave:f.c.value.trim()});ls.set(SK,{usuario:f.u.value.trim(),clave:f.c.value.trim(),nombre:r.nombre,puede:r.puede});renderLlegadas(bod,root)}catch(err){m.textContent=err.message}};return}
 const canR=U.puede.includes('registrar'),canA=U.puede.includes('autorizar');const cred={usuario:U.usuario,clave:U.clave,bod};
 const fail=err=>{if(/clave|baja|usuarios/i.test(err.message)){ls.set(SK,null);setTimeout(()=>renderLlegadas(bod,root),2500)}return err.message};
 const EX=(DATA.esperadas||[]).filter(r=>r.bod===bod);const PROV=DATA.provs||[];
 let N=null; /* llegada nueva en preparación */
 let C=ls.get(CK); /* captura en curso: {id,prov,modo,cajas,tarimas,bolsas,doc,grupos:[{p,a,t}],g:índice} */
 const saveC=()=>ls.set(CK,C);
 /* capture-sync-v2 */
 let view='home',checking=false;
 const checkCapture=async()=>{
  if(!C||checking)return true;checking=true;const id=C.id;
  try{const d=await getDetalle(id);if(window.FXDevice?.other(d.captura)){C=null;saveC();B=[];F=[];detOk=false;toast('Captura en uso por '+d.captura.nombre+' · '+d.captura.equipo);return false;}if(C&&C.id===id&&d.estado&&d.estado!=='En captura'){
   C=null;saveC();B=[];F=[];detOk=false;
   toast(d.estado==='Cancelada'?'Esta captura fue cancelada en otro equipo.':'Esta captura ya fue cerrada.');return false;
  }return true;}finally{checking=false;}
 };
 if(window._fxCaptureTimer)clearInterval(window._fxCaptureTimer);
 window._fxCaptureTimer=setInterval(async()=>{if(document.visibilityState==='hidden'||!document.body.classList.contains('rlbody')||!navigator.onLine||!root.isConnected||!C)return;try{if(!await checkCapture())home();}catch(_){}},15000);
 let B=[],F=[],detOk=false; /* cajas y fotos de la captura (servidor + pendientes) */
 RLQ.on((it,st,res)=>{const b=it.body;const L=b.tipo==='caja'?B:b.tipo==='foto'?F:null;if(!L)return;const x=L.find(z=>z.k===it.k);if(!x)return;
  if(st==='ok'){x.st='ok';if(b.tipo==='caja'&&res&&res.caja){x.url=res.caja.foto}if(b.tipo==='foto'&&res&&res.foto)x.url=res.foto.url}
  else if(st==='error'){x.st='err';x.err=res;if(/ya se registró/.test(res||''))x.dupsrv=true}else x.st=st;
  if(window._rlRefresh)window._rlRefresh()});
 /* ---------- inicio ---------- */
 const RLF_K='fx-rl-flt-'+bod;function rlUsers(x){return [x.recibio,x.autorizo,x.captura&&x.captura.nombre].filter(Boolean).map(String)}
 function rlFill(fl,L){const g=k=>fl.querySelector(`[data-f="${k}"]`);let s={};try{s=JSON.parse(localStorage.getItem(RLF_K)||'{}')}catch(_){}
  const opts=(el,vals)=>{const cur=el.options[0].outerHTML;el.innerHTML=cur+[...new Set(vals.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).map(v=>`<option>${esc(v)}</option>`).join('')};
  opts(g('prov'),L.map(x=>String(x.prov||'')));opts(g('rec'),L.flatMap(rlUsers));opts(g('est'),L.map(x=>String(x.estado||'')));
  for(const k of ['q','prov','rec','est','per','ord'])if(s[k]!=null){const el=g(k);el.value=s[k];if(el.value!==s[k]&&el.tagName==='SELECT')el.value=el.options[0].value}}
 function rlSave(fl){const s={};fl.querySelectorAll('[data-f]').forEach(el=>s[el.dataset.f]=el.value);try{localStorage.setItem(RLF_K,JSON.stringify(s))}catch(_){}}
 function rlApply(L,fl){const v=k=>fl.querySelector(`[data-f="${k}"]`).value;const q=v('q').trim().toLowerCase(),p=v('prov'),r=v('rec'),st=v('est'),per=v('per'),o=v('ord');
  const d=new Date();d.setHours(0,0,0,0);if(per)d.setDate(d.getDate()-Number(per));const p2=n=>String(n).padStart(2,'0'),lim=per?`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`:'';
  let R=L.filter(x=>(!p||x.prov===p)&&(!r||rlUsers(x).includes(r))&&(!st||x.estado===st)&&(!lim||String(x.hora||x.reg||'')>=lim)&&(!q||[x.prov,x.doc,x.fact,x.cot,x.pedido,x.recibio,x.autorizo,x.obs,x.pend,x.id].join(' ').toLowerCase().includes(q)));
  const h=x=>String(x.hora||x.reg||'');R=R.slice();
  if(o==='old')R.sort((a,b)=>h(a).localeCompare(h(b)));else if(o==='prov')R.sort((a,b)=>String(a.prov).localeCompare(String(b.prov),'es')||h(b).localeCompare(h(a)));else if(o==='bul')R.sort((a,b)=>(Number(b.bultos)||0)-(Number(a.bultos)||0));else if(o==='est')R.sort((a,b)=>String(a.estado).localeCompare(String(b.estado),'es')||h(b).localeCompare(h(a)));else R.sort((a,b)=>h(b).localeCompare(h(a)));
  return R}
 addEventListener('fx-arrivals-ok',()=>{if(view==='home'&&document.body.classList.contains('rlbody')&&(!location.hash||location.hash==='#recepcion'))home().catch(()=>{})});
 async function home(){const _onRl=()=>document.body.classList.contains('rlbody')&&(!location.hash||location.hash==='#recepcion'||typeof MODE==='undefined'||MODE!=='app');if(!_onRl())return;view="home";if(!root.querySelector('.rl-list'))shell(top('Registro de llegadas',`Almacén ${bn} · ${esc(U.nombre)}`)+'<div class="rl-list"><p class="rl-mini">Cargando…</p></div>');await window.FXDevice?.ready;
  view="home";try{await Promise.race([checkCapture(),new Promise(r=>setTimeout(r,1200))]);}catch(_){}
  if(!_onRl())return;
  shell(top('Registro de llegadas',`Almacén ${bn} · ${esc(U.nombre)}`)+
   `${C?`<button class="rl-card rl-resume" data-go="cap"><span class="rl-dot"></span><div><b>Captura en curso · ${esc(C.prov)}</b><span class="rl-mini">${C.modo==='cajas'?'Conteo de cajas':'Fotos de tarimas'} · toca para seguir</span></div>${RL_ICO.back.replace('m15 5-7 7 7 7','m9 5 7 7-7 7')}</button>${canR?`<button class="rl-btn" data-cancel="${esc(C.id)}" aria-label="Cancelar captura en curso">✕ Cancelar captura</button>`:''}`:''}
   ${canR?'<button class="rl-btn pri big" data-go="nueva">Registrar llegada</button>':''}
   <h2 class="rl-h">${canA?'Por autorizar y anteriores':'Llegadas registradas'}</h2><button class="rl-btn" data-go="home">Volver a cargar llegadas</button><div class="rl-flt" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px;margin:8px 0"><input type="search" data-f="q" placeholder="Buscar proveedor, documento, pedido, quién recibió" style="grid-column:1/-1;padding:9px;border:1px solid #ccc;border-radius:8px;font:inherit"><select style="padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;background:#fff;color:#222" data-f="prov"><option value="">Todos los proveedores</option></select><select style="padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;background:#fff;color:#222" data-f="rec"><option value="">Todos los usuarios</option></select><select style="padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;background:#fff;color:#222" data-f="est"><option value="">Todos los estados</option></select><select style="padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;background:#fff;color:#222" data-f="per"><option value="">Cualquier fecha</option><option value="0">Hoy</option><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option></select><select style="padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;background:#fff;color:#222" data-f="ord"><option value="new">Más recientes primero</option><option value="old">Más antiguas primero</option><option value="prov">Proveedor A-Z</option><option value="bul">Más bultos primero</option><option value="est">Por estado</option></select><button class="rl-btn sm" data-fclr="1" type="button">Quitar filtros</button></div><p class="rl-mini rl-fcnt"></p><div class="rl-list"><p class="rl-mini">Cargando…</p></div>
   <button class="rl-link" data-go="salir">Salir (${esc(U.nombre)})</button>`);
  const lst=root.querySelector('.rl-list');
  try{const L=(await getLlegadas(bod,{fast:true})).slice().reverse();
   const card=x=>{const cap=x.estado==='En captura',blocked=window.FXDevice?.other(x.captura);const est=cap?'c-stay':lstat(x.estado);
    return `<article class="rl-card rl-item"><div class="rl-ih"><span class="rl-lg">${logo(x.prov)}</span><span class="status ${est}">${esc(x.estado)}</span></div>
    <b>${esc(x.prov)} · ${esc(x.doc||x.fact||x.cot||'sin documento')}</b>
    <span class="rl-mini">Llegó ${esc(fdt(x.hora))} · ${esc(x.bultos)} ${esc(x.tbultos)} · recibió ${esc(x.recibio)}${x.pedido?' · pedido '+esc(x.pedido):''}</span>
    ${x.pend?`<span class="rl-pend">Falta: ${esc(x.pend)}</span>`:''}${x.autorizo?`<span class="rl-mini">Autorizó ${esc(x.autorizo)} · ${esc(fdt(x.fautoriza))}${x.dif?' · '+esc(x.dif):''}</span>`:''}
    ${cap&&x.captura?`<span class="rl-mini">Capturando: ${esc(x.captura.nombre)} · ${esc(x.captura.equipo)}${blocked?' · Solo consulta desde este equipo':''}</span>`:''}<div class="rl-acts"><button class="rl-btn sm" data-review="${esc(x.id)}">Ver llegada</button>${cap&&!blocked&&canR&&(!C||C.id!==x.id)?`<button class="rl-btn sm" data-tomar="${esc(x.id)}">Seguir esta captura</button>`:''}${cap&&!blocked&&canR?`<button class="rl-btn sm" data-cancel="${esc(x.id)}">Cancelar captura</button>`:''}${/DOCUMENTOS/.test(x.pend||'')&&canR&&!blocked?`<button class="rl-btn sm" data-docs="${esc(x.id)}" data-prov="${esc(x.prov)}">Subir hojas de DOCUMENTOS</button>`:''}${!cap&&x.estado==='Por autorizar'&&!x.autorizo&&canR?`<button class="rl-btn sm" data-cancel="${esc(x.id)}">Cancelar llegada</button>`:''}${!cap&&!x.autorizo&&canA?`<button class="rl-btn sm pri aut" data-id="${esc(x.id)}" data-b="${esc(x.bultos)}">Autorizar llegada</button>`:''}</div></article>`};const fl=root.querySelector('.rl-flt');rlFill(fl,L);const draw=()=>{const R=rlApply(L,fl);root.querySelector('.rl-fcnt').textContent=`Mostrando ${R.length} de ${L.length} llegadas`;lst.innerHTML=R.length?R.map(card).join(''):(L.length?'<p class="rl-mini">Ninguna llegada coincide con los filtros.</p>':'<p class="rl-mini">No hay llegadas registradas.</p>')};fl.oninput=fl.onchange=()=>{rlSave(fl);draw()};fl.querySelector('[data-fclr]').onclick=ev=>{ev.stopPropagation();fl.querySelectorAll('[data-f]').forEach(el=>el.value=el.tagName==='SELECT'?el.options[0].value:'');rlSave(fl);draw()};draw();
   window._rlList=L;const notice=window.FXAPP?.arrivalStatus?.().error;if(notice)lst.insertAdjacentHTML('afterbegin',`<p class="rl-err">${esc(notice)}. Mostrando la copia guardada en este equipo.</p>`);}
  catch(e){lst.innerHTML=`<p class="rl-mini">No se pudieron leer las llegadas (${esc(e.message)}).</p>`}}
 root.onclick=async e=>{const review=e.target.closest('[data-review]');if(review)return verLlegada(review.dataset.review);const g=e.target.closest('[data-go]');
  if(g){const v=g.dataset.go;if(v==='salir'){FXAPP.logout().then(()=>{ls.set(SK,null);location.hash='#recepcion';route()}).catch(e=>alert(e.message));return}if(v==='home')return home();if(v==='nueva'){N={hora:nowLocal(),fotos:[],cajas:0,tarimas:0,bolsas:0};return paso1()}if(v==='p1')return paso1();if(v==='p2')return paso2();if(v==='cap')return captura();if(v==='raf')return rafaga();if(v==='res')return resumen();return}
  const t=e.target.closest('[data-tomar]');if(t){const x=(window._rlList||[]).find(z=>z.id===t.dataset.tomar);if(!x)return;if(C&&!confirm('Ya hay otra captura abierta en este teléfono. ¿Cambiar a esta?'))return;
   try{await window.FXDevice?.claim(x.id,cred);}catch(e){toast(e.message);return;}C={id:x.id,prov:x.prov,modo:x.modo||rlModo(x.prov,+x.tarimas||0),cajas:+x.cajas||+x.bultos||0,tarimas:+x.tarimas||0,bolsas:+x.bolsas||0,doc:x.doc||x.fact||'',grupos:[],g:-1};saveC();B=[];F=[];detOk=false;return captura()}
  const d=e.target.closest('[data-docs]');if(d)return docsRefacom(d.dataset.docs,d.dataset.prov);
  const k=e.target.closest('[data-cancel]');if(k)return cancelarLlegada(k.dataset.cancel);
  const a=e.target.closest('.aut');if(a)return autorizar(a)};
 /* ---------- paso 1: proveedor ---------- */
 function paso1(){shell(top('Registrar llegada',`Almacén ${bn} · paso 1 de 3`,1,3,'home')+
   `<div class="rl-card rl-bod">${RL_ICO.box}<div><b>Bodega ${bn}</b><span class="rl-mini">fija por tu usuario</span></div></div>
   <h2 class="rl-h">¿De qué proveedor?</h2><div class="rl-logos">${PROV.map(p=>`<button class="rl-logo${N.prov===p?' on':''}" data-p="${esc(p)}">${logo(p)}${(DATA.blogos||{})[p]?`<span>${esc(p)}</span>`:''}</button>`).join('')}<button class="rl-logo${N.prov==='Otro'?' on':''}" data-p="Otro"><b>Otro</b><span>no está en la lista</span></button></div>`);
  root.querySelectorAll('.rl-logo').forEach(b=>b.onclick=()=>{N.prov=b.dataset.p;if(N.provPrev!==N.prov){N.doc=null;N.pedido=N.cot=N.fact=''}N.provPrev=N.prov;paso2()})}
 /* ---------- paso 2: papeles, fotos y bultos ---------- */
 const rlAsk=(t,html,ok='Aceptar')=>new Promise(res=>{const d=dialog(`<div class="rl rl-dlg"><h2>${esc(t)}</h2>${html}<div class="rl-acts"><button class="rl-btn pri" data-y>${esc(ok)}</button><button class="rl-btn" data-n>Cancelar</button></div></div>`);d.querySelector('[data-y]').onclick=()=>{closeDialog();res(true)};d.querySelector('[data-n]').onclick=()=>{closeDialog();res(false)}});
 const rlPeds=()=>[...new Set(EX.map(r=>String(r.pedido||'').match(/\d+/)).filter(Boolean).map(m=>m[0]).concat(['57','56','55','54']))].sort((a,b)=>b-a).slice(0,6);
 const rlExp=()=>{const s=new Set();return EX.filter(r=>r.prov===(C&&C.prov)&&r.cot).map(r=>({p:String(r.cot).replace(/\D/g,''),ped:r.pedido,dest:r.dest})).filter(x=>x.p&&!s.has(x.p)&&s.add(x.p))};
 const rlDest=r=>{const d=r&&r.dest;if(!d)return '';return d.t==='G'?'<span class="rl-dst g">Va a bodega de GRANDES</span>':d.t==='PM'?'<span class="rl-dst m">Va a bodega de PEQUEÑOS Y MEDIANOS</span>':`<span class="rl-dst x">Trae de las dos: grandes ${fmt(d.g||0)} pz · pequeños y medianos ${fmt(d.pm||0)} pz (separar)</span>`};
 function paso2(){const L=EX.filter(r=>r.prov===N.prov);
  shell(top(`${esc(N.prov)} · ${bn}`,'paso 2 de 3 · papeles, fotos y bultos',2,3,'p1')+
   `<h2 class="rl-h">¿Qué documento llegó?</h2><div class="rl-docs">${L.map((r,i)=>`<button class="rl-chip${N.doc===i?' on':''}" data-d="${i}">${r.pedido?`<span class="rl-ped">Pedido ${esc(r.pedido)}</span> `:''}${esc(r.doc)}${r.pz?` <small>${fmt(r.pz)} pz</small>`:''}${rlDest(r)}</button>`).join('')}<button class="rl-chip${N.doc==='otro'?' on':''}" data-d="otro">Otro / no está en la lista</button></div>
   <div class="rl-card rl-form"><div class="rl-fl">Pedido FXMoto<div class="rl-pq">${rlPeds().map(p=>`<button type="button" class="rl-chip sm${String(N.pedido||'')===p?' on':''}" data-ped="${esc(p)}">${esc(p)}</button>`).join('')}</div><input name="pedido" inputmode="numeric" placeholder="o escríbelo" value="${esc(N.pedido||'')}"></div><label class="rl-fl">Cotización<input name="cot" placeholder="si lo trae" value="${esc(N.cot||'')}"></label><label class="rl-fl">Factura o remisión<input name="fact" placeholder="si lo trae" value="${esc(N.fact||'')}"></label><label class="rl-fl">Hora real de llegada<input name="hora" type="datetime-local" value="${esc(N.hora)}"></label></div>
   <h2 class="rl-h">Fotos de los papeles</h2><p class="rl-mini">Factura, remisión o guía.${N.prov==='ALESSIA'?' La lista de empaque se fotografía al cerrar el conteo.':''}</p>
   <div class="rl-tiles">${N.fotos.map((d,i)=>`<figure class="rl-tile ph"><img src="${d}" alt="Papel ${i+1}"><button data-rm="${i}" aria-label="Quitar">×</button></figure>`).join('')}<label class="rl-tile add">${RL_ICO.cam}<span>Tomar foto</span><input type="file" accept="image/*" capture="environment" multiple hidden></label></div>
   <h2 class="rl-h">¿Cuántos bultos llegaron?</h2>
   ${[['cajas','Cajas',RL_ICO.box],['tarimas','Tarimas',RL_ICO.pal],['bolsas','Bolsas',RL_ICO.bag]].map(([k,t,ic])=>`<div class="rl-card rl-step">${ic}<b>${t}</b><button data-m="${k}" aria-label="Menos">−</button><input data-n="${k}" inputmode="numeric" value="${N[k]||0}" aria-label="${t}"><button class="pl" data-p2="${k}" aria-label="Más">+</button></div>`).join('')}
   <label class="rl-card rl-form rl-fl">Observaciones (cajas abiertas, golpeadas, mojadas)<textarea name="obs" rows="2">${esc(N.obs||'')}</textarea></label>
   <p class="rl-mini rl-modo"></p><p class="rl-err" role="alert"></p>`,
   `<button class="rl-btn pri big nx">Siguiente</button>`);
  const R=root,f=n=>R.querySelector(`[name=${n}]`);
  const modoTxt=()=>{const m=rlModo(N.prov,N.tarimas);R.querySelector('.rl-modo').innerHTML=m==='cajas'?'<b>Siguiente:</b> contar caja por caja con foto de cada etiqueta.':m==='tarimas'?`<b>Siguiente:</b> foto de las dos etiquetas de cada tarima (paquetería y ${esc(N.prov)}).${N.prov==='REFACOM'?' Después, las hojas de la caja DOCUMENTOS.':''}`:'<b>Siguiente:</b> revisar y firmar.'};
  const sync=()=>{['pedido','cot','fact','hora','obs'].forEach(k=>N[k]=f(k).value)};
  R.querySelectorAll('[data-ped]').forEach(b=>b.onclick=()=>{sync();N.pedido=b.dataset.ped;paso2()});
  R.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{sync();const v=b.dataset.d;N.doc=v==='otro'?'otro':+v;const r=L[N.doc];if(r){if(r.pedido)N.pedido=r.pedido;if(r.cot)N.cot=r.cot;if(r.fact)N.fact=r.fact}paso2()});
  R.querySelectorAll('[data-m],[data-p2]').forEach(b=>b.onclick=()=>{const k=b.dataset.m||b.dataset.p2;N[k]=Math.max(0,(+N[k]||0)+(b.dataset.m?-1:1));R.querySelector(`[data-n=${k}]`).value=N[k];modoTxt()});
  R.querySelectorAll('[data-n]').forEach(i=>i.oninput=()=>{N[i.dataset.n]=Math.max(0,parseInt(i.value,10)||0);modoTxt()});
  R.querySelector('.rl-tiles input').onchange=async ev=>{sync();for(const fl of ev.target.files)if(N.fotos.length<12)try{N.fotos.push(await shrink(fl))}catch(_){toast('Una foto no se pudo leer')}paso2()};
  R.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{sync();N.fotos.splice(+b.dataset.rm,1);paso2()});
  modoTxt();
  R.querySelector('.nx').onclick=async()=>{sync();const er=R.querySelector('.rl-err');
   if(N.doc==null){er.textContent='Elige qué documento llegó (o "Otro").';return}
   if(!N.fotos.length){er.textContent='Falta la foto de los papeles.';return}
   const tot=(+N.cajas||0)+(+N.tarimas||0)+(+N.bolsas||0);if(!tot){er.textContent='Anota cuántos bultos llegaron.';return}
   const m=rlModo(N.prov,N.tarimas);if(m==='normal')return paso3();
   const btn=R.querySelector('.nx');btn.disabled=true;btn.textContent='Abriendo captura…';
   try{const r=await postSync(cuerpo(true,m));C={id:r.id,prov:N.prov,modo:m,cajas:+N.cajas,tarimas:+N.tarimas,bolsas:+N.bolsas,doc:docTxt(),grupos:[],g:-1};saveC();B=[];F=[];detOk=true;N=null;captura()}
   catch(err){er.textContent='No se guardó: '+fail(err);btn.disabled=false;btn.textContent='Siguiente'}}}
 const docTxt=()=>{const r=EX.filter(x=>x.prov===N.prov)[N.doc];return r?r.doc:N.doc==='otro'?'Otro':''};
 const cuerpo=(borr,m,firma)=>({tipo:'llegada',...cred,prov:N.prov,doc:docTxt(),pedido:N.pedido,cot:N.cot,fact:N.fact,bultos:String((+N.cajas||0)+(+N.tarimas||0)+(+N.bolsas||0)),tbultos:(()=>{const L=[['cajas',N.cajas],['tarimas',N.tarimas],['bolsas',N.bolsas]].filter(x=>+x[1]>0);return L.length===1?(+L[0][1]===1?L[0][0].replace(/s$/,''):L[0][0]):'('+L.map(x=>x[1]+' '+x[0]).join(' + ')+')'})(),cajas:N.cajas,tarimas:N.tarimas,bolsas:N.bolsas,hora:String(N.hora||'').replace('T',' '),obs:N.obs||'',fotos:N.fotos,firma:firma||'',modo:m,borrador:borr});
 /* ---------- paso 3 (marcas sin conteo): revisar y firmar ---------- */
 function paso3(){shell(top('Revisar y firmar',`${esc(N.prov)} · paso 3 de 3`,3,3,'p2')+resumenN()+`<div class="rl-card rl-form"><label class="rl-fl">Firma de ${esc(U.nombre)}<canvas class="rl-sig" aria-label="Firma"></canvas></label><button class="rl-link sclr" type="button">Borrar firma</button></div><p class="rl-err" role="alert"></p>`,`<button class="rl-btn pri big ok">Registrar llegada</button>`);
  const sig=sigPad(root.querySelector('.rl-sig'));root.querySelector('.sclr').onclick=()=>sig.clear();
  root.querySelector('.ok').onclick=async ev=>{const b=ev.currentTarget,er=root.querySelector('.rl-err');if(sig.empty()){er.textContent='Falta la firma.';return}b.disabled=true;b.textContent='Enviando…';
   try{const r=await postSync(cuerpo(false,'normal',sig.data()));listo({id:r.id,prov:N.prov,doc:docTxt(),bultos:(+N.cajas||0)+(+N.tarimas||0)+(+N.bolsas||0),fotos:N.fotos.length,pend:N.prov==='REFACOM'});N=null}
   catch(err){er.textContent='No se guardó: '+fail(err);b.disabled=false;b.textContent='Registrar llegada'}}}
 const resumenN=()=>`<div class="rl-card rl-sum">${[['Proveedor',esc(N.prov)],['Bodega',bn],['Papeles',esc([docTxt(),N.pedido&&'pedido '+N.pedido].filter(Boolean).join(' · '))],['Bultos',esc([N.cajas&&N.cajas+' cajas',N.tarimas&&N.tarimas+' tarimas',N.bolsas&&N.bolsas+' bolsas'].filter(Boolean).join(' · '))],['Fotos',N.fotos.length],['Llegó',esc(fdt(String(N.hora).replace(' ','T')))]].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
 function listo(o){if(C&&o.id===C.id){C=null;saveC()}shell(top('Llegada guardada',`Almacén ${bn}`,3,3)+`<div class="rl-done"><span>${RL_ICO.ok}</span><h2>${esc(o.prov)} · ${esc(o.doc||'')}</h2><p class="status c-later">Guardada en el dispositivo. Consulta el estado de sincronización antes de pedir autorización.</p></div>
   ${o.pend?`<div class="rl-note warn"><b>Falta un paso de REFACOM:</b> busca en las tarimas la caja que dice <b>DOCUMENTOS</b> y toma foto de cada hoja. Sin eso la llegada queda pendiente.<button class="rl-btn sm pri" data-docs="${esc(o.id)}" data-prov="REFACOM">Subir hojas ahora</button></div>`:''}
   ${o.txt||''}<div class="rl-note">Deja los bultos en la zona de llegadas. Oficina liga la factura y avisa a qué envío va cada caja.</div>`,`<button class="rl-btn big" data-go="home">Listo</button>`)}
 /* ---------- captura: carga lo que ya está en el servidor y lo que falta subir ---------- */
 async function cargar(){const q=(await RLQ.all()).filter(x=>x.body.id===C.id);
  if(!detOk){try{const d=await getDetalle(C.id);B=d.cajas.map(c=>({k:c.cid,cid:c.cid,p:String(c.pedido),a:String(c.alm),t:c.total,c:c.caja,mini:c.mini,url:c.foto,st:'ok'}));F=d.fotos.map(f=>({k:f.fid,fid:f.fid,clase:f.clase,n:f.n,url:f.url,st:'ok'}));detOk=true}catch(e){toast('Sin conexión: se muestran solo las cajas de este teléfono')}}
  q.forEach(it=>{const b=it.body;if(b.tipo==='caja'&&!B.some(x=>x.k===it.k))B.push({k:it.k,p:b.pedido,a:b.alm,t:+b.total,c:+b.caja,mini:b.mini,st:it.err?'err':'wait',err:it.err,dupsrv:/ya se registró/.test(it.err||'')});if(b.tipo==='foto'&&!F.some(x=>x.k===it.k))F.push({k:it.k,clase:b.clase,n:+b.n,mini:b.mini,st:it.err?'err':'wait',err:it.err})});
  if(C.modo==='cajas'&&!C.grupos.length){const seen={};B.forEach(x=>{const key=x.p+'|'+x.a;if(!seen[key]){seen[key]=1;C.grupos.push({p:x.p,a:x.a,t:x.t})}});if(C.grupos.length)C.g=C.grupos.length-1;saveC()}}
 async function captura(){if(C)try{await window.FXDevice?.claim(C.id,cred);}catch(e){toast(e.message);return home();}try{if(!await checkCapture())return home();}catch(_){}if(!C)return home();view='capture';detOk=false;shell(top(esc(C.prov),'Cargando captura…',0,0,'home'));cargar().then(()=>C.modo==='cajas'?cajas():tarimas())}
 const gKey=g=>g.p+'|'+g.a;const gCol=i=>RL_COL[i%RL_COL.length];
 const subiendo=()=>{const w=B.filter(x=>x.st!=='ok'&&x.st!=='err').length+F.filter(x=>x.st!=='ok'&&x.st!=='err').length,er=B.filter(x=>x.st==='err').length+F.filter(x=>x.st==='err').length;return (w?`<span class="rl-up">${w} guardando…</span>`:'<span class="rl-up ok">guardado en el dispositivo</span>')+(er?` <span class="rl-up err">${er} con error · revisa el resumen</span>`:'')};
 /* ---------- captura de cajas (ALESSIA) ---------- */
 /* ---------- modo ráfaga: fotos seguidas y lectura automática de la etiqueta (sin internet) ---------- */
 const OCRB='https://envios.motofix.com.mx/ocr/';let RQ=[],rBusy=false,rStat='',rStream=null;
 const ocrLib=()=>window.FXOCR?Promise.resolve(window.FXOCR):(window._fxOcrP=window._fxOcrP||new Promise((ok,ko)=>{const s=document.createElement('script');s.src=OCRB+'fx-ocr.js';s.onload=()=>ok(window.FXOCR);s.onerror=()=>{window._fxOcrP=null;ko(new Error('Sin internet para bajar el lector la primera vez'))};document.head.appendChild(s)}));
 const rGrp=(p,a)=>C.grupos.findIndex(g=>g.p===p&&g.a===a);
 function rDecide(it){const r=it.r||{};const cj=r.caja;if(!cj)return 'No se leyó el número de caja';const c=cj[0],t=cj[1];
  let p=r.ped||'';if(!p){const gs=C.grupos.filter(g=>g.t===t);if(gs.length===1)p=gs[0].p;else{const L=RQ.filter(x=>x.ok&&x.t===t);if(L.length)p=L[L.length-1].p}}
  if(!p)return 'No se leyó el pedido';
  let a=r.alm||'';if(!a){const gs=C.grupos.filter(g=>g.p===p&&g.t===t);if(gs.length===1)a=gs[0].a;else if(!C.grupos.some(g=>g.p===p))a='SIN ALMACEN';else return 'No se leyó el almacén'}
  const i=rGrp(p,a);if(i>=0&&C.grupos[i].t!==t)return `Dice ${c}/${t}, pero ese grupo tiene ${C.grupos[i].t} cajas`;
  if(c>t)return 'Número mayor que el total';
  if(B.find(x=>x.p===p&&x.a===a&&x.c===c)||RQ.some(x=>x!==it&&x.ok&&x.p===p&&x.a===a&&x.c===c))return `La caja ${c} ya estaba registrada`;
  Object.assign(it,{p,a,t,c});return ''}
 async function rGuardar(it){let i=rGrp(it.p,it.a);if(i<0){C.grupos.push({p:it.p,a:it.a,t:it.t});i=C.grupos.length-1}C.g=i;saveC();
  const tot=C.cajas||0;if(tot&&B.length>=tot){if(C.cajasChofer==null)C.cajasChofer=tot;C.cajas=B.length+1;saveC()}
  await guardarCaja({p:it.p,a:it.a,t:it.t,c:it.c,foto:it.foto});it.ok=true;it.st='ok'}
 async function rLoop(){if(rBusy)return;rBusy=true;try{const lib=await ocrLib();rStat='Preparando lector…';rDraw();
   await lib.init(OCRB,f=>{rStat='Bajando lector: '+f;rDraw()});rStat='';
   for(let it;(it=RQ.find(x=>x.st==='cola'));){it.st='leyendo';rDraw();try{it.r=await lib.read(it.foto.full,OCRB,{max:1100,maxTries:5})}catch(e){it.r=null}
    const why=rDecide(it);if(why){it.st='rev';it.why=why}else{try{await rGuardar(it)}catch(e){it.st='rev';it.why='No se pudo guardar: '+(e.message||e)}}rDraw()}
  }catch(e){rStat=e.message||String(e)}rBusy=false;rDraw()}
 async function rAdd(fl){try{const full=await shrink(fl,1400,.7),mini=await shrink(fl,240,.55);RQ.push({id:rlId('R'),foto:{full,mini},st:'cola'});rDraw();rLoop()}catch(_){toast('No se pudo leer una foto')}}
 function rStop(){if(rStream){rStream.getTracks().forEach(t=>t.stop());rStream=null}}
 function rDraw(){const el=root.querySelector('.rf-stat');if(!el)return;const n=k=>RQ.filter(x=>x.st===k).length;
  el.innerHTML=`<b>${n('ok')}</b> guardadas · <b>${n('cola')+n('leyendo')}</b> por leer · <b class="${n('rev')?'rf-red':''}">${n('rev')}</b> por revisar${rStat?`<br><span class="rl-mini">${esc(rStat)}</span>`:''}${n('cola')+n('leyendo')?'<br><span class="rl-mini rf-red">No cierres esta pantalla mientras haya fotos por leer.</span>':''}`;
  const L=root.querySelector('.rf-list');if(L)L.innerHTML=(()=>{const R=RQ.slice().reverse(),P=R.filter(x=>x.st!=='ok'),O=R.filter(x=>x.st==='ok');return P.concat(O.slice(0,40))})().map(x=>`<button class="rf-it ${x.st}" data-rid="${x.id}"><img src="${x.foto.mini}" alt=""><span>${x.st==='ok'?`Caja <b>${x.c}/${x.t}</b> · ped. ${esc(x.p)} · alm. ${esc(x.a)}`:x.st==='rev'?`<b>Revisar:</b> ${esc(x.why||'')}`:x.st==='leyendo'?'Leyendo…':'En espera'}</span></button>`).join('');
  L&&L.querySelectorAll('[data-rid]').forEach(b=>b.onclick=()=>{const it=RQ.find(x=>x.id===b.dataset.rid);if(it&&it.st==='rev')rRev(it)})}
 function rRev(it){const r=it.r||{};const cj=r.caja||[];const exp=rlExp();const gs=C.grupos;
  const d=dialog(`<div class="rl rl-dlg"><h2>Revisar caja</h2><p class="rl-mini">${esc(it.why||'')}</p><img src="${it.foto.full}" alt="Etiqueta" style="width:100%;border-radius:10px;max-height:46vh;object-fit:contain;background:#000">
   <form class="rl-form rv" autocomplete="off"><div class="rl-pq">${[...new Set(gs.map(g=>g.p).concat(exp.map(x=>x.p)))].map(p=>`<button type="button" class="rl-chip sm" data-vp="${esc(p)}">${esc(p)}</button>`).join('')}</div>
   <label class="rl-fl">Pedido (PEDIDO(S) de la etiqueta)<input name="p" inputmode="numeric" value="${esc(it.p||r.ped||'')}"></label>
   <div class="rl-pq">${['100','200','300','400','500','600','700','800','SIN ALMACEN'].map(a=>`<button type="button" class="rl-chip sm" data-va="${a}">${a}</button>`).join('')}</div>
   <label class="rl-fl">Almacén<input name="a" value="${esc(it.a||r.alm||'')}"></label>
   <label class="rl-fl">Número de caja<input name="c" inputmode="numeric" value="${esc(cj[0]||'')}"></label><label class="rl-fl">Total de cajas (después de la diagonal)<input name="t" inputmode="numeric" value="${esc(cj[1]||'')}"></label>
   <p class="rl-err" role="alert"></p><div class="rl-acts"><button class="rl-btn pri" type="submit">Guardar caja</button><button class="rl-btn" type="button" data-del>Quitar foto</button><button class="rl-btn" type="button" data-x>Después</button></div></form></div>`);
  const f=d.querySelector('.rv');d.querySelectorAll('[data-vp]').forEach(b=>b.onclick=()=>{f.p.value=b.dataset.vp});d.querySelectorAll('[data-va]').forEach(b=>b.onclick=()=>{f.a.value=b.dataset.va});
  d.querySelector('[data-x]').onclick=closeDialog;d.querySelector('[data-del]').onclick=()=>{if(confirm('¿Quitar esta foto sin guardarla?')){RQ.splice(RQ.indexOf(it),1);closeDialog();rDraw()}};
  f.onsubmit=async ev=>{ev.preventDefault();const er=f.querySelector('.rl-err');const p=f.p.value.trim().toUpperCase(),a=f.a.value.trim().toUpperCase(),c=parseInt(f.c.value,10),t=parseInt(f.t.value,10);
   if(!p||!a||!(c>0)||!(t>0)){er.textContent='Llena pedido, almacén, número y total.';return}if(c>t){er.textContent='El número no puede ser mayor que el total.';return}
   const i=rGrp(p,a);if(i>=0&&C.grupos[i].t!==t&&!confirm(`Ese pedido y almacén tenían ${C.grupos[i].t} cajas. ¿Cambiar a ${t}?`))return;if(i>=0)C.grupos[i].t=t;
   if(B.find(x=>x.p===p&&x.a===a&&x.c===c)&&!confirm(`La caja ${c} de ese grupo ya está registrada. ¿Guardarla de todos modos?`))return;
   Object.assign(it,{p,a,c,t});try{await rGuardar(it);closeDialog();rDraw()}catch(e){er.textContent='No se guardó: '+(e.message||e)}}}
 function rafaga(){rStat='';shell(top(`${esc(C.prov)} · ráfaga`,'Solo toma las fotos; el teléfono lee cada etiqueta',0,0,'cap')+
   `<div class="rl-card rf-cam"><video playsinline muted autoplay hidden></video><div class="rf-btns"><button class="rl-btn pri big rf-shot" hidden>Tomar foto</button>
   <label class="rl-btn pri big">Cámara del teléfono<input type="file" accept="image/*" capture="environment" hidden class="rf-in1"></label>
   <label class="rl-btn big">Elegir fotos de la galería<input type="file" accept="image/*" multiple hidden class="rf-inN"></label></div>
   <p class="rl-mini">Toma la foto solo a la etiqueta blanca de ALESSIA, completa, sin flash ni reflejo. No importa si está de lado. También puedes tomar todas las fotos con la cámara y después elegirlas de la galería.</p></div>
   <div class="rl-card rf-stat"></div><h2 class="rl-h">Fotos</h2><div class="rf-list"></div>`,
   `<button class="rl-btn big" data-go="cap">Volver al conteo</button><button class="rl-btn big" data-go="res">Resumen</button>`);
  const v=root.querySelector('video'),sh=root.querySelector('.rf-shot');
  root.querySelector('.rf-in1').onchange=ev=>{[...ev.target.files].forEach(rAdd);ev.target.value=''};
  root.querySelector('.rf-inN').onchange=ev=>{[...ev.target.files].forEach(rAdd);ev.target.value=''};
  if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1440}},audio:false}).then(s=>{rStream=s;v.srcObject=s;v.hidden=false;sh.hidden=false}).catch(()=>{})}
  sh.onclick=()=>{if(!v.videoWidth)return;const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);c.toBlob(b=>{if(b){rAdd(b);if(navigator.vibrate)try{navigator.vibrate(25)}catch(_){}v.style.opacity=.3;setTimeout(()=>v.style.opacity=1,120)}},'image/jpeg',.85)};
  root.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',rStop,{once:true}));
  rDraw();ocrLib().then(l=>l.ready(OCRB)).then(ok=>{if(!ok){rStat='La primera vez se baja el lector (unos 40 MB). Hazlo con internet; después funciona sin internet.';rDraw()}rLoop()}).catch(e=>{rStat=e.message;rDraw()})}
 function cajas(foto){const G=C.grupos[C.g];const tot=C.cajas||0;const n=B.length;
  const band=G?(()=>{const [fg,bg]=gCol(C.g);const k=B.filter(x=>x.p===G.p&&x.a===G.a).length;return `<button class="rl-band" style="--g:${fg};--gb:${bg}" data-grp><span class="rl-mini">Etiqueta que estás capturando · toca para cambiar</span><span class="rl-bandrow"><span><small>Pedido</small><b>${esc(G.p)}</b></span><span><small>Almacén</small><b>${esc(G.a)}</b></span><span><small>Llevas</small><b>${k} de ${G.t}</b></span></span></button>`})():'';
  shell(top(`${esc(C.prov)} · conteo de cajas`,`${esc(C.doc||'')} · ${esc(U.nombre)}`,0,0,'home')+
   `<div class="rl-prog"><div><b>${n}</b> de ${tot||'?'} cajas${C.cajasChofer!=null?` <span class="rl-over">el chofer declaró ${C.cajasChofer}</span>`:''}</div>${subiendo()}<span class="rl-bar"><i style="width:${tot?Math.min(100,n/tot*100):0}%"></i></span></div>
   ${C.prov==='ALESSIA'?'<button class="rl-btn pri big rf-go" data-go="raf" style="width:100%;margin:8px 0">Ráfaga: solo fotos, lectura automática</button>':''}${G?band+gbar()+`<div class="rl-card rl-capt">
     <label class="rl-shot${foto?' has':''}">${foto?`<img src="${foto.mini}" alt="Foto de la etiqueta">`:`${RL_ICO.cam}<b>1. Foto de la etiqueta</b><span class="rl-mini">obligatoria</span>`}<input type="file" accept="image/*" capture="environment" hidden></label>
     <label class="rl-num"><span>2. Número de caja</span><span class="rl-numrow"><input class="cnum" inputmode="numeric" pattern="[0-9]*" placeholder="—" aria-label="Número de caja"><em>de ${G.t}</em></span></label>
     <p class="rl-err" role="alert"></p></div>`:`<div class="rl-card rl-note">Escribe los datos de la etiqueta de la primera caja.${C.prov==='ALESSIA'?' O usa la ráfaga y el teléfono los lee solo.':''}<br><button class="rl-btn" data-grp style="margin-top:8px">Escribir datos de la etiqueta</button></div>`}
   <h2 class="rl-h">Últimas cajas</h2><div class="rl-last">${B.slice(-6).reverse().map(x=>boxRow(x)).join('')||'<p class="rl-mini">Todavía no hay cajas.</p>'}</div>`,
   G?`<button class="rl-btn big" data-go="res">Resumen</button><button class="rl-btn pri big gu">Guardar caja</button>`:`<button class="rl-btn big" data-go="res">Resumen</button>`);
  window._rlRefresh=()=>{const p=root.querySelector('.rl-prog');if(p){p.querySelector('.rl-up')&&(p.querySelectorAll('.rl-up').forEach(z=>z.remove()),p.querySelector('div').insertAdjacentHTML('afterend',subiendo()))}const l=root.querySelector('.rl-last');if(l)l.innerHTML=B.slice(-6).reverse().map(x=>boxRow(x)).join('')};
  if(!G){const gb=root.querySelector('[data-grp]');if(gb)gb.onclick=()=>grupo(true);if(C.prov!=='ALESSIA')grupo(true);return}
  root.querySelector('[data-grp]').onclick=()=>grupo(false);
  root.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{C.g=+b.dataset.sw;saveC();cajas(foto)});
  root.querySelector('[data-new=alm]').onclick=()=>grupo(false,'alm',foto);root.querySelector('[data-new=ped]').onclick=()=>grupo(false,'ped',foto);
  const inp=root.querySelector('.cnum'),er=root.querySelector('.rl-err');
  root.querySelector('.rl-shot input').onchange=async ev=>{const fl=ev.target.files[0];if(!fl)return;try{const full=await shrink(fl,1400,.7),mini=await shrink(fl,240,.55);cajas({full,mini})}catch(_){toast('No se pudo leer la foto')}};
  if(foto)setTimeout(()=>inp.focus(),60);
  inp.onkeydown=e=>{if(e.key==='Enter')root.querySelector('.gu').click()};
  root.querySelector('.gu').onclick=async()=>{const c=parseInt(inp.value,10);er.textContent='';
   if(!foto){er.textContent='Primero toma la foto de la etiqueta.';return}
   if(!(c>0)){er.textContent='Escribe el número de caja.';inp.focus();return}
   if(c>G.t){er.innerHTML=`La caja ${c} no existe en este grupo (solo tiene ${G.t}). <b>Revisa la etiqueta:</b> seguramente es de otro pedido o de otro almacén.`;return}
   const dup=B.find(x=>x.p===G.p&&x.a===G.a&&x.c===c);
   if(dup){repetida(dup,{p:G.p,a:G.a,t:G.t,c,foto});return}
   const pasa=tot&&n>=tot;if(pasa){if(C.cajasChofer==null)C.cajasChofer=tot;C.cajas=n+1;saveC()}
   await guardarCaja({p:G.p,a:G.a,t:G.t,c,foto});if(!C)return;if(pasa)toast(`Caja ${c} guardada · el chofer declaró ${C.cajasChofer}; van ${n+1}`);cajas()}}
 const gbar=()=>`<div class="rl-gbar">${C.grupos.length>1?`<div class="rl-gchips">${C.grupos.map((g,i)=>{const [fg]=gCol(i);return `<button class="rl-gchip${i===C.g?' on':''}" data-sw="${i}" style="--g:${fg}"><i></i>${esc(g.p)} · ${esc(g.a)} <small>${B.filter(x=>x.p===g.p&&x.a===g.a).length}/${g.t}</small></button>`}).join('')}</div>`:''}
   <div class="rl-gnew"><button class="rl-btn" data-new="alm">+ Otro almacén</button><button class="rl-btn" data-new="ped">+ Otro pedido</button></div></div>`;
 async function guardarCaja(o){checkCapture().then(ok=>{if(ok===false)home()}).catch(()=>{});const k=rlId('C');const x={k,p:o.p,a:o.a,t:o.t,c:o.c,mini:o.foto.mini,st:'wait'};B.push(x);
  await RLQ.add(k,{tipo:'caja',...cred,id:C.id,cliente:k,pedido:o.p,alm:o.a,total:o.t,caja:o.c,foto:o.foto.full,mini:o.foto.mini,forzar:!!o.forzar});
  if(navigator.vibrate)try{navigator.vibrate(30)}catch(_){}toast(`Caja ${o.c} de ${o.t} guardada`)}
 const boxRow=x=>{const gi=C.grupos.findIndex(g=>g.p===x.p&&g.a===x.a);const [fg]=gCol(Math.max(0,gi));
  return `<div class="rl-box"><span class="rl-thumb">${x.mini?`<img src="${x.mini}" alt="">`:RL_ICO.box}</span><div><b>Caja ${x.c} <small>de ${x.t}</small></b><span class="rl-mini"><i class="rl-gdot" style="background:${fg}"></i>Pedido ${esc(x.p)} · Alm ${esc(x.a)}</span>${x.st==='err'?`<span class="rl-errs">${esc(x.err||'error')}</span>`:''}</div><span class="rl-st ${x.st}">${x.st==='ok'?'guardada':x.st==='err'?'error':'guardando'}</span></div>`};
 /* elegir o crear el grupo (pedido + almacén + total que trae la etiqueta) */
 function grupo(first,modo,foto){const G0=C.grupos[C.g];const d=dialog(`<div class="rl rl-dlg"><h2>${first?'Datos de la etiqueta':modo==='alm'?`Otro almacén del pedido ${esc(G0?G0.p:'')}`:modo==='ped'?'Otro pedido':'¿De qué grupo es la caja?'}</h2>
   ${modo?`<p class="rl-mini">${modo==='alm'?'Escribe el almacén (abajo en la etiqueta, por ejemplo ALMACEN-300) y el total de cajas de ese almacén (el número después de la diagonal).':'Escribe el número de pedido que trae la etiqueta, su almacén y el total de cajas (el número después de la diagonal).'}</p>`:C.grupos.length?`<div class="rl-glist">${C.grupos.map((g,i)=>{const [fg,bg]=gCol(i);return `<button class="rl-gopt${i===C.g?' on':''}" data-i="${i}" style="--g:${fg};--gb:${bg}"><b>Pedido ${esc(g.p)}</b><span>Almacén ${esc(g.a)} · ${g.t} cajas · llevas ${B.filter(x=>x.p===g.p&&x.a===g.a).length}</span></button>`}).join('')}</div><h3 class="rl-h">Otro pedido o almacén</h3>`:'<p class="rl-mini">Cópialos de la etiqueta de ALESSIA: el pedido, el almacén (abajo, por ejemplo ALMACEN-200) y el total de cajas (el número después de la diagonal, por ejemplo 54/<b>100</b>).</p>'}
   <form class="rl-form ng" autocomplete="off">${modo!=='alm'&&rlExp().length?`<div class="rl-fl">Toca el pedido de la etiqueta<div class="rl-pq">${rlExp().map(x=>`<button type="button" class="rl-chip sm" data-gp="${esc(x.p)}"><b>${esc(x.p)}</b>${x.ped?` · ped. ${esc(x.ped)}`:''}${x.dest?` · ${x.dest.t==='G'?'grandes':x.dest.t==='PM'?'peq. y med.':'mixto'}`:''}</button>`).join('')}</div></div>`:''}<label class="rl-fl">Pedido (PEDIDO(S) de la etiqueta)<input name="p" inputmode="numeric" required value="${esc(modo==='alm'&&G0?G0.p:modo==='ped'||C.grupos.length?'':(C.doc||'').replace(/\D/g,'').slice(0,8))}"></label>
   <label class="rl-fl">Almacén<select name="a" required><option value="">Elige…</option>${['100','200','300','400','500','600','700','800'].map(a=>`<option>${a}</option>`).join('')}<option value="otro">Otro</option></select></label><input name="ao" placeholder="Escribe el almacén" hidden><div class="rl-pq">${['100','200','300','400','500','600','700','800'].map(a=>`<button type="button" class="rl-chip sm" data-ga="${a}">${a}</button>`).join('')}</div>
   <label class="rl-fl">Total de cajas de ese almacén (número después de la diagonal)<input name="t" inputmode="numeric" required></label>
   <p class="rl-err" role="alert"></p><div class="rl-acts"><button class="rl-btn pri" type="submit">Usar estos datos</button>${first&&!C.grupos.length?'':'<button class="rl-btn" type="button" data-x>Cancelar</button>'}</div></form></div>`);
  d.querySelectorAll('.rl-gopt').forEach(b=>b.onclick=()=>{C.g=+b.dataset.i;saveC();closeDialog();cajas()});
  const f=d.querySelector('.ng');f.a.onchange=()=>{f.ao.hidden=f.a.value!=='otro'};d.querySelectorAll('[data-gp]').forEach(b=>b.onclick=()=>{f.p.value=b.dataset.gp;d.querySelectorAll('[data-gp]').forEach(x=>x.classList.toggle('on',x===b));(f.a.value?f.t:f.a).focus()});d.querySelectorAll('[data-ga]').forEach(b=>b.onclick=()=>{f.a.value=b.dataset.ga;f.ao.hidden=true;d.querySelectorAll('[data-ga]').forEach(x=>x.classList.toggle('on',x===b));f.t.focus()});const x=d.querySelector('[data-x]');if(x)x.onclick=closeDialog;
  setTimeout(()=>{try{(modo==='alm'?f.a:f.p).focus()}catch(_){}},80);
  f.onsubmit=ev=>{ev.preventDefault();const p=f.p.value.trim().toUpperCase(),a=(f.a.value==='otro'?f.ao.value:f.a.value).trim().toUpperCase(),t=parseInt(f.t.value,10),er=f.querySelector('.rl-err');
   if(!p||!a||!(t>0)){er.textContent='Llena pedido, almacén y total.';return}
   const i=C.grupos.findIndex(g=>g.p===p&&g.a===a);
   if(i>=0){if(C.grupos[i].t!==t&&!confirm(`Ese pedido y almacén ya tenían ${C.grupos[i].t} cajas. ¿Cambiar el total a ${t}?`))return;C.grupos[i].t=t;C.g=i}else{C.grupos.push({p,a,t});C.g=C.grupos.length-1}
   saveC();closeDialog();cajas(foto);toast(i>=0?`Capturando pedido ${p} · almacén ${a}`:`Nuevo grupo: pedido ${p} · almacén ${a}`)}}
 /* caja repetida: se ven las dos fotos para decidir */
 function repetida(dup,o){const d=dialog(`<div class="rl rl-dlg"><h2>La caja ${o.c} ya se registró</h2><p class="rl-mini">Pedido ${esc(o.p)} · almacén ${esc(o.a)}. Compara las dos etiquetas: si la nueva es de otro pedido o almacén, cámbialo.</p>
   <div class="rl-pair"><figure><img src="${dup.mini||''}" alt="Foto anterior"><figcaption>Antes</figcaption></figure><figure><img src="${o.foto.mini}" alt="Foto nueva"><figcaption>Ahora</figcaption></figure></div>
   <div class="rl-col"><button class="rl-btn pri" data-r="grp">Es de otro pedido o almacén</button><button class="rl-btn" data-r="num">Me equivoqué de número</button><button class="rl-btn" data-r="same">Es la misma caja: no guardar</button><button class="rl-link" data-r="both">Son dos cajas distintas con el mismo número: guardar las dos</button></div></div>`);
  d.querySelectorAll('[data-r]').forEach(b=>b.onclick=async()=>{const r=b.dataset.r;closeDialog();
   if(r==='same'){toast('No se guardó la repetida');cajas();return}
   if(r==='num'){cajas(o.foto);return}
   if(r==='both'){await guardarCaja({...o,forzar:true});cajas();return}
   C._pend=o;grupoParaPendiente()})}
 function grupoParaPendiente(){const o=C._pend;grupo(false);const d=document.getElementById('dlg');
  const fin=async()=>{const G=C.grupos[C.g];delete C._pend;if(!G)return;if(o.c>G.t){toast(`La caja ${o.c} tampoco cabe en ese grupo`);cajas(o.foto);return}if(B.some(x=>x.p===G.p&&x.a===G.a&&x.c===o.c)){toast('También está repetida en ese grupo');cajas(o.foto);return}await guardarCaja({p:G.p,a:G.a,t:G.t,c:o.c,foto:o.foto});cajas()};
  d.querySelectorAll('.rl-gopt').forEach(b=>b.onclick=()=>{C.g=+b.dataset.i;saveC();closeDialog();fin()});
  const f=d.querySelector('.ng');const sub=f.onsubmit;f.onsubmit=ev=>{sub(ev);if(!document.getElementById('dlg')||document.getElementById('dlg').hidden)fin()}}
 /* ---------- resumen: faltantes por grupo, repetidas, lista de empaque y cierre ---------- */
 function resumen(){if(!C)return home();if(C.modo!=='cajas')return tarimas();
  const tot=C.cajas||0,n=B.length;
  const grs=C.grupos.map((g,i)=>{const L=B.filter(x=>x.p===g.p&&x.a===g.a);const have=new Set(L.map(x=>x.c));const miss=[];for(let c=1;c<=g.t;c++)if(!have.has(c))miss.push(c);const dups=L.length-have.size;return {g,i,L,miss,dups}});
  const lst=F.filter(x=>x.clase==='lista');const errs=B.filter(x=>x.st==='err');
  const peds=[...new Set(C.grupos.map(g=>g.p))];const faltT=grs.reduce((s,x)=>s+x.miss.length,0),dupT=grs.reduce((s,x)=>s+x.dups,0);
  shell(top('Resumen del conteo',`${esc(C.prov)} · ${esc(C.doc||'')}`,0,0,'cap')+
   `<div class="rl-card rl-sum"><div><span>Cajas que dijo el chofer</span><b>${C.cajasChofer!=null?`${C.cajasChofer} <small class="rl-mini">corregido a ${tot}</small>`:tot}</b></div><div><span>Cajas capturadas</span><b>${n}</b></div><div><span>Diferencia</span><b class="${n<tot?'neg':n>tot?'pos':''}">${n===tot?'cuadra':n<tot?`faltan ${tot-n}`:`sobran ${n-tot}`}</b></div><div><span>Pedidos que llegaron</span><b>${peds.length}</b></div><div><span>Almacenes</span><b>${grs.length}</b></div><div><span>Números sin capturar según etiquetas</span><b class="${faltT?'neg':''}">${faltT}</b></div><div><span>Cajas repetidas</span><b class="${dupT?'pos':''}">${dupT}</b></div></div>
   ${RQ.some(x=>x.st==='rev')?`<div class="rl-note warn"><b>${RQ.filter(x=>x.st==='rev').length} foto(s) de la ráfaga por revisar.</b> Esas cajas todavía no cuentan aquí; corrígelas para que no salgan como faltantes.<div class="rl-acts"><button class="rl-btn sm pri" data-go="raf">Revisar fotos</button></div></div>`:''}${errs.length?`<div class="rl-note warn"><b>${errs.length} caja(s) no se subieron.</b> ${errs.map(x=>`Caja ${x.c} (${esc(x.err||'')})`).join(' · ')}<div class="rl-acts"><button class="rl-btn sm" data-retry>Reintentar</button>${errs.some(x=>x.dupsrv)?`<button class="rl-btn sm pri" data-fixdup>Son de otro almacén o guía</button>`:''}</div>${errs.some(x=>x.dupsrv)?`<p class="rl-mini">Si la etiqueta trae el mismo pedido pero otro total (por ejemplo 5/98 y 5/9), son dos guías distintas: toca <b>Son de otro almacén o guía</b> y se guardan aparte.</p>`:''}</div>`:''}
   ${peds.map(p=>{const G=grs.filter(x=>x.g.p===p);const cap=G.reduce((s,x)=>s+x.L.length,0),esp=G.reduce((s,x)=>s+x.g.t,0),fal=G.reduce((s,x)=>s+x.miss.length,0);return `<section class="rl-ped"><header><h2>Pedido ${esc(p)}</h2><span>${cap} de ${esp} cajas · ${G.length} ${G.length>1?'almacenes':'almacén'}${fal?` · <b>faltan ${fal}</b>`:''}</span></header>${G.map(({g,i,L,miss,dups})=>{const [fg,bg]=gCol(i);return `<section class="rl-card rl-grp" style="--g:${fg};--gb:${bg}"><header><b>Almacén ${esc(g.a)}</b><span>${L.length} de ${g.t}</span></header>
    <div class="rl-grid">${Array.from({length:g.t},(_,k)=>{const c=k+1;const has=L.filter(x=>x.c===c);return `<button class="${has.length>1?'dup':has.length?'on':''}" data-gi="${i}" data-c="${c}" aria-label="Caja ${c}${has.length?' capturada':' falta'}">${c}</button>`}).join('')}</div>
    ${miss.length?`<p class="rl-miss"><b>Faltan ${miss.length}:</b> ${miss.join(', ')}</p>`:'<p class="rl-okline">Completo</p>'}${dups?`<p class="rl-miss"><b>${dups} repetida(s)</b> · tócalas para revisar</p>`:''}</section>`}).join('')}</section>`}).join('')}
   <p class="rl-mini">Si de un almacén no bajó ninguna caja, aquí no aparece: lo ves en la diferencia contra lo que dijo el chofer.</p>
   <h2 class="rl-h">Lista de empaque</h2><p class="rl-mini">ALESSIA la manda con la mercancía. Toma foto de <b>todas</b> las hojas, completas y legibles.</p>
   <div class="rl-tiles">${lst.map(x=>`<figure class="rl-tile ph">${x.mini?`<img src="${x.mini}" alt="Hoja ${x.n}">`:`<a href="${esc(x.url||'#')}" target="_blank" rel="noopener">Hoja ${x.n}</a>`}<figcaption>${x.n}</figcaption></figure>`).join('')}<label class="rl-tile add">${RL_ICO.doc}<span>Foto de hoja ${lst.length+1}</span><input type="file" accept="image/*" capture="environment" multiple hidden></label></div>
   <label class="rl-check"><input type="checkbox" class="sinl"${C.sinLista?' checked':''}> No vino lista de empaque (se avisa a oficina)</label>
   <label class="rl-card rl-form rl-fl">Observaciones del conteo<textarea class="cobs" rows="2">${esc(C.obs||'')}</textarea></label>
   <div class="rl-card rl-form"><label class="rl-fl">Firma de ${esc(U.nombre)} para cerrar<canvas class="rl-sig" aria-label="Firma"></canvas></label><button class="rl-link sclr" type="button">Borrar firma</button></div><p class="rl-err" role="alert"></p>`,
   `<button class="rl-btn big" data-go="cap">Seguir contando</button><button class="rl-btn pri big cl">Cerrar llegada</button>`);
  window._rlRefresh=null;
  const sig=sigPad(root.querySelector('.rl-sig'));root.querySelector('.sclr').onclick=()=>sig.clear();
  root.querySelector('.sinl').onchange=e=>{C.sinLista=e.target.checked;saveC()};root.querySelector('.cobs').oninput=e=>{C.obs=e.target.value;saveC()};
  const fx=root.querySelector('[data-fixdup]');if(fx)fx.onclick=async()=>{const D=errs.filter(x=>x.dupsrv);const tots=[...new Set(D.map(x=>x.t))].join(', ');let a=prompt(`Almacén o guía para estas ${D.length} caja(s) (total ${tots}). Si la etiqueta no trae almacén, deja GUIA 2.`,'GUIA 2');if(a==null)return;a=a.trim().toUpperCase();if(!a){toast('Escribe un nombre');return}
   if(D.some(x=>B.some(z=>z!==x&&z.p===x.p&&z.a===a&&z.c===x.c))){toast('Ese almacén también tiene esos números; usa otro nombre');return}
   for(const x of D){await RLQ.edit(x.k,b=>{b.alm=a});x.a=a;x.st='wait';x.dupsrv=false;if(!C.grupos.some(g=>g.p===x.p&&g.a===a))C.grupos.push({p:x.p,a,t:x.t})}saveC();toast(`${D.length} caja(s) pasaron a ${a}`);resumen()};
  const rt=root.querySelector('[data-retry]');if(rt)rt.onclick=async()=>{for(const x of errs)await RLQ.retry(x.k);errs.forEach(x=>x.st='wait');resumen()};
  root.querySelector('.rl-tiles input').onchange=async ev=>{let n0=lst.length;for(const fl of ev.target.files){try{const full=await shrink(fl,1800,.75),mini=await shrink(fl,240,.55);const k=rlId('F');n0++;F.push({k,clase:'lista',n:n0,mini,st:'wait'});await RLQ.add(k,{tipo:'foto',...cred,id:C.id,cliente:k,clase:'lista',n:n0,foto:full})}catch(_){toast('Una foto no se pudo leer')}}resumen()};
  root.querySelectorAll('.rl-grid button').forEach(b=>b.onclick=()=>{const g=C.grupos[+b.dataset.gi],c=+b.dataset.c;const L=B.filter(x=>x.p===g.p&&x.a===g.a&&x.c===c);if(!L.length){toast(`La caja ${c} no se ha capturado`);return}verCajas(L)});
  root.querySelector('.cl').onclick=async ev=>{const b=ev.currentTarget,er=root.querySelector('.rl-err');er.textContent='';
   {const rv=RQ.filter(x=>x.st==='rev').length,cl=RQ.filter(x=>x.st==='cola'||x.st==='leyendo').length;if(rv||cl){er.textContent=rv?`Faltan ${rv} foto(s) por revisar en la ráfaga. Toca "Revisar fotos" y corrígelas antes de cerrar.`:`Todavía hay ${cl} foto(s) por leer en la ráfaga.`;return}}
   const pend=(await RLQ.all()).filter(x=>x.body.id===C.id);if(pend.length){er.textContent=`Todavía faltan ${pend.length} foto(s) por subir. Espera a que diga "guardado en el dispositivo" (necesitas internet).`;return}
   if(!B.length){er.textContent='No hay cajas capturadas.';return}
   if(!F.some(x=>x.clase==='lista')&&!C.sinLista){er.textContent='Falta la foto de la lista de empaque (o marca que no vino).';return}
   if(sig.empty()){er.textContent='Falta la firma.';return}
   const faltan=grs.reduce((s,x)=>s+x.miss.length,0);const txt=[C.cajasChofer!=null?`El chofer declaró ${C.cajasChofer} cajas; se corrigió a ${tot}`:'',n!==tot?`Declaradas: ${tot} cajas · capturadas: ${n}`:'',dupT?`${dupT} caja(s) repetida(s)`:'',faltan?grs.filter(x=>x.miss.length).map(x=>`Faltan del pedido ${x.g.p} alm ${x.g.a}: ${x.miss.join(', ')}`).join(' · '):''].filter(Boolean).join(' · ');
   const _ex=EX.filter(r=>r.prov===C.prov&&(r.cot||r.fact)),_ps=[...new Set(grs.map(x=>String(x.g.p)))],_m=(r,p)=>(r.cot&&p.includes(String(r.cot)))||(r.fact&&p.includes(String(r.fact))),_nm=r=>(r.fact?'factura '+r.fact:'')+(r.cot?(r.fact?' / ':'')+'pedido '+r.cot:''),_si=_ex.filter(r=>_ps.some(p=>_m(r,p))),_no=_ex.filter(r=>!_ps.some(p=>_m(r,p))),_sd=_ps.filter(p=>!_ex.some(r=>_m(r,p)));const txtDoc=[_si.length?'LLEGARON: '+_si.map(_nm).join(', '):'',_no.length?'NO LLEGARON (siguen en camino): '+_no.map(_nm).join(', '):'',_sd.length?'Etiquetas con pedido que no está en la lista: '+_sd.join(', '):''].filter(Boolean).join(' · ');if(!await rlAsk('¿Cerrar la llegada?',`${_si.length?`<div class="rl-ask ok"><b>Llegaron</b>${_si.map(r=>`<span>${esc(_nm(r))}</span>`).join('')}</div>`:''}${_no.length?`<div class="rl-ask no"><b>No llegaron (siguen en camino)</b>${_no.map(r=>`<span>${esc(_nm(r))}</span>`).join('')}</div>`:''}${_sd.length?`<div class="rl-ask x"><b>Etiquetas con pedido que no está en la lista</b><span>${esc(_sd.join(', '))}</span></div>`:''}${txt?`<p class="rl-mini">${esc(txt)}</p>`:''}<p class="rl-mini">Revisa que en <b>Llegaron</b> solo estén los documentos cuyas cajas sí están aquí.</p>`,'Cerrar llegada'))return;
   b.disabled=true;b.textContent='Cerrando…';
   try{await postSync({tipo:'cerrar',...cred,id:C.id,firma:sig.data(),obs:[C.obs,txtDoc,txt].filter(Boolean).join(' · '),sinLista:!!C.sinLista,cajas:C.cajasChofer!=null?tot:''});const o={id:C.id,prov:C.prov,doc:C.doc,txt:`<div class="rl-card rl-sum"><div><span>Cajas capturadas</span><b>${n} de ${tot}</b></div><div><span>Pedidos · almacenes</span><b>${peds.length} · ${grs.length}</b></div>${grs.map(x=>`<div><span>Pedido ${esc(x.g.p)} · alm ${esc(x.g.a)}</span><b>${x.L.length} de ${x.g.t}${x.miss.length?` · faltan ${x.miss.length}`:''}${x.dups?` · ${x.dups} repetida(s)`:''}</b></div>`).join('')}</div>`};listo(o)}
   catch(err){er.textContent='No se cerró: '+fail(err);b.disabled=false;b.textContent='Cerrar llegada'}}}
 function verCajas(L){const d=dialog(`<div class="rl rl-dlg"><h2>${L.length>1?'Cajas repetidas':'Caja '+L[0].c}</h2>${L.map(x=>`<div class="rl-vc" data-k="${esc(x.k)}"><img src="${x.mini||''}" alt="">${x.url?`<a href="${esc(x.url)}" target="_blank" rel="noopener" class="rl-mini">Ver foto completa</a>`:''}
   <form class="rl-form ed"><div class="rl-row3"><label class="rl-fl">Pedido<input name="p" value="${esc(x.p)}"></label><label class="rl-fl">Almacén<input name="a" value="${esc(x.a)}"></label><label class="rl-fl">Caja<input name="c" inputmode="numeric" value="${x.c}"></label><label class="rl-fl">Total<input name="t" inputmode="numeric" value="${x.t}"></label></div>
   <div class="rl-acts"><button class="rl-btn sm pri" type="submit">Corregir</button><button class="rl-btn sm" type="button" data-del>Borrar caja</button></div><p class="rl-err"></p></form></div>`).join('')}<button class="rl-btn" data-x>Cerrar</button></div>`);
  d.querySelector('[data-x]').onclick=()=>{closeDialog();resumen()};
  d.querySelectorAll('.rl-vc').forEach(v=>{const x=B.find(z=>z.k===v.dataset.k);const f=v.querySelector('form'),er=v.querySelector('.rl-err');
   const ready=()=>{if(x.st!=='ok'){er.textContent='Esta caja todavía se está subiendo; espera un momento.';return false}return true};
   f.onsubmit=async ev=>{ev.preventDefault();if(!ready())return;const p=f.p.value.trim().toUpperCase(),a=f.a.value.trim().toUpperCase(),c=parseInt(f.c.value,10),t=parseInt(f.t.value,10);if(!(c>0&&t>0&&c<=t)){er.textContent='Revisa caja y total.';return}
    try{await postSync({tipo:'caja_editar',...cred,id:C.id,cid:x.cid||x.k,base:{pedido:x.p,alm:x.a,caja:x.c,total:x.t},pedido:p,alm:a,caja:c,total:t});Object.assign(x,{p,a,c,t});if(!C.grupos.some(g=>g.p===p&&g.a===a)){C.grupos.push({p,a,t});saveC()}toast('Caja corregida');closeDialog();resumen()}catch(err){er.textContent=fail(err)}};
   v.querySelector('[data-del]').onclick=async()=>{if(!ready())return;if(!confirm(`¿Borrar la caja ${x.c}?`))return;try{await postSync({tipo:'caja_borrar',...cred,id:C.id,cid:x.cid||x.k,base:{pedido:x.p,alm:x.a,caja:x.c,total:x.t}});B=B.filter(z=>z!==x);toast('Caja borrada');closeDialog();resumen()}catch(err){er.textContent=fail(err)}}})}
 /* ---------- tarimas: etiqueta de paquetería y del proveedor de cada tarima ---------- */
 function tarimas(){const n=C.tarimas||0;const has=(cl,i)=>F.filter(x=>x.clase===cl&&x.n===i);const done=Array.from({length:n},(_,k)=>has('tarima_paq',k+1).length&&has('tarima_prov',k+1).length).filter(Boolean).length;
  const tile=(cl,i,t)=>{const L=has(cl,i);const x=L[L.length-1];return `<label class="rl-tile${x?' ph':' add'}">${x?(x.mini?`<img src="${x.mini}" alt="">`:`<span class="rl-okic">${RL_ICO.ok}</span>`):RL_ICO.cam}<span>${t}</span>${x&&x.st!=='ok'?`<em class="rl-st ${x.st}">${x.st==='err'?'error':'guardando'}</em>`:''}<input type="file" accept="image/*" capture="environment" hidden data-cl="${cl}" data-i="${i}"></label>`};
  const docs=F.filter(x=>x.clase==='documentos');
  shell(top(`${esc(C.prov)} · fotos de tarimas`,`${esc(C.doc||'')} · ${esc(U.nombre)}`,0,0,'home')+
   `<div class="rl-prog"><div><b>${done}</b> de ${n} tarimas con sus dos fotos</div>${subiendo()}<span class="rl-bar"><i style="width:${n?done/n*100:0}%"></i></span></div>
   ${Array.from({length:n},(_,k)=>`<section class="rl-card rl-tar"><header><b>Tarima ${k+1}</b>${has('tarima_paq',k+1).length&&has('tarima_prov',k+1).length?`<span class="rl-okline">${RL_ICO.ok} lista</span>`:''}</header><div class="rl-tiles two">${tile('tarima_paq',k+1,'Etiqueta de la paquetería')}${tile('tarima_prov',k+1,'Etiqueta de '+esc(C.prov))}</div></section>`).join('')}
   ${C.prov==='REFACOM'?`<h2 class="rl-h">Hojas de la caja DOCUMENTOS</h2><p class="rl-mini">Busca en las tarimas la caja que dice <b>DOCUMENTOS</b> y toma foto de cada hoja. Si todavía no la encuentras, puedes cerrar y subirlas después desde el inicio: la llegada queda pendiente hasta que las subas.</p><div class="rl-tiles">${docs.map(x=>`<figure class="rl-tile ph">${x.mini?`<img src="${x.mini}" alt="Hoja ${x.n}">`:''}<figcaption>${x.n}</figcaption></figure>`).join('')}<label class="rl-tile add">${RL_ICO.doc}<span>Foto de hoja ${docs.length+1}</span><input type="file" accept="image/*" capture="environment" multiple hidden data-docs></label></div>`:''}
   <label class="rl-card rl-form rl-fl">Observaciones<textarea class="cobs" rows="2">${esc(C.obs||'')}</textarea></label>
   <div class="rl-card rl-form"><label class="rl-fl">Firma de ${esc(U.nombre)} para cerrar<canvas class="rl-sig" aria-label="Firma"></canvas></label><button class="rl-link sclr" type="button">Borrar firma</button></div><p class="rl-err" role="alert"></p>`,
   `<button class="rl-btn pri big cl">Cerrar llegada</button>`);
  const sig=sigPad(root.querySelector('.rl-sig'));
  window._rlRefresh=()=>{if(!root.querySelector('.rl-tar'))return;if(!sig.empty()){const p=root.querySelector('.rl-prog');p.querySelectorAll('.rl-up').forEach(z=>z.remove());p.querySelector('div').insertAdjacentHTML('afterend',subiendo());return}const y=scrollY;tarimas();scrollTo(0,y)};root.querySelector('.sclr').onclick=()=>sig.clear();root.querySelector('.cobs').oninput=e=>{C.obs=e.target.value;saveC()};
  root.querySelectorAll('input[data-cl]').forEach(i=>i.onchange=async ev=>{const fl=ev.target.files[0];if(!fl)return;try{const full=await shrink(fl,1600,.72),mini=await shrink(fl,240,.55);const k=rlId('F');F.push({k,clase:i.dataset.cl,n:+i.dataset.i,mini,st:'wait'});await RLQ.add(k,{tipo:'foto',...cred,id:C.id,cliente:k,clase:i.dataset.cl,n:+i.dataset.i,foto:full});const y=scrollY;tarimas();scrollTo(0,y)}catch(_){toast('No se pudo leer la foto')}});
  const di=root.querySelector('input[data-docs]');if(di)di.onchange=async ev=>{let n0=docs.length;for(const fl of ev.target.files){try{const full=await shrink(fl,1800,.75),mini=await shrink(fl,240,.55);const k=rlId('F');n0++;F.push({k,clase:'documentos',n:n0,mini,st:'wait'});await RLQ.add(k,{tipo:'foto',...cred,id:C.id,cliente:k,clase:'documentos',n:n0,foto:full})}catch(_){toast('Una foto no se pudo leer')}}const y=scrollY;tarimas();scrollTo(0,y)};
  root.querySelector('.cl').onclick=async ev=>{const b=ev.currentTarget,er=root.querySelector('.rl-err');er.textContent='';
   for(let i=1;i<=n;i++){if(!has('tarima_paq',i).length){er.textContent=`Falta la etiqueta de paquetería de la tarima ${i}.`;return}if(!has('tarima_prov',i).length){er.textContent=`Falta la etiqueta de ${C.prov} de la tarima ${i}.`;return}}
   const pend=(await RLQ.all()).filter(x=>x.body.id===C.id);if(pend.length){er.textContent=`Todavía faltan ${pend.length} foto(s) por subir. Espera a que diga "guardado en el dispositivo".`;return}
   if(sig.empty()){er.textContent='Falta la firma.';return}
   b.disabled=true;b.textContent='Cerrando…';
   try{await postSync({tipo:'cerrar',...cred,id:C.id,firma:sig.data(),obs:C.obs||''});listo({id:C.id,prov:C.prov,doc:C.doc,pend:C.prov==='REFACOM'&&!docs.length})}
   catch(err){er.textContent='No se cerró: '+fail(err);b.disabled=false;b.textContent='Cerrar llegada'}}}
 /* ---------- REFACOM: subir después las hojas de la caja DOCUMENTOS ---------- */
 function docsRefacom(id,prov){closeDialog();let H=[];const draw=()=>{shell(top('Hojas de la caja DOCUMENTOS',`${esc(prov)} · ${esc(U.nombre)}`,0,0,'home')+
   `<div class="rl-note">Busca en las tarimas la caja que dice <b>DOCUMENTOS</b>. Adentro viene un bonche de hojas: toma una foto de <b>cada hoja</b>, completa y legible.</div>
   <div class="rl-tiles">${H.map((x,i)=>`<figure class="rl-tile ph"><img src="${x.mini}" alt="Hoja ${i+1}"><figcaption>${i+1}</figcaption>${x.st!=='ok'?`<em class="rl-st ${x.st}">${x.st==='err'?'error':'guardando'}</em>`:''}</figure>`).join('')}<label class="rl-tile add">${RL_ICO.doc}<span>Foto de hoja ${H.length+1}</span><input type="file" accept="image/*" capture="environment" multiple hidden></label></div><p class="rl-err" role="alert"></p>`,
   `<button class="rl-btn pri big fin">Listo</button>`);
  root.querySelector('input').onchange=async ev=>{for(const fl of ev.target.files){try{const full=await shrink(fl,1800,.75),mini=await shrink(fl,240,.55);const k=rlId('F');const x={k,mini,st:'wait'};H.push(x);await RLQ.add(k,{tipo:'foto',...cred,id,cliente:k,clase:'documentos',n:H.length,foto:full})}catch(_){toast('Una foto no se pudo leer')}}draw()};
  root.querySelector('.fin').onclick=async()=>{const er=root.querySelector('.rl-err');if(!H.length){er.textContent='Toma al menos la foto de una hoja.';return}const pend=(await RLQ.all()).filter(x=>x.body.id===id);if(pend.length){er.textContent=`Faltan ${pend.length} foto(s) por subir; espera un momento.`;return}toast('Hojas guardadas en el dispositivo');home()}};
  window._rlRefresh=null;RLQ.on((it,st)=>{const x=H.find(z=>z.k===it.k);if(x){x.st=st==='ok'?'ok':st==='error'?'err':'wait';if(root.querySelector('.fin'))draw()}});draw()}
 /* ---------- autorizar (encargado) ---------- */
 function cancelarLlegada(id){
  const d=dialog('<div class="rl rl-dlg"><h2>Cancelar llegada</h2><p>La llegada dejará de aparecer entre las activas. Se conservarán sus cajas, fotos y el motivo en el historial. Esta acción requiere internet.</p><form class="rl-form cancel-form"><label>Motivo de cancelación<textarea name="motivo" required minlength="5" maxlength="500" rows="3" placeholder="Por ejemplo: llegada de prueba o registro duplicado"></textarea></label><p class="rl-err" role="status"></p><div class="rl-acts"><button class="rl-btn pri" type="submit">Confirmar cancelación</button><button class="rl-btn" type="button" data-back>Volver sin cancelar</button></div></form></div>');
  d.querySelector('[data-back]').onclick=closeDialog;const form=d.querySelector('form');form.onsubmit=async e=>{e.preventDefault();const motivo=form.elements.motivo.value.trim(),err=form.querySelector('.rl-err'),btn=form.querySelector('[type=submit]');if(motivo.length<5){err.textContent='Escribe un motivo de al menos 5 caracteres.';return}btn.disabled=true;
   try{if(!navigator.onLine)throw Error('Conéctate a internet para confirmar la cancelación.');if((await RLQ.all()).some(x=>x.body.id===id))throw Error('Primero sincroniza las fotos pendientes de esta llegada.');const x=(window._rlList||[]).find(z=>z.id===id);err.textContent='Cancelando…';if(x?.estado==='En captura'||C?.id===id){try{await Promise.race([window.FXDevice?.claim(id,cred),new Promise(r=>setTimeout(r,8000))])}catch(_){}}await postSync({tipo:'cancelar',...cred,id,motivo});if(C?.id===id){C=null;saveC();B=[];F=[];detOk=false}closeDialog();toast('Llegada cancelada. El motivo quedó registrado.');home()}catch(e){err.textContent='No se canceló: '+fail(e);btn.disabled=false}
  };
 }
 async function verLlegada(id){
  const x=(window._rlList||[]).find(r=>r.id===id)||{};
  const d=dialog('<div class="rl rl-dlg"><h2>Ver llegada</h2><button class="rl-btn" data-review-close>Cerrar</button><div class="review-content" aria-live="polite">Cargando cajas, fotos y documentos…</div></div>');
  d.querySelector('[data-review-close]').onclick=closeDialog;
  const body=d.querySelector('.review-content');
  const safe=u=>{try{const v=new URL(u);return v.protocol==='https:'?v.href:''}catch(_){return ''}};
  const photo=(u,label,mini='')=>{const href=safe(u),thumb=/^data:image\/(jpeg|png|webp);base64,/i.test(mini||'')?mini:safe(mini);return '<div class="rl-card">'+(thumb?'<img loading="lazy" style="max-width:100%;max-height:240px;object-fit:contain" src="'+esc(thumb)+'" alt="'+esc(label)+'">':'')+'<p>'+esc(label)+'</p>'+(href?'<a class="rl-btn sm" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">Abrir foto / documento</a>':'<span class="rl-mini">Foto no disponible para abrir.</span>')+'</div>'};
  try{const detail=await getDetalle(id);if(!body.isConnected)return;
   const boxes=detail.cajas||[],photos=detail.fotos||[],names={lista:'Lista de empaque',documentos:'Documentos',tarima_paq:'Etiqueta de paquetería',tarima_prov:'Etiqueta del proveedor'};
   body.innerHTML='<p><b>'+esc(x.prov||'')+' · '+esc(x.doc||x.pedido||'')+'</b></p><p>Estado: '+esc(detail.estado||x.estado||'')+'</p><p class="rl-mini">Solo consulta. Revisar esta llegada no la autoriza ni modifica. Se muestra la información disponible en este equipo; puede faltar trabajo pendiente de sincronizar de otros teléfonos. Las fotos completas requieren internet.</p><p>Declarados: '+esc(x.bultos??'')+' '+esc(x.tbultos||'bultos')+' · Cajas capturadas: '+boxes.length+'</p>'+(x.obs?'<p>Observaciones: '+esc(x.obs)+'</p>':'')+(x.pend?'<p class="rl-pend">Falta: '+esc(x.pend)+'</p>':'')+'<h3>Cajas ('+boxes.length+')</h3>'+(boxes.map(c=>photo(c.foto,'Caja '+c.caja+' de '+c.total+' · Pedido '+c.pedido+' · Almacén '+c.alm,c.mini)).join('')||'<p>No hay cajas capturadas disponibles.</p>')+'<h3>Fotos y documentos</h3>'+((x.fotos||[]).map((u,i)=>photo(u,'Documento de llegada '+(i+1))).join('')+photos.map(f=>photo(f.url,(names[f.clase]||f.clase||'Foto')+' '+(f.n||''))).join('')||'<p>No hay fotos ni documentos disponibles.</p>');
  }catch(e){if(body.isConnected){body.textContent='No se pudo consultar la llegada: '+e.message;const retry=document.createElement('button');retry.className='rl-btn';retry.textContent='Reintentar';retry.onclick=()=>verLlegada(id);body.appendChild(retry)}}
 }
 function autorizar(b){const d=dialog(`<div class="rl rl-dlg"><h2>Autorizar llegada</h2><p class="rl-mini">Cuenta los bultos y revisa que coincidan con lo registrado (${esc(b.dataset.b)}). Autoriza: <b>${esc(U.nombre)}</b>.</p><form class="rl-form aform"><label class="rl-fl">Bultos contados<input name="c" type="number" min="0" inputmode="numeric" required value="${esc(b.dataset.b)}"></label><label class="rl-fl">Diferencias (vacío si todo está bien)<textarea name="d" rows="2"></textarea></label><label class="rl-fl">Firma<canvas class="rl-sig"></canvas></label><div class="rl-acts"><button class="rl-btn pri" type="submit">Autorizar</button><button class="rl-btn" type="button" data-x>Cancelar</button></div><p class="rl-err am"></p></form></div>`);
  const s2=sigPad(d.querySelector('.rl-sig'));const f=d.querySelector('form');d.querySelector('[data-x]').onclick=closeDialog;
  f.onsubmit=async ev=>{ev.preventDefault();if(s2.empty()){d.querySelector('.am').textContent='Falta la firma.';return}const dif=f.d.value.trim()||(+f.c.value!==+b.dataset.b?`Se contaron ${f.c.value} bultos; se registraron ${b.dataset.b}`:'');
   d.querySelector('.am').textContent='Enviando…';try{await postSync({tipo:'autorizar',...cred,id:b.dataset.id,dif,contados:f.c.value,firma:s2.data()});closeDialog();home()}catch(err){d.querySelector('.am').textContent='No se guardó: '+fail(err)}}}
 RLQ.run();
 home();
}
/* ---------- compartir (solo oficina) ---------- */
function shareBar(kind,key,title){const url=isoUrl(kind+':'+key);
 return `<div class="share"><button class="btn xls" data-xk="${kind}" data-xkey="${esc(key)}">Exportar a Excel</button>${url?`<span class="mini"><b>Link para almacén</b> (solo ${kind==='e'?'este envío':'esta factura'}):</span><a class="wa btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(title+'\n'+url)}">WhatsApp</a><button class="btn cp" data-url="${esc(url)}">Copiar link</button><a class="btn" target="_blank" rel="noopener" href="${esc(url)}">Abrir</a>`:''}</div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('.cp');if(!b)return;const t=b.textContent;try{await navigator.clipboard.writeText(b.dataset.url);b.textContent='Link copiado'}catch(_){b.textContent='No se pudo copiar'}setTimeout(()=>b.textContent=t,2000)});
/* ---------- navegación ---------- */
