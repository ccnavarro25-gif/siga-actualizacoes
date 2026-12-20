import subprocess, os, shutil, sys
# uso: build_apk.py VERSAO CODIGO  -> gera SIGA-Teste-VERSAO.apk e SIGA-Teste-VERSAO-sem-SMS.apk
VER = sys.argv[1] if len(sys.argv) > 1 else '2.1.30'; COD = sys.argv[2] if len(sys.argv) > 2 else '70'
A='/home/user/apk'; SRC='/home/user/siga-actualizacoes/telemovel/mz.ccm.siga-2.1.29.apk'; D=A+'/dec'
shutil.rmtree(D, ignore_errors=True)
subprocess.run(['java','-jar','/tmp/apktool.jar','d','-f','-o',D,SRC],check=True,capture_output=True)
subprocess.run(['python3','/home/user/build/aplicar.py','movel',D+'/assets/www'],check=True)
def rep(p,a,b,n=1):
    s=open(p,encoding='utf8').read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w',encoding='utf8').write(s.replace(a,b))
M=D+'/AndroidManifest.xml'
rep(M,'android:label="SIGA"','android:label="SIGA Teste"')
rep(M,'android:authorities="mz.ccm.siga.ficheiros"','android:authorities="mz.ccm.siga.teste.ficheiros"')
rep(D+'/smali/mz/ccm/siga/Fornecedor.smali','"mz.ccm.siga.ficheiros"','"mz.ccm.siga.teste.ficheiros"')
rep(D+'/smali/mz/ccm/siga/Actualizar.smali','/main/versao-android.json','/main/versao-android-TESTE-sem-actualizacoes.json',2)
rep(D+'/apktool.yml','renameManifestPackage: null','renameManifestPackage: mz.ccm.siga.teste')
rep(D+'/apktool.yml','versionCode: 69','versionCode: '+COD); rep(D+'/apktool.yml','versionName: 2.1.29','versionName: '+VER+'-teste')
marca='<script>document.addEventListener("DOMContentLoaded",function(){var b=document.createElement("div");b.textContent="🧪 SIGA '+VER+' · versão de TESTE";b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);top:2px;z-index:99999;background:#B91C1C;color:#fff;font:700 11px Segoe UI,Arial,sans-serif;padding:2px 10px;border-radius:8px;pointer-events:none;opacity:.92";document.body.appendChild(b);});</script>'
rep(D+'/assets/www/index.html','</head>',marca+'</head>')
def montar(nome):
    u=A+'/u.apk'; al=A+'/al.apk'; out=A+'/'+nome
    for f in (u, al, out):
        if os.path.exists(f): os.remove(f)
    subprocess.run(['java','-jar','/tmp/apktool.jar','b',D,'-o',u],check=True,capture_output=True)
    subprocess.run(['zipalign','-p','-f','4',u,al],check=True)
    subprocess.run(['apksigner','sign','--key',A+'/chave/chave.pk8','--cert',A+'/chave/cert.der','--v1-signing-enabled','true','--v2-signing-enabled','true','--v3-signing-enabled','true','--out',out,al],check=True)
    r=subprocess.run(['apksigner','verify','-v',out],capture_output=True,text=True).stdout
    print(nome, [l for l in r.splitlines() if 'Verif' in l or l=='Verifies'][:5])
    os.remove(u); os.remove(al)
montar('SIGA-Teste-'+VER+'.apk')
# variante sem SMS (como a «semsms» dos clientes): só tira as duas autorizações de SMS
rep(M,'    <uses-permission android:name="android.permission.READ_SMS"/>\n','')
rep(M,'    <uses-permission android:name="android.permission.SEND_SMS"/>\n','')
montar('SIGA-Teste-'+VER+'-sem-SMS.apk')
