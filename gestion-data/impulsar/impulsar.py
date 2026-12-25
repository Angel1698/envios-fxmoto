"""Productos para impulsar ventas y con cargos por stock antiguo (página impulsar-*.html).

Uso (desde gestion-data/impulsar):
  python3 impulsar.py lista  <stock_general_full*.xlsx> <*Cargos_por_stock_antiguo*.xlsx>
      Lee los dos reportes de ML, revisa que las listas de precios sean del mes y escribe
      base.json y leer.json (publicaciones cuyo precio hay que leer en Mercado Libre).
  Claude lee en el Chrome de la cuenta FXMoto (física):
    - precios: listado de vendedores con búsqueda de 25 MLM a la vez (la página muestra 25) -> hoja fx-imp-precios-ml
    - competencia: listado.mercadolibre.com.mx/<título>_Envio_Full_OrderId_PRICE y _OrderId_PRICE, luego tipo + modelo -> hoja fx-imp-comp
  python3 impulsar.py traer      baja precios_ml.json y competencia.json de la hoja compartida
  python3 impulsar.py armar
      Calcula costo, utilidad actual y precios al 10/6/5/3/1/0 % y escribe impulsar.json (lo que lee la página).
  python3 impulsar.py publicar   regenera impulsar-7a3e5c.html desde pagina.tpl.html
  Decisiones de oficina: hoja compartida fx-imp-precios {mlm: {precio, antes, util, por, fecha, estado: decidido|aplicado}}.
  Aplicar en ML: solo con orden de Angel, en Chrome, a ritmo de persona; las publicaciones en campaña propia se cambian en la campaña.

Reglas (chats del proyecto y RGP):
  utilidad = (recibes - impuestos 9.05% del precio - gastos fijos 5.4% del precio - costo) / costo
      recibes = precio - comisión - envío (lo da ML en el listado de publicaciones)
  precio para utilidad m = REDONDEAR.MAS((costo*(1+m) + envío) / (1 - comisión% - 9.05% - 5.4%))
  costo = suma de piezas: precio de lista vigente x factor de descuentos (LP.xlsm DESCUENTOS) x factor de la publicación
  Stock antiguo (urgente, cobro el día 5): al entrar 6%; a mitad del plazo si la venta no alcanza 3%; últimos 10 días 1%.
  Impulsar ventas por días para vender (unidades / venta diaria 30 d): <30 sin cambio; 30-60 10%; 60-90 6%; >90 o sin venta 3%.
  Nunca abajo del costo sin Dirección.
"""
import json, os, sys, math, re, datetime, glob, warnings
warnings.filterwarnings('ignore')
HERE = os.path.dirname(os.path.abspath(__file__)); GD = os.path.dirname(HERE); PD = os.path.join(GD, 'pedido')
sys.path.insert(0, GD)
L = lambda p: json.load(open(p, encoding='utf-8'))
def W(p, o): json.dump(o, open(os.path.join(HERE, p), 'w'), ensure_ascii=False, separators=(',', ':'))
def n(x):
    if isinstance(x, (int, float)): return float(x)
    try: return float(str(x).replace('$', '').replace(',', '').strip())
    except Exception: return 0.0
HOY = datetime.date.today()
PAR = L(os.path.join(HERE, 'parametros.json'))

def N(s):
    s = str(s or '').strip().upper()
    if s.startswith('W-'): s = s[2:]
    if s.endswith('-EST'): s = s[:-4]
    if s.endswith('.0') and s[:-2].isdigit(): s = s[:-2]
    return s

# ---------------- listas de precios ----------------
def listas():
    ix = L(os.path.join(PD, 'lp', 'index.json')); LP = {}; meta = []; REN = {}
    for x in ix['listas']:
        d = L(os.path.join(PD, x['file'])); m = d['marca']
        LP[m] = {N(r[0]): n(r[2]) for r in d['rows'] if n(r[2]) > 0}
        if m == 'MRM': REN = d.get('equivalencias', {})
        f = d['fecha']; mes = f[:7] == HOY.isoformat()[:7]
        meta.append({'marca': m, 'fecha': f, 'archivo': d.get('archivo', ''), 'del_mes': mes})
    return LP, meta, REN

def factor_marca(m):
    d = PAR['marcas'].get(m)
    if d is None: return None
    a, b, c, iva, ex = d
    return (1 - a) * (1 - b) * (1 - c) * (1 + iva) * (1 + ex)

# ---------------- piezas (Características de la página + cambios aprobados) ----------------
def piezas():
    PZ = L(os.path.join(PD, 'piezas.json'))['rows']
    try:
        import gm_rgp, urllib.request
        with urllib.request.urlopen(gm_rgp._url() + '?since=0&keys=fx-gm-piezas', timeout=60) as r: j = json.load(r)
        ch = {}
        for _, k, i, v, _d in j.get('ch', []):
            if k != 'fx-gm-piezas': continue
            if v in (None, ''): ch.pop(i, None)
            else: ch[i] = json.loads(v)
        for c in sorted(ch.values(), key=lambda c: str(c.get('fecha'))):
            if c.get('estado') != 'aprobado': continue
            try: nuevo = json.loads(c['despues'])
            except Exception: continue
            cml = c.get('cml')
            pz = [[N(p[0]), p[1], float(p[2] or 1), 'manual', p[1]] for p in nuevo]
            if cml in PZ: PZ[cml][4] = pz
            else: PZ[cml] = [c.get('titulo', ''), c.get('bodega', ''), 'C' if len(pz) > 1 else 'I', 0, pz, 'PAGINA', '', '']
    except Exception as e:
        print('AVISO: no se pudo leer la hoja compartida de piezas:', e)
    return PZ

_LPH = None
def LPH():
    """Último costo conocido por código (LP.xlsm de Angel, columna COSTO FINAL): {codigo: [marca, costo, fecha]}."""
    global _LPH
    if _LPH is None:
        p = os.path.join(HERE, 'lp_historico.json')
        _LPH = L(p)['c'] if os.path.exists(p) else {}
    return _LPH

def costo(cml, PZ, LP, REN):
    """Costo de una unidad de la publicación. Devuelve (costo|None, detalle, faltantes)."""
    v = PZ.get(cml)
    if not v or not v[4]: return None, [], ['sin piezas en Características']
    tot = 0.0; det = []; falt = []
    for p in v[4]:
        c, m, f = N(p[0]), p[1], float(p[2] or 1)
        if c in ('', 'DESCONTINUADO', 'DESCONTINUADA', 'NONE', '-'): falt.append('pieza descontinuada'); continue
        cc = REN.get(c, c) if m == 'MRM' else c
        pr = LP.get(m, {}).get(cc)
        if pr is None:   # buscar en otra lista por si cambió de marca
            for mm, d in LP.items():
                if cc in d: m, pr = mm, d[cc]; break
        fm = factor_marca(m)
        if pr is None or fm is None:
            # 24-dic (Angel): si la lista vigente ya no trae el código, usar el último costo conocido del LP.xlsm
            h = LPH().get(cc) or LPH().get(c)
            if h:
                u = h[1] * f
                tot += u; det.append([c, h[0] or m, f, None, round(u, 2), 'LP ' + h[2]]); continue
            falt.append(f'{c} ({m}) sin precio en lista'); continue
        u = pr * fm * f
        tot += u; det.append([c, m, f, round(pr, 2), round(u, 2)])
    if falt: return None, det, falt
    return round(tot, 2), det, []

# ---------------- reportes de ML ----------------
def leer_sg(fn):
    if fn.endswith('.json'):   # respaldo: reportes.json de la página de gestión (hoja Para impulsar ventas ya cargada)
        R = L(fn); a = R['archivos']['stock_general']
        return {k: {'sku': '', 'pubs': [], 'titulo': '', 'aptas': v[0], 'v30': v[1], 'sprom': v[2] if len(v) > 2 else 0, 'agotar': '', 'u_antig': 0, 'u_imp': v[0]}
                for k, v in R['IMP'].items()}, f'{a[0]} (cargado {a[1]})'
    import openpyxl
    wb = openpyxl.load_workbook(fn, read_only=True, data_only=True)
    ws = wb['Para impulsar ventas']; out = {}; act = ''
    for i, r in enumerate(ws.iter_rows(values_only=True)):
        if i == 4: act = str(r[1] or '').strip()
        if i < 7 or not r[1]: continue
        v30 = 0.0 if str(r[9]).strip().lower().startswith('sin') else n(r[9])
        out[r[1]] = {'sku': str(r[3] or ''), 'pubs': [x.strip() for x in str(r[4] or '').split('|') if x.strip()],
                     'titulo': str(r[6] or ''), 'aptas': n(r[8]), 'v30': v30, 'sprom': n(r[11]),
                     'agotar': str(r[12] or ''), 'u_antig': n(r[13]), 'u_imp': n(r[14])}
    return out, act

def leer_car(fn):
    import openpyxl
    ws = openpyxl.load_workbook(fn, read_only=True, data_only=True).worksheets[0]; out = {}; cobro = None; tope = ''
    for i, r in enumerate(ws.iter_rows(values_only=True)):
        if i == 0:
            tope = str(r[0] or ''); m = re.search(r'(\d{2})/(\d{2})/(\d{4})', tope)
            if m: cobro = datetime.date(int(m[3]), int(m[2]), int(m[1]))
            continue
        if i < 2 or not r[0]: continue
        c = out.setdefault(r[0], {'sku': str(r[2] or ''), 'pubs': [], 'titulo': str(r[4] or ''), 'tam': str(r[6] or ''),
                                  'antig': [], 'u_car': 0.0, 'cargo_u': 0.0, 'cargo': 0.0, 'aptas': 0.0})
        for p in str(r[3] or '').split('|'):
            p = p.strip()
            if p and p not in c['pubs']: c['pubs'].append(p)
        if r[7] and r[7] not in c['antig']: c['antig'].append(str(r[7]))
        c['u_car'] += n(r[13]); c['cargo'] += n(r[15]); c['cargo_u'] = max(c['cargo_u'], n(r[14])); c['aptas'] += n(r[9])
    return out, cobro, tope

def cmd_plan(fn):
    W('planificacion.json', leer_plan(fn)); print('planificación', os.path.basename(fn))

def cmd_lista(fsg, fcar):
    SG, act = leer_sg(fsg); CAR, cobro, tope = leer_car(fcar)
    PZ = piezas(); A = L(os.path.join(GD, 'activos.json')); ci = A['cols']
    ACT = {}
    for r in A['rows']: ACT.setdefault(r[ci.index('codml')], []).append({'mlm': r[ci.index('mlm')], 'img': r[ci.index('img')], 'titulo': r[ci.index('titulo')], 'bodega': r[ci.index('bodega')], 'tam': r[ci.index('tam')], 'u6m': r[ci.index('u6m')]})
    base = {}
    for cml in set(SG) | set(CAR):
        s = SG.get(cml, {}); c = CAR.get(cml, {})
        pubs = ['MLM' + p if not p.startswith('MLM') else p for p in (s.get('pubs') or c.get('pubs') or [])]
        a = ACT.get(cml, [])
        for x in a:
            if x['mlm'] not in pubs: pubs.append(x['mlm'])
        if not pubs and cml in PZ and PZ[cml][6]: pubs = [PZ[cml][6]]
        base[cml] = {'cats': (['csa'] if c else []) + (['piv'] if s else []), 'pubs': pubs,
                     'titulo': s.get('titulo') or c.get('titulo') or (a[0]['titulo'] if a else ''),
                     'sku': s.get('sku') or c.get('sku', ''), 'img': (a[0]['img'] if a else (PZ.get(cml, [''] * 8)[7] or '')),
                     'bodega': (a[0]['bodega'] if a else (PZ.get(cml, ['', ''])[1] or '')), 'tam': c.get('tam') or (a[0]['tam'] if a else ''),
                     'u6m': a[0]['u6m'] if a else 0,
                     'aptas': s.get('aptas', c.get('aptas', 0)), 'v30': s.get('v30', 0), 'sprom': s.get('sprom', 0), 'agotar': s.get('agotar', ''),
                     'u_imp': s.get('u_imp', 0), 'u_antig': s.get('u_antig', 0),
                     'u_car': c.get('u_car', 0), 'cargo_u': c.get('cargo_u', 0), 'cargo': c.get('cargo', 0), 'antig': c.get('antig', [])}
    LP, meta, REN = listas()
    info = {'generado': datetime.datetime.now().isoformat(timespec='minutes'), 'stock_general': [os.path.basename(fsg), act],
            'cargos': [os.path.basename(fcar), tope, cobro.isoformat() if cobro else None], 'listas': meta}
    W('base.json', {'info': info, 'rows': base})
    mlms = sorted({p for v in base.values() for p in v['pubs']})
    W('leer.json', mlms)
    print(f"{len(base)} Códigos ML ({sum('csa' in v['cats'] for v in base.values())} con cargo, {sum('piv' in v['cats'] for v in base.values())} impulsar) · {len(mlms)} publicaciones a leer en ML")
    viejas = [f"{m['marca']} ({m['fecha']})" for m in meta if not m['del_mes']]
    if viejas: print('AVISO listas que no son del mes:', ', '.join(viejas))
    print('Cobro de stock antiguo:', cobro)

# ---------------- cálculo ----------------
def precio_para(m, cst, envio, pc):
    den = 1 - pc - PAR['ml']['impuestos'] - PAR['ml']['gastos_fijos']
    if den <= 0: return None
    return math.ceil((cst * (1 + m) + envio) / den)

def util(p, cst, envio, pc):
    return (p * (1 - pc - PAR['ml']['impuestos'] - PAR['ml']['gastos_fijos']) - envio - cst) / cst

def meta_csa(b, cobro):
    dias = (cobro - HOY).days if cobro else None
    diaria = (b['v30'] or 0) / 30
    alcanza = diaria * (dias or 0) >= (b['u_car'] or 0)
    if dias is None: return 0.06, 'Stock antiguo'
    if dias <= 10: return 0.01, f'Stock antiguo: faltan {dias} días para el cobro'
    if dias <= 20 and not alcanza: return 0.03, f'Stock antiguo: faltan {dias} días y la venta no alcanza'
    return 0.06, f'Stock antiguo: faltan {dias} días para el cobro'

def meta_piv(b):
    u = b['u_imp'] or b['aptas'] or 0; diaria = (b['v30'] or 0) / 30
    if diaria <= 0: return 0.03, 'Impulsar ventas sin venta en 30 días', None
    d = u / diaria
    if d < 30: return None, f'Impulsar ventas: se venden en {round(d)} días, sin cambio', round(d)
    if d < 60: return 0.10, f'Impulsar ventas: {round(d)} días para vender', round(d)
    if d < 90: return 0.06, f'Impulsar ventas: {round(d)} días para vender', round(d)
    return 0.03, f'Impulsar ventas: {round(d)} días para vender', round(d)

def leer_plan(fn):
    """Reporte de Planificación: por Código ML -> [unidades vendidas 30 d, aptas en Full]."""
    import openpyxl
    ws = openpyxl.load_workbook(fn, read_only=True, data_only=True).worksheets[0]; H = None; out = {}
    for r in ws.iter_rows(values_only=True):
        if H is None:
            if r and len(r) > 1 and r[1] == 'Código ML':
                hs = [str(x or '').lower() for x in r]
                f = lambda k: next(j for j, h in enumerate(hs) if k in h)
                H = (f('unidades vendidas'), f('aptas'))
            continue
        if r and r[1]: out[r[1]] = [n(r[H[0]]), n(r[H[1]])]
    return out

def hermanas(PZ):
    """Publicaciones propias con exactamente las mismas piezas y factores (mismo producto)."""
    import collections
    key = lambda v: tuple(sorted((N(p[0]), round(float(p[2] or 1), 4)) for p in v[4])) if v and v[4] else None
    G = collections.defaultdict(list)
    for c, v in PZ.items():
        k = key(v)
        if k and not any(x[0] in ('DESCONTINUADO', '') for x in k): G[k].append(c)
    return lambda c: [x for x in G.get(key(PZ.get(c)), []) if x != c] if PZ.get(c) else []

def comp_rev(c, v, c2=None, v2=None, c3=None, v3=None, cg=None, vg=None):
    """Competencia revisada por foto: solo cuentan los candidatos que Claude confirmó.
    Vuelta 1: título, tipo+modelo y sinónimo+modelo (verificacion.json); vuelta 2: búsquedas específicas para los que
    quedaron sin igual con Full (competencia2/verificacion2); vuelta 3: re-búsqueda con publicaciones propias y sinónimos
    de los que ya estaban revisados (competencia3/verificacion3). T# = publicaciones tuyas encontradas en la búsqueda."""
    if not c and not c2 and not c3 and not cg: return None
    c = c or {}
    out = {'busquedas': list(c.get('busquedas', [])), 'fecha': c.get('fecha'), 'revisado': v is not None,
           'candidatos': len(c.get('full', [])) + len(c.get('nofull', [])), 'vuelta2': v2 is not None}
    pares = [(c, v), (c2, v2), (c3, v3)]
    if cg and vg is not None:
        okg = [x for q, x in enumerate(cg.get('google', [])) if f'G{q + 1}' in vg]
        if okg:
            b = min(okg, key=lambda x: x['p'])
            out['google'] = {'precio': b['p'], 'titulo': b['t'], 'tienda': b.get('tienda'), 'img': b.get('img'), 'iguales': len(okg)}
        out['google_revisado'] = True
    if all(vv is None for _, vv in pares) and vg is None: return out
    for lado, pre in (('full', 'F'), ('nofull', 'N'), ('own', 'T')):
        ok = []
        for cc, vv in pares:
            if cc and vv is not None:
                ok += [x for q, x in enumerate(cc.get(lado, [])) if f'{pre}{q + 1}' in vv]
        if ok:
            b = min(ok, key=lambda x: x['p'])
            key = 'propia' if lado == 'own' else lado
            out[key] = {'precio': b['p'], 'titulo': b['t'], 'url': b['u'], 'img': b.get('img'), 'vendedor': b.get('v'), 'ventas': b.get('ventas'),
                        'iguales': len(ok), 'id': b.get('id'), 'en_full': b.get('full')}
    for cc, vv in pares[1:]:
        if cc and vv is not None: out['busquedas'] += cc.get('busquedas', [])
    return out

def cmd_armar():
    B = L(os.path.join(HERE, 'base.json')); info = B['info']
    PR = L(os.path.join(HERE, 'precios_ml.json')) if os.path.exists(os.path.join(HERE, 'precios_ml.json')) else {'leido': None, 'p': {}}
    CO = L(os.path.join(HERE, 'competencia.json')) if os.path.exists(os.path.join(HERE, 'competencia.json')) else {}
    CO2 = L(os.path.join(HERE, 'competencia2.json')) if os.path.exists(os.path.join(HERE, 'competencia2.json')) else {}
    VER2 = L(os.path.join(HERE, 'verificacion2.json')) if os.path.exists(os.path.join(HERE, 'verificacion2.json')) else {}
    COG = L(os.path.join(HERE, 'competenciaG.json')) if os.path.exists(os.path.join(HERE, 'competenciaG.json')) else {}
    VERG = L(os.path.join(HERE, 'verificacionG.json')) if os.path.exists(os.path.join(HERE, 'verificacionG.json')) else {}
    CO3 = L(os.path.join(HERE, 'competencia3.json')) if os.path.exists(os.path.join(HERE, 'competencia3.json')) else {}
    VER3 = L(os.path.join(HERE, 'verificacion3.json')) if os.path.exists(os.path.join(HERE, 'verificacion3.json')) else {}
    VER = L(os.path.join(HERE, 'verificacion.json')) if os.path.exists(os.path.join(HERE, 'verificacion.json')) else {}
    # Búsqueda nueva (19-dic): solo Full, rango de precio menor al nuestro, revisada por foto (competencia5 + ver5_ids)
    CO5 = L(os.path.join(HERE, 'competencia5.json')) if os.path.exists(os.path.join(HERE, 'competencia5.json')) else {}
    V5 = L(os.path.join(HERE, 'ver5_ids.json')) if os.path.exists(os.path.join(HERE, 'ver5_ids.json')) else {}
    LP, meta, REN = listas(); PZ = piezas(); info['listas'] = meta
    HER = hermanas(PZ)
    A = L(os.path.join(GD, 'activos.json')); ci = A['cols']; ACT = {}
    for r in A['rows']: ACT.setdefault(r[ci.index('codml')], []).append(r[ci.index('mlm')])
    PLF = sorted(glob.glob(os.path.join(HERE, 'planificacion*.json')))
    PLAN = L(PLF[-1]) if PLF else {}
    cobro = datetime.date.fromisoformat(info['cargos'][2]) if info['cargos'][2] else None
    HI = L(os.path.join(HERE, 'historial.json')) if os.path.exists(os.path.join(HERE, 'historial.json')) else {}
    def hist(m):
        """Lecturas diarias de la publicación: [fecha, precio, ventas 7 días, visitas 7 días, full, ventas 7 días del periodo anterior]. Se dejan los cambios
        de precio y las últimas 45 lecturas (para medir ventas antes y después de cada cambio)."""
        h = HI.get(m) or []; out_h = []; prev = None
        for q, y in enumerate(h):
            y = (y + [None] * 7)[:7]
            if y[1] != prev or q >= len(h) - 45: out_h.append([y[0], y[1], y[2], y[3], y[4], y[6]])
            prev = y[1]
        return out_h
    def cambios(m):
        h = HI.get(m) or []; c = []; prev = None
        for y in h:
            if y[1] is None: continue
            if prev is not None and abs(y[1] - prev[1]) >= 0.01: c.append([y[0], prev[1], y[1]])
            prev = y
        return c
    CAMB = []
    out = []
    for cml, b in B['rows'].items():
        cst, det, falt = costo(cml, PZ, LP, REN)
        dias_vender = None
        if 'csa' in b['cats']: meta_u, motivo = meta_csa(b, cobro)
        else: meta_u, motivo, dias_vender = meta_piv(b)
        if dias_vender is None and b['v30']:
            dias_vender = round((b['u_imp'] or b['aptas'] or 0) / (b['v30'] / 30))
        for mlm in b['pubs'] or ['']:
            p = PR['p'].get(mlm)
            if p and (not p.get('precio') or p.get('comision') is None or p.get('envio') is None or p.get('recibes') is None):   # 25-dic: a veces ML no muestra 'recibes'
                p = dict(p, incompleto=True)
            r = {'cml': cml, 'mlm': mlm, 'cats': b['cats'], 'titulo': (p or {}).get('titulo') or b['titulo'], 'sku': b['sku'], 'img': b['img'],
                 'bodega': b['bodega'], 'tam': b['tam'], 'aptas': b['aptas'], 'v30': b['v30'], 'u6m': b['u6m'], 'u_imp': b['u_imp'],
                 'u_car': b['u_car'], 'cargo_u': b['cargo_u'], 'cargo': b['cargo'], 'antig': b['antig'], 'agotar': b['agotar'],
                 'dias_vender': dias_vender, 'costo': cst, 'piezas': det, 'falta': falt, 'meta': meta_u, 'motivo': motivo,
                 'comp': comp_rev(CO.get(mlm), VER.get(mlm), CO2.get(mlm), VER2.get(mlm), CO3.get(mlm), VER3.get(mlm), COG.get(mlm), VERG.get(mlm))}
            c5 = CO5.get(mlm)
            if c5 is not None:
                si = set((V5.get(mlm) or {}).get('si', []))
                ok = [x for x in c5.get('todos', []) if x.get('id') in si]
                cc = r['comp'] or {'busquedas': [], 'candidatos': 0}
                cc.update({'revisado': True, 'metodo': 'rango', 'fecha5': c5.get('fecha'), 'busquedas5': c5.get('busquedas', []),
                           'buscado_en': c5.get('precio')})
                if ok:
                    bb = min(ok, key=lambda x: x['p'])
                    cc['full'] = {'precio': bb['p'], 'titulo': bb['t'], 'url': 'https://articulo.mercadolibre.com.mx/' + bb['id'].replace('MLM', 'MLM-'),
                                  'img': 'https://http2.mlstatic.com/' + bb['img'] if bb.get('img') else None, 'vendedor': bb.get('vend'),
                                  'ventas': bb.get('ventas'), 'iguales': len(ok), 'id': bb['id'], 'en_full': True}
                else:
                    cc['sin_full_barato'] = True
                    if (cc.get('full') or {}).get('precio') and c5.get('precio') and cc['full']['precio'] >= c5['precio']:
                        pass
                    elif cc.get('full'):
                        cc.pop('full')
                r['comp'] = cc
            # Publicaciones propias del mismo producto (mismas piezas): se compiten entre sí
            her = []
            for hc in HER(cml):
                for hm in (ACT.get(hc) or ([PZ[hc][6]] if PZ.get(hc) and PZ[hc][6] else [])):
                    hp = PR['p'].get(hm) or {}
                    pl = PLAN.get(hc, [None, None])
                    her.append({'mlm': hm, 'cml': hc, 'titulo': (hp.get('titulo') or PZ[hc][0])[:90], 'precio': hp.get('precio'),
                                'full': pl[1], 'v30': pl[0], 'cat': hp.get('cat'), 'img': PZ[hc][7] if PZ.get(hc) else ''})
            for h in her: h['hist'] = hist(h['mlm'])
            r['hermanas'] = sorted(her, key=lambda x: (x['precio'] is None, x['precio'] or 0))
            r['hist'] = hist(mlm)
            for m2 in [mlm] + [h['mlm'] for h in her]:
                for f, de, a in cambios(m2): CAMB.append({'fecha': f, 'mlm': m2, 'fila': mlm, 'titulo': r['titulo'][:80], 'de': de, 'a': a})
            if p: r['cat'] = p.get('cat')
            if p and p.get('incompleto'):
                r.update({'precio': p.get('precio'), 'lista': p.get('lista'), 'promo': p.get('promo'), 'full': p.get('full'),
                          'aviso_ml': 'Mercado Libre no mostró comisión o envío (publicación inactiva o con variantes)'})
            elif p:
                pc = p['comision'] / p['precio'] if p['precio'] else 0.13
                r.update({'precio': p['precio'], 'lista': p.get('lista'), 'tipo': p.get('tipo'), 'comision': p['comision'], 'pc': round(pc, 4),
                          'envio': p['envio'], 'envio_txt': p.get('envio_txt'), 'recibes_ml': p['recibes'],
                          'recibes': round(p['recibes'] - p['precio'] * PAR['ml']['impuestos'], 2), 'promo': p.get('promo'), 'full': p.get('full')})
                if cst:
                    k = PAR['ml']
                    r['gastos'] = round(p['precio'] * k['gastos_fijos'], 2); r['impuestos'] = round(p['precio'] * k['impuestos'], 2)
                    r['costo_real'] = round(cst + r['gastos'], 2)  # impuestos ya van restados en recibes (retención de ML)
                    r['util'] = round(util(p['precio'], cst, p['envio'], pc), 4)
                    r['precios'] = {str(m): precio_para(m / 100, cst, p['envio'], pc) for m in (10, 6, 5, 3, 1, 0)}
                    # Caso extremo (Angel 15-dic): al costo, sin gastos fijos: solo se pierden los gastos fijos
                    den = 1 - pc - PAR['ml']['impuestos']
                    r['precio_costo'] = math.ceil((cst + p['envio']) / den) if den > 0 else None
                    r['cruza299'] = any(v is not None and v < PAR['ml']['umbral_envio'] <= p['precio'] for v in r['precios'].values())
                    # Reglas de Angel 18-dic: competidor Full más barato (revisado por foto)
                    cf = ((r.get('comp') or {}).get('full') or {}).get('precio') if (r.get('comp') or {}).get('revisado') else None
                    p0 = r['precios'].get('0')
                    if cf and p0 is not None and p0 > cf - 1 and r['precio_costo']:
                        obj = round(cf - 1, 2)
                        r['alta_comp'] = {'comp': cf, 'p0': p0, 'pcost': r['precio_costo'], 'ni_al_costo': r['precio_costo'] > obj,
                                          'sug': max(r['precio_costo'], obj)}
                    # Sin competidor Full más barato (búsqueda nueva) y vende 0-3 en 30 días
                    if (r.get('comp') or {}).get('sin_full_barato') and (r.get('v30') or 0) <= 3:
                        r['barato_sinventa'] = True
                    elif cf and p['precio'] < cf and (r.get('v30') or 0) <= 3:
                        r['barato_sinventa'] = True
                    if meta_u is not None:
                        pm = precio_para(meta_u, cst, p['envio'], pc)
                        r['sugerido'] = pm if pm is not None and pm < p['precio'] else None
            out.append(r)
    out.sort(key=lambda r: (0 if 'csa' in r['cats'] else 1, -(r['cargo'] or 0), -(r['u_imp'] or 0)))
    info['armado'] = datetime.datetime.now().isoformat(timespec='minutes'); info['precios_leidos'] = PR.get('leido')
    info['parametros'] = PAR['ml']
    vistos = set(); info['cambios'] = []
    for c in sorted(CAMB, key=lambda c: c['fecha'], reverse=True):
        if (c['mlm'], c['fecha']) in vistos: continue
        vistos.add((c['mlm'], c['fecha'])); info['cambios'].append(c)
    info['lecturas'] = sorted({y[0] for h in HI.values() for y in h})[-60:]
    W('impulsar.json', {'info': info, 'rows': out})
    con = sum(1 for r in out if r.get('precio')); sc = sum(1 for r in out if r['costo'] is None)
    print(f'{len(out)} publicaciones · {con} con precio leído de ML · {sc} sin costo')

def cmd_traer():
    """Baja de la hoja compartida lo que Claude leyó en Chrome: precios (fx-imp-precios-ml) y competencia (fx-imp-comp)."""
    import gm_rgp, urllib.request
    with urllib.request.urlopen(gm_rgp._url() + '?since=0&keys=fx-imp-precios-ml,fx-imp-comp', timeout=120) as r: j = json.load(r)
    for clave, archivo in (('fx-imp-comp2', 'competencia2.json'), ('fx-imp-comp3', 'competencia3.json'), ('fx-imp-google', 'competenciaG.json')):
        with urllib.request.urlopen(gm_rgp._url() + '?since=0&keys=' + clave, timeout=120) as r: j2 = json.load(r)
        C2 = {}
        for _, k, i, v, _d in j2.get('ch', []):
            if v and k == clave: C2.update(json.loads(v))
        for x in C2.values():
            for c in x.get('full', []) + x.get('nofull', []) + x.get('own', []):
                if c.get('u', '').startswith('/'): c['u'] = 'https://www.mercadolibre.com.mx' + c['u']
        if C2: W(archivo, C2)
    # Historial diario (lector_ml.js): fx-imp-diario {fecha, c: {mlm: [precio, ventas7, visitas7, full, lista, ventas7_ant]}}
    with urllib.request.urlopen(gm_rgp._url() + '?since=0&keys=fx-imp-diario,fx-imp-acciones', timeout=180) as r: jd = json.load(r)
    HB = L(os.path.join(HERE, 'historial_base.json')) if os.path.exists(os.path.join(HERE, 'historial_base.json')) else {}
    HI = {m: [list(x) for x in v] for m, v in HB.items()}; AC = {}
    for _, k, i, v, _d in jd.get('ch', []):
        if k == 'fx-imp-acciones':
            if v: AC[i] = json.loads(v)
            else: AC.pop(i, None)
            continue
        if not v or k != 'fx-imp-diario': continue
        o = json.loads(v); f = o['fecha']
        for m, x in o['c'].items():
            h = HI.setdefault(m, [])
            h[:] = [y for y in h if y[0] != f] + [[f] + x]
    for h in HI.values(): h.sort(key=lambda y: y[0])
    W('historial.json', HI); W('acciones.json', AC)
    P = {}; C = {}; leido = None
    for _, k, i, v, _d in j.get('ch', []):
        if not v: continue
        o = json.loads(v)
        if k == 'fx-imp-precios-ml': leido = o.get('leido'); P.update(o['p'])
        if k == 'fx-imp-comp' and i.startswith('e'): C.update({m: x for m, x in o.items() if isinstance(x.get('full'), list)})
    if P: W('precios_ml.json', {'leido': leido, 'p': {k: v for k, v in P.items() if v}})
    for x in C.values():
        for c in x.get('full', []) + x.get('nofull', []) + x.get('own', []):
            if c.get('u', '').startswith('/'): c['u'] = 'https://www.mercadolibre.com.mx' + c['u']
    if C: W('competencia.json', C)
    print(f'historial {len(HI)} publicaciones · acciones {len(AC)}')
    print(f'precios {sum(1 for v in P.values() if v)} · competencia {len(C)} ({sum(1 for v in C.values() if v.get("full"))} con Full)')

PAGINA = 'impulsar-7a3e5c.html'
def cmd_publicar():
    REPO = os.path.dirname(GD)
    t = open(os.path.join(HERE, 'pagina.tpl.html'), encoding='utf-8').read()
    g = open(os.path.join(REPO, 'gestion-236ef9.html'), encoding='utf-8').read()
    a = g.index('<header class="brandbar">'); b = g.index('</header>', a) + 9
    t = t.replace('__BRANDBAR__', g[a:b]).replace('__SELF__', PAGINA).replace('__V__', datetime.datetime.now().strftime('%Y%m%d%H%M'))
    open(os.path.join(REPO, PAGINA), 'w', encoding='utf-8').write(t)
    print('página', PAGINA)

if __name__ == '__main__':
    if len(sys.argv) >= 2 and sys.argv[1] == 'publicar': cmd_publicar(); sys.exit()
    if len(sys.argv) >= 2 and sys.argv[1] == 'traer': cmd_traer(); sys.exit()
    if len(sys.argv) >= 3 and sys.argv[1] == 'plan': cmd_plan(sys.argv[2]); sys.exit()
    if len(sys.argv) >= 4 and sys.argv[1] == 'lista': cmd_lista(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 2 and sys.argv[1] == 'armar': cmd_armar()
    else: print(__doc__)
