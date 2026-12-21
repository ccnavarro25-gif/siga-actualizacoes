import os as _os; _B = _os.path.dirname(_os.path.abspath(__file__))
import sys, re, base64, subprocess, os, tempfile
sys.path.insert(0,_B + '')
from lit import dec
from mods import spans
root=sys.argv[1]; bad=0
s=open(f'{root}/empacotado/preload.js',encoding='utf8').read()
r=subprocess.run(['node','--check',f'{root}/empacotado/preload.js'],capture_output=True,text=True); print('preload', r.returncode, r.stderr[:300])
def chk_html(nome,h):
    global bad
    for i,m in enumerate(re.finditer(r'<script(?![^>]*src=)(?![^>]*type="(?:text/plain|application/json|application/ld\+json|text/template)")[^>]*>(.*?)</script>',h,re.S)):
        js=m.group(1)
        if not js.strip(): continue
        f=tempfile.mktemp(suffix='.js'); open(f,'w',encoding='utf8').write(js)
        r=subprocess.run(['node','--check',f],capture_output=True,text=True)
        if r.returncode: bad+=1; print('ERRO',nome,i,r.stderr[:600])
        os.remove(f)
for mid,lst in spans(s).items():
    a,b=lst[0]; chk_html(mid,dec(s[a:b]))
h=open(f'{root}/empacotado/app/index.html',encoding='utf8').read()
for did in ['pagamentos','financas']:
    m=re.search(r'<script id="data-%s" type="text/plain">(.*?)</script>'%did,h,re.S); d=base64.b64decode(m.group(1).strip()).decode('utf8'); chk_html(did,d)
chk_html('index',h)
print('erros',bad)
