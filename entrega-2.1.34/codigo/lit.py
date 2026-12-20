import re, json, sys
def find_lits(s, key="'html':'"):
    out=[]; i=0
    while True:
        j=s.find(key,i)
        if j<0: break
        a=j+len(key); k=a
        while True:
            c=s[k]
            if c=='\\': k+=2; continue
            if c=="'": break
            k+=1
        out.append((a,k)); i=k+1
    return out
def dec(t):
    o=[];i=0;n=len(t)
    while i<n:
        c=t[i]
        if c!='\\': o.append(c); i+=1; continue
        d=t[i+1]
        if d=='x': o.append(chr(int(t[i+2:i+4],16))); i+=4
        elif d=='u':
            if t[i+2]=='{': e=t.index('}',i); o.append(chr(int(t[i+3:e],16))); i=e+1
            else: o.append(chr(int(t[i+2:i+6],16))); i+=6
        elif d=='n': o.append('\n'); i+=2
        elif d=='t': o.append('\t'); i+=2
        elif d=='r': o.append('\r'); i+=2
        elif d=='0' and not t[i+2:i+3].isdigit(): o.append('\0'); i+=2
        elif d in '\\\'"/`': o.append(d); i+=2
        elif d=='\n': i+=2
        else: o.append(d); i+=2
    return ''.join(o)
def enc(u):
    o=[]
    for c in u:
        if c=='\\': o.append('\\\\')
        elif c=="'": o.append('\\x27')
        elif c=='"': o.append('\\x22')
        elif c==' ': o.append('\\x20')
        elif c=='\n': o.append('\\x0a')
        elif c=='\r': o.append('\\x0d')
        elif c=='\t': o.append('\\x09')
        elif c=='\u2028': o.append('\\u2028')
        elif c=='\u2029': o.append('\\u2029')
        elif ord(c)<32: o.append('\\x%02x'%ord(c))
        else: o.append(c)
    return ''.join(o)
