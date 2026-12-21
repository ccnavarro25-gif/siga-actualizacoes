import os as _os; _B = _os.path.dirname(_os.path.abspath(__file__))
import sys, re, base64, os, json
sys.path.insert(0, _B + ''); sys.path.insert(0, _B + '/patches')
from lit import dec, enc
from mods import spans
from defs import P, PAG_MIGRA, DIVIDA, CONTAB_PAG_RE, CONTAB_PAG_NEW, INICIO
from v32 import P32, INSC
from v33 import ROUP33, AREAS33, TEL33, PERFIS33
from v36 import P36
from v37 import P37
NIVEL = int(os.environ.get('SIGA_NIVEL', '37'))
EXTRA_JS = []   # (ficheiro, nível mínimo)
EXTRA_JS.append(('siga-precos.js', 32))
EXTRA_JS.append(('siga-menus.js', 33))
EXTRA_JS.append(('siga-turmas.js', 34))
EXTRA_JS.append(('siga-cambridge.js', 35))
def extras(): return [(f, open(_B + '/src/' + f, encoding='utf8').read()) for f, n in EXTRA_JS if NIVEL >= n]
TELEMOVEL = ("  function finMes(){ var f = chaveJ('financas', 'escolinha_financas_v1', []) || [], m = iso(new Date()).slice(0, 7), e = 0, s = 0;", "  function finMes(){ var f = chaveJ('financas', 'escolinha_financas_v1', []) || [], m = iso(new Date()).slice(0, 7), e = 0, s = 0; try { if (window.sigaFinEfectivo && Array.isArray(f)) f = window.sigaFinEfectivo(f); } catch (__e) {}")
ENGINE = open(_B + '/src/siga-conta.js', encoding='utf8').read()
ASPECTO = open(_B + '/src/siga-aspecto.js', encoding='utf8').read()
# 2.1.31 (aspecto): feriados nacionais marcados na agenda; seis janelas do sistema passam a ser traduzidas
ASP_IT = ("function it(x){ return '<div class=\"rp-ag\"><div class=\"d\">", "function it(x){ return '<div class=\"rp-ag' + (/Feriado nacional/.test(String(x.info || '')) ? ' mzf' : '') + '\"><div class=\"d\">", 2)
ASP_DIC = ('var DIC = {"Recuperação por e-mail"', 'var DIC = {' + open(_B + '/src/dic_aspecto.txt', encoding='utf8').read() + ''.join(', ' + open(_B + '/src/' + f, encoding='utf8').read().strip() for f, n in [('dic_menus.txt', 33), ('dic_turmas.txt', 34), ('dic_camb.txt', 35)] if NIVEL >= n) + ', "Recuperação por e-mail"', 1)
ASP_ZONAS = ("#sigaRecAviso,#autoStatus';", "#sigaRecAviso,#autoStatus,#usrOverlay,#cfgOverlay,#redeOverlay,#parOverlay,#licOverlay,#senhaOverlay';", 1)
ASP_TEL = [
  ("'<div class=\"tl-ola\">' + ola + (s && s.nome ? ', ' + esc(s.nome.split(' ')[0]) : '') + '</div>'",
   "'<div class=\"tl-ola\"><span>' + ola + (s && s.nome ? ',' : '') + '</span>' + (s && s.nome ? '<b>' + esc(s.nome.split(' ')[0]) + '</b>' : '') + ((window.sigaCargoDe && window.sigaCargoDe(s)) ? '<small>' + esc(window.sigaCargoDe(s)) + '</small>' : '') + '</div>'", 2),
  ("<div class=\"tl-logo\">' + (logo ? '<img src=\"' + esc(logo) + '\" alt=\"\">' : 'SIGA') + '</div>",
   "<div class=\"tl-logo\">' + (logo ? '<img src=\"' + esc(logo) + '\" alt=\"\">' : 'SIGA') + (window.sigaAnoLectivo ? '<span class=\"tl-ano\">' + esc(window.sigaAnoLectivo()) + '</span>' : '') + '</div>", 1),
  ("pd.map(function(e){ return '<div class=\"tl-li\"><div class=\"tl-dt\">",
   "pd.map(function(e){ return '<div class=\"tl-li\"><div class=\"tl-dt' + (/Feriado nacional/.test(String(e.info || '')) ? ' mzf' : '') + '\">", 3)]

def rep(txt, old, new, n, nome):
    c = txt.count(old)
    if c != n: raise SystemExit(f'[{nome}] esperado {n}x, encontrado {c}x: {old[:90]!r}')
    return txt.replace(old, new)

def patch_mod(mid, h):
    for old, new, n in P.get(mid, []): h = rep(h, old, new, n, mid)
    if DIVIDA[0] in h: h = rep(h, DIVIDA[0], DIVIDA[1], 1, mid + ':divida')
    if NIVEL >= 32:
        for old, new, n in P32.get(mid, []): h = rep(h, old, new, n, mid + ':32')
        if NIVEL >= 36:
            for old, new, n in P36.get(mid, []): h = rep(h, old, new, n, mid + ':36')
        if mid == 'inscricao':
            i = h.rfind('</script>'); assert i > 0; h = h[:i] + INSC[INSC.index('\n// ----'):] .replace('</script>', '') + h[i:]
    if mid == 'contabilidade':
        m = re.search(CONTAB_PAG_RE, h, re.S)
        if not m: raise SystemExit('contabilidade: bloco pagamentos não encontrado')
        h = h[:m.start()] + CONTAB_PAG_NEW + h[m.end():]
    if NIVEL >= 37:
        for old, new, n in P37.get(mid, []): h = rep(h, old, new, n, mid + ':37')
    return h

def patch_data(html, did):
    m = re.search(r'(<script id="data-%s" type="text/plain">)(.*?)(</script>)' % did, html, re.S)
    t = m.group(2).strip(); b64 = True
    try: d = base64.b64decode(t).decode('utf8')
    except Exception: d = t; b64 = False
    for old, new, n in P[did]: d = rep(d, old, new, n, did)
    if NIVEL >= 32:
        for old, new, n in P32.get(did, []): d = rep(d, old, new, n, did + ':32')
    if did == 'pagamentos':
        i = d.rfind('</body>'); d = d[:i] + PAG_MIGRA + d[i:]
    nt = base64.b64encode(d.encode('utf8')).decode('ascii') if b64 else d
    return html[:m.start(2)] + nt + html[m.end(2):], d

def pc(root):
    pre_p = os.path.join(root, 'empacotado', 'preload.js'); s = open(pre_p, encoding='utf8').read()
    sp = spans(s); feitos = []
    for mid, lst in sorted(sp.items(), key=lambda kv: -kv[1][0][0]):  # do fim para o início
        a, b = lst[0]; h = dec(s[a:b]); h2 = patch_mod(mid, h)
        if h2 != h: s = s[:a] + enc(h2) + s[b:]; feitos.append(mid)
    for old, new in INICIO:
        e_old = enc(old)
        if s.count(e_old) != 1: raise SystemExit(f'preload inicio: {s.count(e_old)}x {old[:60]!r}')
        s = s.replace(e_old, enc(new))
    for old, new, n in [ASP_IT, ASP_ZONAS, ASP_DIC]:
        e_old = enc(old)
        if s.count(e_old) != n: raise SystemExit(f'preload aspecto: {s.count(e_old)}x {old[:60]!r}')
        s = s.replace(e_old, enc(new))
    if NIVEL >= 33:
        for old, new, n in ROUP33 + AREAS33 + PERFIS33:
            e_old = enc(old)
            if s.count(e_old) != n: raise SystemExit(f'preload 2.1.33: {s.count(e_old)}x {old[:60]!r}')
            s = s.replace(e_old, enc(new))
    open(pre_p, 'w', encoding='utf8').write(s)
    idx_p = os.path.join(root, 'empacotado', 'app', 'index.html'); h = open(idx_p, encoding='utf8').read()
    for did in ['pagamentos', 'financas']: h, _ = patch_data(h, did)
    h = rep(h, '<head>', '<head><script>' + ENGINE.replace('</script', '<\\/script') + '</script><script>' + ASPECTO.replace('</script', '<\\/script') + '</script>' + ''.join('<script>' + js.replace('</script', '<\\/script') + '</script>' for f, js in extras()), 1, 'index head')
    open(idx_p, 'w', encoding='utf8').write(h)
    return feitos

def movel(root):
    feitos = []
    md = os.path.join(root, 'modulos')
    for f in sorted(os.listdir(md)):
        if not f.endswith('.html'): continue
        p = os.path.join(md, f); h = open(p, encoding='utf8').read(); h2 = patch_mod(f[:-5], h)
        if h2 != h: open(p, 'w', encoding='utf8').write(h2); feitos.append(f[:-5])
    for f, (old, new) in [('siga-roupagem.js', INICIO[0]), ('siga-areas.js', INICIO[1]), ('siga-telemovel.js', TELEMOVEL)]:
        p = os.path.join(root, f); t = open(p, encoding='utf8').read(); open(p, 'w', encoding='utf8').write(rep(t, old, new, 1, f))
    for f, lst in [('siga-roupagem.js', [ASP_IT] + (ROUP33 if NIVEL >= 33 else [])), ('siga-areas.js', AREAS33 if NIVEL >= 33 else []), ('siga-perfis.js', PERFIS33 if NIVEL >= 33 else []), ('siga-lingua.js', [ASP_ZONAS, ASP_DIC]), ('siga-telemovel.js', ASP_TEL + (TEL33 if NIVEL >= 33 else []))]:
        p = os.path.join(root, f); t2 = open(p, encoding='utf8').read()
        for old, new, n in lst: t2 = rep(t2, old, new, n, f)
        open(p, 'w', encoding='utf8').write(t2)
    open(os.path.join(root, 'siga-conta.js'), 'w', encoding='utf8').write(ENGINE)
    open(os.path.join(root, 'siga-aspecto.js'), 'w', encoding='utf8').write(ASPECTO)
    for f, js in extras(): open(os.path.join(root, f), 'w', encoding='utf8').write(js)
    p = os.path.join(root, 'index.html'); h = open(p, encoding='utf8').read()
    for did in ['pagamentos', 'financas']: h, _ = patch_data(h, did)
    h = rep(h, '<head>\n', '<head>\n<script src="siga-conta.js"></script>\n<script src="siga-aspecto.js"></script>\n' + ''.join('<script src="' + f + '"></script>\n' for f, js in extras()), 1, 'movel head')
    open(p, 'w', encoding='utf8').write(h)
    return feitos

if __name__ == '__main__':
    tipo, root = sys.argv[1], sys.argv[2]
    print(tipo, (pc if tipo == 'pc' else movel)(root))
