# Reglas automáticas de precio (Angel 18 y 19-dic): 1 peso abajo del Full más barato (≥0%), si no alcanza 0% (recomendado),
# sin Full más barato y 0-3 ventas/30 d -> 6% de utilidad. Hermanas +1. Usa impulsar.json, competencia5.json y ver5_ids.json.
# Correr desde gestion-data/impulsar. Escribe /tmp/plan7.json y /tmp/M7.json ({id: [antes, precio]}) para el editor masivo.
import json,math
R={r['mlm']:r for r in json.load(open('impulsar.json'))['rows']}
C=json.load(open('competencia5.json'));I=json.load(open('ver5_ids.json'))
IMP,GF=0.0905,0.054
ceil2=lambda x: math.ceil(round(x*100,6))/100
NO={'MLM'+x for x in '3029094703 3029107537 3029107547 3373425064 749179777 2204277469 5331240196 1840113523 2844424325 2062027693'.split()}
A=[];H=[];rec=[];sk={'promo':0,'cruza':0,'yaabajo':0,'sinpc':0,'nobusc':0}
for m,r in R.items():
    if m in NO or not r.get('costo') or not r.get('precio'): continue
    if r.get('pc') is None or r.get('envio') is None: sk['sinpc']+=1; continue
    if m not in C: sk['nobusc']+=1; continue
    den=1-r['pc']-IMP-GF; p=r['precio']; cst=r['costo']; env=r['envio']
    ids=set((I.get(m) or {}).get('si',[]))
    cs=[c for c in C[m]['todos'] if c['id'] in ids]
    minc=min([c['p'] for c in cs],default=None)
    p0=ceil2((cst+env)/den)
    if minc:
        obj=round(minc-1,2)
        if p0<=obj: new,regla=obj,'baja_comp2'
        else: new,regla=p0,'baja_0_2'; rec.append(m)
    elif (r.get('v30') or 0)<=3:
        new,regla=ceil2((cst*1.06+env)/den),'sin_venta_6'
    else: continue
    if new<35: new=35
    if new>=p-0.009: sk['yaabajo']+=1; continue
    if r.get('promo'): sk['promo']+=1; continue
    if (p>=299)!=(new>=299): sk['cruza']+=1; continue
    u=(new*den-env-cst)/cst
    A.append(dict(mlm=m,antes=p,precio=new,regla=regla,comp=minc,util=round(u,4),titulo=r['titulo'],cml=r['cml'],v30=r.get('v30')))
    lim=minc if minc else 1e9
    for h in r.get('hermanas',[]):
        if h['mlm'] in R or not h.get('precio') or not (h.get('full') or 0): continue
        if h['precio']<new and new+1<lim:
            H.append(dict(mlm=h['mlm'],antes=h['precio'],precio=round(new+1,2),regla='hermana2',fila=m,titulo=h['titulo']))
Hd={}
for h in H:
    if h['mlm'] not in Hd or h['precio']>Hd[h['mlm']]['precio']: Hd[h['mlm']]=h
H=list(Hd.values())
from collections import Counter
print(Counter(a['regla'] for a in A),'hermanas',len(H),sk)
print('baja promedio %', round(sum((a['antes']-a['precio'])/a['antes'] for a in A)/len(A)*100,1))
json.dump({'A':A,'H':H},open('/tmp/plan7.json','w'),ensure_ascii=False)
M={x['mlm'][3:]:[x['antes'],x['precio']] for x in A+H}
json.dump(M,open('/tmp/M7.json','w'));print('cambios',len(M))
for a in sorted(A,key=lambda a:a['precio']/a['antes'])[:8]: print(a['mlm'],a['regla'],a['antes'],'->',a['precio'],a['comp'],a['titulo'][:40])
