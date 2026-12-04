"""Base de datos de retiros de stock antiguo de Full (gestion-data/retiros.json).

Regla de Angel (4-dic-2026):
- Los productos de los ÚLTIMOS 3 RETIROS se piden y se mandan a Full con mucha mesura:
  * pedido a proveedor: no más de la venta de los últimos 30 días; con stock 0 en Full, 1 sola pieza.
  * reparto a envíos: solo la cobertura general sobre la venta de 30 días, sin pasadas extra; con stock 0 en Full, 1 sola unidad.
  * a estos códigos no se les aplica la venta estimada por falta de stock (meses anteriores).
- Los que salieron de Full están dados de baja en Productos activos (activos_bajas.json): no se piden ni se mandan.
- La regla de "sin stock: se analiza la venta de los últimos 6 meses" sigue igual para todos los demás productos.

Uso:
  python3 retiros.py nuevo --retiro 9600000 --fecha 2027-01-04 --cargos <Excel de cargos usado> --planificacion <Reporte de Planificación del día> --costo 12345.67 --excluir CODIGO1,CODIGO2
  python3 retiros.py ultimos            (imprime los códigos de los últimos 3 retiros)
Funciones para el pedido y el reparto: ultimos_codigos(ruta, n=3)
"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RUTA = os.path.join(AQUI, 'retiros.json')
COLS = ['retiro', 'fecha', 'codml', 'mlm', 'titulo', 'tam', 'unidades', 'accion', 'nota']
ACCIONES = {
    'SALE': 'Salió de Full: baja en Productos activos, no se pide ni se manda',
    'SIGUE': 'Sigue en Full con mesura: pedido ≤ venta de 30 días; reparto solo cobertura general; con stock 0, 1 sola unidad',
}


def cargar(ruta=RUTA):
    if not os.path.exists(ruta):
        return {'_que_es': __doc__.strip().split('\n\n')[1], 'acciones': ACCIONES, 'cols': COLS, 'retiros': [], 'rows': []}
    return json.load(open(ruta, encoding='utf8'))


def ultimos_retiros(D, n=3):
    return sorted(D['retiros'], key=lambda r: r['fecha'], reverse=True)[:n]


def ultimos_codigos(ruta=RUTA, n=3):
    """Códigos ML de los últimos n retiros (cualquier acción): {codml: (fecha, accion)} con el retiro más reciente."""
    D = cargar(ruta)
    ids = {r['retiro'] for r in ultimos_retiros(D, n)}
    i = {c: k for k, c in enumerate(D['cols'])}
    out = {}
    for r in sorted(D['rows'], key=lambda r: r[i['fecha']]):
        if r[i['retiro']] in ids:
            out[r[i['codml']]] = (r[i['fecha']], r[i['accion']])
    return out


def guardar(D, ruta=RUTA):
    json.dump(D, open(ruta, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))


def agregar(D, retiro, fecha, filas, fuente, costo=None):
    D['retiros'] = [r for r in D['retiros'] if r['retiro'] != retiro]
    D['rows'] = [r for r in D['rows'] if r[0] != retiro]
    D['retiros'].append(dict(retiro=retiro, fecha=fecha, fuente=fuente, costo=costo,
                             codigos=len(filas), unidades=sum(f.get('unidades') or 0 for f in filas)))
    for f in filas:
        D['rows'].append([retiro, fecha, f['codml'], f.get('mlm', ''), f.get('titulo', ''), f.get('tam', ''),
                          f.get('unidades'), f['accion'], f.get('nota', '')])


def nuevo(retiro, fecha, cargos, planificacion, costo=None, excluir=(), autorizo='Angel'):
    """Da de alta un retiro nuevo: toma las unidades con cargo (columna N solo donde el cargo total > 0) del reporte de cargos
    que se usó para el retiro, clasifica cada Código ML y da de baja en Productos activos los que salen de Full.
    SALE = vende 1 o menos en 30 días y vendió en 2 o menos de los últimos 6 meses; SIGUE = lo demás."""
    import openpyxl, re, collections
    def f(x):
        if isinstance(x, (int, float)): return float(x)
        m = re.match(r'\s*([\d.]+)', str(x or '')); return float(m.group(1)) if m else 0.0
    wb = openpyxl.load_workbook(cargos, read_only=True); R = list(wb.active.iter_rows(values_only=True))
    U = collections.Counter(); T = {}
    for r in R[2:]:
        if r and r[0] and f(r[15]) > 0: U[str(r[0]).strip()] += f(r[13]); T[str(r[0]).strip()] = (r[3], r[4], r[6])
    sys.path.insert(0, os.path.join(AQUI, 'pedido'))
    H = json.load(open(os.path.join(AQUI, 'pedido', 'historia.json'), encoding='utf8'))['rows']
    V30 = {}
    def nrm(x):
        import unicodedata
        return unicodedata.normalize('NFKD', str(x or '')).encode('ascii', 'ignore').decode().lower().replace('\n', ' ')
    ws = openpyxl.load_workbook(planificacion, read_only=True).worksheets[0]; F = list(ws.iter_rows(values_only=True))
    hi = next(i for i, r in enumerate(F[:15]) if any('codigo ml' in nrm(x) for x in r) and any('unidades vendidas' in nrm(x) for x in r))
    t = [nrm(x) for x in F[hi]]; cc = next(j for j, x in enumerate(t) if 'codigo ml' in x); cu = next(j for j, x in enumerate(t) if 'unidades vendidas' in x)
    V30 = {str(r[cc]).strip(): f(r[cu]) for r in F[hi + 1:] if r and r[cc]}
    filas = []
    for c, u in U.items():
        v30 = V30.get(c, 0); hm = [x or 0 for x in H.get(c, [0] * 6)[-5:]] + [v30]; mws = sum(1 for x in hm if x > 0)
        acc = 'SALE' if (v30 <= 1 and mws <= 2) else 'SIGUE'
        mlm, tit, tam = T[c]
        filas.append(dict(codml=c, mlm='MLM' + str(mlm or '').strip(), titulo=tit, tam=tam,
                          unidades=0 if c in excluir else int(u), accion=acc,
                          nota='ML no dejó retirarla (en transferencia)' if c in excluir else ''))
    D = cargar(); agregar(D, retiro, fecha, filas, 'Reporte de cargos %s (unidades con cargo)' % os.path.basename(cargos), costo); guardar(D)
    B = json.load(open(os.path.join(AQUI, 'activos_bajas.json'), encoding='utf8')); have = {b[0] for b in B['rows']}
    A = json.load(open(os.path.join(AQUI, 'activos.json'), encoding='utf8')); ci = A['cols']
    sale = {x['codml'] for x in filas if x['accion'] == 'SALE'}; n = 0
    for r in A['rows']:
        if r[ci.index('codml')] in sale and r[ci.index('mlm')] not in have:
            B['rows'].append([r[ci.index('mlm')], r[ci.index('codml')], r[ci.index('titulo')], 'Salió de Full en el retiro del %s (#%s)' % (fecha, retiro), fecha, autorizo]); n += 1
    json.dump(B, open(os.path.join(AQUI, 'activos_bajas.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print('Retiro %s del %s: %d códigos (%d salen, %d siguen), %d u.; %d publicaciones dadas de baja en Productos activos.' % (
        retiro, fecha, len(filas), len(sale), len(filas) - len(sale), sum(x['unidades'] for x in filas), n))


if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('accion', choices=['ultimos', 'nuevo'])
    ap.add_argument('--retiro'); ap.add_argument('--fecha'); ap.add_argument('--cargos'); ap.add_argument('--planificacion')
    ap.add_argument('--costo', type=float); ap.add_argument('--excluir', default='', help='Códigos ML que ML no dejó retirar, separados por coma')
    A = ap.parse_args()
    if A.accion == 'ultimos':
        u = ultimos_codigos(); print(len(u), 'códigos en los últimos 3 retiros')
    else:
        nuevo(A.retiro, A.fecha, A.cargos, A.planificacion, A.costo, [x for x in A.excluir.split(',') if x])
