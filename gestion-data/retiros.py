"""Base de datos de retiros de stock antiguo de Full (gestion-data/retiros.json).

Regla de Angel (4-dic-2026):
- Los productos de los ÚLTIMOS 3 RETIROS se piden y se mandan a Full con mucha mesura:
  * pedido a proveedor: no más de la venta de los últimos 30 días; con stock 0 en Full, 1 sola pieza.
  * reparto a envíos: solo la cobertura general sobre la venta de 30 días, sin pasadas extra; con stock 0 en Full, 1 sola unidad.
  * a estos códigos no se les aplica la venta estimada por falta de stock (meses anteriores).
- Los que salieron de Full están dados de baja en Productos activos (activos_bajas.json): no se piden ni se mandan.
- La regla de "sin stock: se analiza la venta de los últimos 6 meses" sigue igual para todos los demás productos.

Uso:
  python3 retiros.py agregar --retiro 9585023 --fecha 2026-12-04 --datos filas.json   (filas: [{codml, unidades, accion, nota}])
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


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'ultimos':
        u = ultimos_codigos()
        print(len(u), 'códigos en los últimos 3 retiros')
