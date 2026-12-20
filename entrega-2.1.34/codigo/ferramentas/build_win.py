import os, shutil, subprocess, sys
# uso: build_win.py VERSAO  -> zips Windows prontos a abrir (Electron 33.4.11 oficial + app.asar de teste)
VER = sys.argv[1]; W = '/home/user/win'; E = W + '/dl/e'; OUT = f'/mnt/project-files/siga-teste-{VER}/windows'
os.makedirs(OUT, exist_ok=True)
for asar, pasta in [(f'/mnt/project-files/siga-teste-{VER}/computador/os-seus-dados/app.asar', 'SIGA Teste'),
                    (f'/mnt/project-files/siga-teste-{VER}/computador/demonstracao/app.asar', 'SIGA Teste Demonstracao')]:
    st = W + '/stage'; shutil.rmtree(st, ignore_errors=True); d = os.path.join(st, pasta); shutil.copytree(E, d)
    os.remove(d + '/electron.exe'); os.remove(d + '/resources/default_app.asar')
    subprocess.run(['node', W + '/tools/exe.mjs', E + '/electron.exe', d + f'/{pasta}.exe', W + '/siga.ico', pasta, VER], check=True, capture_output=True)
    shutil.copyfile(asar, d + '/resources/app.asar')
    z = os.path.join(OUT, pasta.replace(' ', '-') + f'-{VER}-Windows.zip')
    if os.path.exists(z): os.remove(z)
    subprocess.run(['zip', '-q', '-r', '-9', z, pasta], cwd=st, check=True)
    print(z, os.path.getsize(z))
shutil.rmtree(W + '/stage', ignore_errors=True)
