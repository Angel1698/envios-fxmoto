"""Baja fx-imp-comp7 (búsqueda de competencia por precio, método 18-dic) a competencia5.json para revisar por foto."""
import json, os, sys, urllib.request
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import gm_rgp
with urllib.request.urlopen(gm_rgp._url() + '?since=0&keys=fx-imp-comp7,fx-imp-comp8,fx-imp-comp9', timeout=120) as r: j = json.load(r)
D = {}
for _, k, i, v, _d in j['ch']:
    if v and k in ('fx-imp-comp7', 'fx-imp-comp8', 'fx-imp-comp9'): D.update(json.loads(v))
C = {}
for m, x in D.items():
    cs = [dict(c, img=('D_' + c['img'] + '-O.jpg') if c.get('img') and not c['img'].startswith('D_') else c.get('img'), t=(c.get('t') or '').replace('\\u002F', '/')) for c in x['c']]
    C[m] = {'fecha': x['fecha'], 'busquedas': x['busquedas'], 'precio': x['precio'], 'own': [o for o in x.get('own', []) if isinstance(o, dict)], 'full': cs[:8], 'full2': cs[8:16], 'todos': cs}
json.dump(C, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'competencia5.json'), 'w'), ensure_ascii=False)
con = sum(1 for x in C.values() if x['todos'])
print(f'{len(C)} buscados · {con} con algún Full más barato · {len(C) - con} sin ninguno más barato')
