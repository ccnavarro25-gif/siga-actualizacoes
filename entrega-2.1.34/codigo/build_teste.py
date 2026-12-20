import os, sys, json, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import aplicar
B = os.path.dirname(os.path.abspath(__file__))
def run(*a): subprocess.run(a, check=True)
def troca(p, a, b, n=None):
    t = open(p, encoding='utf8').read(); c = t.count(a)
    if c == 0 or (n and c != n): raise SystemExit(f'{p}: {a} {c}x')
    open(p, 'w', encoding='utf8').write(t.replace(a, b))

VER = os.environ.get('SIGA_VER', '2.1.32')
def montar(src, dst, demo, teste):
    if os.path.exists(dst): shutil.rmtree(dst)
    shutil.copytree(src, dst)
    print(aplicar.pc(dst))
    pk = json.load(open(f'{dst}/package.json')); pk['version'] = VER
    if teste: pk['name'] = 'siga-teste'; pk['productName'] = 'SIGA Teste'; pk['description'] = 'SIGA – versão de TESTE ' + VER
    if teste:
        open(f'{dst}/empacotado/teste.js', 'w', encoding='utf8').write("// SIGA Teste: as cópias e os documentos ficam em Documentos/SIGA Teste, à parte do SIGA verdadeiro.\nconst {app} = require('electron'); const path = require('path');\ntry { app.setPath('documents', path.join(app.getPath('documents'), 'SIGA Teste')); } catch (e) {}\nrequire('./main.js');\n")
        pk['main'] = 'empacotado/teste.js'
    json.dump(pk, open(f'{dst}/package.json', 'w'), ensure_ascii=False, indent=2)
    E = f'{dst}/empacotado'
    if teste:
        ip = f'{E}/app/index.html'; h = open(ip, encoding='utf8').read()
        marca = '<script>document.addEventListener("DOMContentLoaded",function(){var b=document.createElement("div");b.textContent="🧪 SIGA ' + VER + ' · versão de TESTE";b.style.cssText="position:fixed;right:14px;top:214px;z-index:99999;background:#B91C1C;color:#fff;font:700 11px Segoe UI,Arial,sans-serif;padding:2px 10px;border-radius:8px;pointer-events:none;opacity:.92";document.body.appendChild(b);});</script>'
        assert h.count('</head>') >= 1; h = h.replace('</head>', marca + '</head>', 1); open(ip, 'w', encoding='utf8').write(h)
    if teste:
        for f in ['pacote.js', 'actualizar.js']:
            t = open(f'{E}/{f}', encoding='utf8').read()
            t = t.replace('SIGA-Demonstracao-pacotes', 'SIGA-Teste-Demonstracao-pacotes').replace('"SIGA-pacotes"', '"SIGA-Teste-pacotes"').replace("'SIGA-pacotes'", "'SIGA-Teste-pacotes'")
            open(f'{E}/{f}', 'w', encoding='utf8').write(t)
            assert 'SIGA-Teste-pacotes' in t and 'SIGA-Teste-Demonstracao-pacotes' in t, f
        if demo: troca(f'{E}/demo.js', 'SIGA-Demonstracao', 'SIGA-Teste-Demonstracao', 1)
    if demo and teste:
        p = f'{E}/demo/dados/sistema.json'; d = json.load(open(p, encoding='utf8'))
        o = json.loads(d['pagamentos']['keys']['pagamentos_escolas_local_v2'])
        base = {'dia': 5, 'multaPct': 10, 'descTri': 3, 'descSem': 5, 'descAnual': 10, 'mesFim': 12}
        o['tarifas'] = {'Unidade Central': dict(base, mens=1500), 'Unidade Jardim': dict(base, mens=1800)}
        d['pagamentos']['keys']['pagamentos_escolas_local_v2'] = json.dumps(o, ensure_ascii=False)
        json.dump(d, open(p, 'w', encoding='utf8'), ensure_ascii=False)

if __name__ == '__main__':
    montar(f'{B}/x_demo', f'{B}/t_demo', True, True)
    montar(f'{B}/x_cli', f'{B}/t_cli', False, True)
