"""Hojas de fotos para que Claude confirme que la competencia es el mismo producto.

  python3 revisar.py hojas [n_por_hoja=5] [solo_pendientes=1]
      Crea revision/hoja_XXX.jpg: por renglón, la foto de nuestra publicación y los candidatos
      (F1..F8 = con Full, N1..N8 = sin Full) con precio y título. Claude las ve y anota en verificacion.json.
  python3 revisar.py marcar MLM123=F2,F5,N1 MLM456=- ...
  Con --v2: segunda vuelta (búsquedas más específicas para los que no tuvieron competidor igual con Full):
      competencia2.json / verificacion2.json / revision2/
      Guarda en verificacion.json qué candidatos SÍ son el mismo producto ("-" = ninguno).
"""
import json, os, sys, io, urllib.request, textwrap, concurrent.futures as cf
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
SUF = ''
for _v in ('--v2', '--v3', '--vG', '--v5'):
    if _v in sys.argv: sys.argv.remove(_v); SUF = _v[-1]
V2 = bool(SUF)
OUT = os.path.join(HERE, 'revision' + SUF); os.makedirs(OUT, exist_ok=True)
COMPF = f'competencia{SUF}.json'
CACHE = os.path.join('/tmp', 'imp_img'); os.makedirs(CACHE, exist_ok=True)
L = lambda p: json.load(open(os.path.join(HERE, p), encoding='utf-8'))
VER = os.path.join(HERE, f'verificacion{SUF}.json')
def ver(): return json.load(open(VER, encoding='utf-8')) if os.path.exists(VER) else {}
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception:
    F = FB = ImageFont.load_default()

def img(name, size=170):
    if not name: return None
    if name.startswith('data:image'):
        import base64
        try:
            im = Image.open(io.BytesIO(base64.b64decode(name.split(',', 1)[1]))).convert('RGB'); im.thumbnail((size, size)); return im
        except Exception: return None
    fn = os.path.join(CACHE, name.replace('/', '_'))
    if not os.path.exists(fn):
        try:
            u = name if name.startswith('http') else 'https://http2.mlstatic.com/' + name
            u = u.replace('.webp', '.jpg')
            with urllib.request.urlopen(u, timeout=20) as r: open(fn, 'wb').write(r.read())
        except Exception: return None
    try:
        im = Image.open(fn).convert('RGB'); im.thumbnail((size, size)); return im
    except Exception: return None

def hojas(n=4, solo_pend=True):
    B = {r['mlm']: r for r in L('impulsar.json')['rows']}
    C = L(COMPF); V = ver()
    todo = [m for m in C if m in B and (not solo_pend or m not in V) and (C[m].get('full') or C[m].get('nofull') or C[m].get('own') or C[m].get('google'))]
    # descarga en paralelo
    names = [B[m]['img'] for m in todo] + [c['img'] for m in todo for c in (C[m].get('full', []) + C[m].get('nofull', []) + C[m].get('own', []) + C[m].get('google', []) + C[m].get('full2', []))]
    with cf.ThreadPoolExecutor(12) as ex: list(ex.map(img, set(n_ for n_ in names if n_ and not n_.startswith('data:'))))
    W, CW, RH = 1850, 205, 250
    k = 0
    for i in range(0, len(todo), n):
        NF = 1 if SUF in ('G', '5') else 3
        grp = todo[i:i + n]; H = RH * NF * len(grp)
        sheet = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(sheet)
        for j, m in enumerate(grp):
            y = j * RH * NF; r = B[m]; c = C[m]
            d.rectangle([0, y, CW - 5, y + NF * RH - 8], fill=(255, 236, 236))
            im = img(r['img'])
            if im: sheet.paste(im, (15, y + 5))
            d.text((6, y + 180), m, font=FB, fill='black')
            d.text((6, y + 198), f"${r.get('precio') or '-'}", font=FB, fill=(180, 0, 0))
            pz = ' + '.join(f"{p[0]}" + (f" x{p[2]:g}" if p[2] != 1 else '') for p in (r.get('piezas') or []))
            for t, ln in enumerate(textwrap.wrap(r['titulo'], 26)[:6] + textwrap.wrap(pz, 26)[:2]): d.text((6, y + 218 + t * 15), ln, font=F, fill='black' if t < 6 else (0, 0, 160))
            filas = (('full', 'F', (0, 120, 0)),) if SUF == '5' else (('google', 'G', (200, 90, 0)),) if SUF == 'G' else (('full', 'F', (0, 120, 0)), ('nofull', 'N', (90, 90, 90)), ('own', 'T', (20, 60, 200)))
            for fila, (lado, pre, col) in enumerate(filas):
                yy = y + fila * RH; x = CW
                cand = c.get(lado, [])
                if not cand: d.text((x + 10, yy + 100), {'F': 'Sin candidatos con Full', 'N': 'Sin candidatos sin Full', 'T': 'Sin publicaciones tuyas en la búsqueda', 'G': 'Sin resultados en Google'}[pre], font=FB, fill=col)
                for q, cc in enumerate(cand[:8]):
                    lab = f'{pre}{q + 1 + (8 if lado == "full2" else 0)}'
                    d.rectangle([x, yy, x + CW - 5, yy + RH - 8], outline=col, width=2)
                    ci = img(cc.get('img'), 150)
                    if ci: sheet.paste(ci, (x + 25, yy + 4))
                    vv = (f" · {cc['ventas']} vend" if cc.get('ventas') is not None else '') + (f" · {cc.get('tienda','')[:14]}" if pre == 'G' else '') + (' · TUYA' if pre == 'T' else '') + (' Full' if pre == 'T' and cc.get('full') else '')
                    d.text((x + 5, yy + 158), f"{lab}  ${cc['p']:,.0f}{vv}", font=FB, fill=col)
                    for t, ln in enumerate(textwrap.wrap(cc['t'].replace('\\u002F', '/'), 27)[:4]): d.text((x + 5, yy + 177 + t * 15), ln, font=F, fill='black')
                    x += CW
        p = os.path.join(OUT, f'hoja_{k:03d}.jpg'); sheet.save(p, quality=78); k += 1
    json.dump(todo, open(os.path.join(OUT, 'orden.json'), 'w'))
    print(f'{len(todo)} publicaciones en {k} hojas en {OUT}')

def marcar(args):
    V = ver()
    for a in args:
        m, _, s = a.partition('=')
        V[m] = [] if s in ('-', '') else [x.strip().upper() for x in s.split(',') if x.strip()]
    json.dump(V, open(VER, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(V), 'revisadas')

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'hojas':
        hojas(int(sys.argv[2]) if len(sys.argv) > 2 else 4, (sys.argv[3] if len(sys.argv) > 3 else '1') == '1')
    elif len(sys.argv) > 1 and sys.argv[1] == 'marcar': marcar(sys.argv[2:])
    else: print(__doc__)
