# -*- coding: utf-8 -*-
"""Registra en la lista de sustitutos de la página (gestion-data/sust.json) cada sustituto que usó un pedido.

4-dic-2026 (Angel): "todo debe estar integrado". El pedido 60 tomó 502 sustituciones de archivos internos
(sust_26nov.json, cambios de código) que nunca quedaron en la lista de la página; el reparto y los resurtidos no las veían.
Desde ahora calc_pedido.py llama a esto al terminar: cada sustitución usada queda
  - en "Sustitutos confirmados" (det, estado CON), si el par código original -> sustituto no estaba, y
  - en "Sustitutos para reparto" (rep), ligada a la publicación para la que se pidió, con nota "pedido N".
Si se recalcula el mismo pedido, sus renglones de rep se reemplazan (no se duplican).

Uso manual: python3 registrar_sust.py            (usa pedido.json)
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); GD = os.path.dirname(HERE)
N = lambda s: re.sub(r'\s+', '', str(s or '')).upper()


def registrar(P=None, guardar=True):
    P = P or json.load(open(os.path.join(HERE, 'pedido.json'), encoding='utf-8'))
    S = json.load(open(os.path.join(GD, 'sust.json'), encoding='utf-8'))
    PZ = json.load(open(os.path.join(HERE, 'piezas.json'), encoding='utf-8'))['rows']
    REG = json.load(open(os.path.join(HERE, 'reglas.json'), encoding='utf-8'))
    MULT = REG.get('sust_mult', {})
    n = P['pedido']; nota = 'pedido %s' % n
    dc, rc = S['det_cols'], S['rep_cols']
    det_par = {(N(r[dc.index('ale')]), N(r[dc.index('codigo')])) for r in S['det']}
    _qc = S.get('quitados_cols') or ['ale', 'codigo']
    QUIT = {(N(dict(zip(_qc, r))['ale']), N(dict(zip(_qc, r))['codigo'])) for r in S.get('quitados', [])}   # 9-dic (Angel): nunca se vuelven a registrar
    rep = [r for r in S['rep'] if str(r[rc.index('nota')] or '') != nota]
    nd = nr = 0; vistos = set()
    sc = P['sust_cols']
    for row in P['sust']:
        d = dict(zip(sc, row))
        ale, code, marca, cml = N(d['ale']), N(d['codigo']), d['marca'], str(d['codml'] or '').strip()
        if not ale or not code or ale == code or (ale, code) in QUIT: continue
        pub = PZ.get(cml) or ['', '', '', 0, [], '', '', '']
        tit, img = pub[0], pub[7] if len(pub) > 7 else ''
        if (ale, code) not in det_par:
            S['det'].append([ale, tit, marca, code, '', 'Sí', 'CON', img]); det_par.add((ale, code)); nd += 1
        if (code, cml) in vistos or not cml: continue
        vistos.add((code, cml))
        f = next((float(p[2] or 1) for p in pub[4] if N(p[0]) == ale), 1.0) * float(MULT.get(cml + '|' + ale, 1))
        pz = float(d['pz'] or 0); uml = round(pz / f, 4) if f else pz
        r = [''] * len(rc)
        for k, v in (('bodped', d['bod']), ('marca', marca), ('codigo', code), ('pz', pz), ('ale', ale), ('codml', cml),
                     ('uml', uml), ('bodpub', d.get('bodpub') or ''), ('nota', nota), ('img', img)):
            if k in rc: r[rc.index(k)] = v
        rep.append(r); nr += 1
    S['rep'] = rep
    base = re.sub(r' · Sustitutos usados por el pedido \d+.*$', '', S['fuente'])
    S['fuente'] = base + ' · Sustitutos usados por el pedido %s registrados automáticamente (%s nuevos en confirmados, %s para reparto)' % (n, nd, nr)
    # verificación: todo lo que usó el pedido está en la lista
    rep_par = {(N(r[rc.index('codigo')]), str(r[rc.index('codml')])) for r in S['rep']}
    falta = [r for r in P['sust'] if N(r[1]) != N(r[3]) and (N(r[1]), N(r[3])) not in QUIT and ((N(r[1]), N(r[3])) not in det_par or (N(r[3]), str(r[5])) not in rep_par)]
    if guardar: json.dump(S, open(os.path.join(GD, 'sust.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return nd, nr, falta


if __name__ == '__main__':
    nd, nr, falta = registrar()
    print('sustitutos nuevos en confirmados:', nd, '· para reparto:', nr, '· sin registrar:', len(falta))
    sys.exit(1 if falta else 0)
