#!/usr/bin/env python3
"""SIGA 2.1.36 — construir os pacotes de PRODUÇÃO a partir dos pacotes 2.1.29 publicados.

Uso:  python3 construir_producao.py REPO SAIDA
  REPO  = pasta do repositório ccnavarro25-gif/siga-actualizacoes (precisa dos ficheiros 2.1.29)
  SAIDA = pasta onde ficam os pacotes novos

Precisa: python3, node + npx (@electron/asar), java + apktool.jar (variável APKTOOL), zipalign (Android build-tools).
NÃO assina nada: os APK saem alinhados e SEM assinatura (assinar com a chave da CCM, ver LEIA-ME),
e os versao*.json têm de ser assinados com a chave Ed25519 da CCM, como nas versões anteriores.
"""
import os, sys, json, shutil, subprocess, hashlib
AQUI = os.path.dirname(os.path.abspath(__file__))
os.environ['SIGA_NIVEL'] = '36'
sys.path.insert(0, AQUI)
import aplicar
VER, COD, VER_DONO, COD_DONO = '2.1.36', 76, '1.9.33', 63
REPO, OUT = sys.argv[1], sys.argv[2]
APKTOOL = os.environ.get('APKTOOL', 'apktool.jar')
os.makedirs(OUT + '/computador', exist_ok=True); os.makedirs(OUT + '/telemovel', exist_ok=True)
TMP = OUT + '/_tmp'; shutil.rmtree(TMP, ignore_errors=True); os.makedirs(TMP)
def run(*a, **k): subprocess.run(a, check=True, **k)
def asar(cmd, a, b):
    m = os.environ.get('ASAR_MJS')  # opcional: node asar.mjs x|p (ferramentas/asar.mjs)
    if m: run('node', m, {'extract': 'x', 'pack': 'p'}[cmd], a, b)
    else: run('npx', '--yes', '@electron/asar', cmd, a, b)
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

# ---------- computador: pacote dos clientes e pacote da demonstração
for nome in ['SIGA-pacote', 'SIGA-Demonstracao-pacote']:
    src = f'{REPO}/computador/{nome}-2.1.29.asar'; d = f'{TMP}/{nome}'
    asar('extract', src, d)
    print(nome, aplicar.pc(d))
    pk = json.load(open(f'{d}/package.json')); pk['version'] = VER
    json.dump(pk, open(f'{d}/package.json', 'w'), ensure_ascii=False, indent=2)
    out = f'{OUT}/computador/{nome}-{VER}.asar'
    asar('pack', d, out)
    print(out, os.path.getsize(out), sha(out))

# ---------- telemóvel: mz.ccm.siga, semsms e Dono (o mesmo www; só muda o manifesto)
def rep(p, a, b):
    s = open(p, encoding='utf8').read(); assert s.count(a) == 1, (p, a); open(p, 'w', encoding='utf8').write(s.replace(a, b))
for src, dst, ver, cod in [('mz.ccm.siga-2.1.29.apk', f'mz.ccm.siga-{VER}', VER, COD),
                           ('mz.ccm.siga-semsms-2.1.29.apk', f'mz.ccm.siga-semsms-{VER}', VER, COD),
                           ('mz.ccm.siga.dono-1.9.32.apk', f'mz.ccm.siga.dono-{VER_DONO}', VER_DONO, COD_DONO)]:
    d = f'{TMP}/{dst}'
    run('java', '-jar', APKTOOL, 'd', '-f', '-o', d, f'{REPO}/telemovel/{src}', capture_output=True)
    run(sys.executable, f'{AQUI}/aplicar.py', 'movel', f'{d}/assets/www')
    y = f'{d}/apktool.yml'; t = open(y, encoding='utf8').read()
    import re
    t = re.sub(r'versionCode: \d+', f'versionCode: {cod}', t); t = re.sub(r'versionName: [\d.]+', f'versionName: {ver}', t)
    open(y, 'w', encoding='utf8').write(t)
    u = f'{TMP}/{dst}-u.apk'; out = f'{OUT}/telemovel/{dst}-SEM-ASSINATURA.apk'
    run('java', '-jar', APKTOOL, 'b', d, '-o', u, capture_output=True)
    run('zipalign', '-p', '-f', '4', u, out)
    print(out, os.path.getsize(out))
shutil.rmtree(TMP, ignore_errors=True)
print('Pronto. Falta: assinar os 3 APK com a chave da CCM e assinar os versao*.json (ver LEIA-ME).')
