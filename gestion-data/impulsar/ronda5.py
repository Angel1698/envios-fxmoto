"""Rondas de revisión por foto (método 18-dic). prep: arma competencia5.json con los 8 candidatos aún no vistos de cada
producto sin coincidencia; marcar MLM=F1,F3 ... guarda por id en ver5_ids.json."""
import json, os, sys, subprocess
H = os.path.dirname(os.path.abspath(__file__)); J = lambda f: os.path.join(H, f)
def L(f, d=None): return json.load(open(J(f))) if os.path.exists(J(f)) else d
if sys.argv[1] == 'prep':
    subprocess.run([sys.executable, J('traer5.py')], check=True)
    C = L('competencia5.json'); I = L('ver5_ids.json', {})
    R = {}
    for m, x in C.items():
        v = I.get(m, {'si': [], 'vistos': []})
        if v['si']: continue
        pend = [c for c in x['todos'] if c['id'] not in v['vistos']]
        if pend: R[m] = dict(x, full=pend[:8], full2=[], nofull=[])
    json.dump(R, open(J('competencia5.json'), 'w'), ensure_ascii=False)
    if os.path.exists(J('verificacion5.json')): os.remove(J('verificacion5.json'))
    subprocess.run(['rm', '-rf', J('revision5')])
    subprocess.run([sys.executable, J('revisar.py'), 'hojas', '7', '1', '--v5'], check=True)
elif sys.argv[1] == 'marcar':
    C = L('competencia5.json'); I = L('ver5_ids.json', {})
    for a in sys.argv[2:]:
        m, _, s = a.partition('='); cs = C[m]['full']
        labs = [] if s in ('-', '') else [int(t.strip()[1:]) for t in s.split(',')]
        v = I.setdefault(m, {'si': [], 'vistos': []})
        v['si'] += [cs[k - 1]['id'] for k in labs]; v['vistos'] += [c['id'] for c in cs]
    json.dump(I, open(J('ver5_ids.json'), 'w')); print(len(I), 'revisados')
