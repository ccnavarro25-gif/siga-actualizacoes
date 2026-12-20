import os as _os; _B = _os.path.dirname(_os.path.abspath(__file__))
import sys, re, os; sys.path.insert(0,_B + '')
from lit import dec, enc
KEY='siga-modulo\\x22\\x20content=\\x27{\\x22id\\x22:\\x22'
def spans(s):
    out={}; i=0
    while True:
        p=s.find(KEY,i)
        if p<0: break
        a=s.rfind("'",0,p)+1; b=s.find("'",p)
        mid=re.match(r'[a-z_0-9]+', s[p+len(KEY):]).group(0)
        out.setdefault(mid,[]).append((a,b)); i=b+1
    return out
