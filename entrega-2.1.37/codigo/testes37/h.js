// Harness: corre módulos do SIGA (rh, contabilidade, auditfin, financas) em jsdom, com dados fictícios partilhados
const {JSDOM}=require('jsdom'), fs=require('fs');
const B='/home/user/b37';
class Store{ constructor(){this.m=new Map();} getItem(k){return this.m.has(k)?this.m.get(k):null;} setItem(k,v){this.m.set(k,String(v));} removeItem(k){this.m.delete(k);} key(i){return [...this.m.keys()][i];} get length(){return this.m.size;} clear(){this.m.clear();} }
function mkParent(liveData){
  const p=new JSDOM('<!DOCTYPE html><html><body></body></html>',{runScripts:'outside-only'}); const w=p.window;
  w.liveData=liveData; w.CONSULTA=false; w.BLOQUEADO=false; w.marcarNaoSalvo=()=>{}; w.__aud=[]; w.sigaAuditar=(m,t)=>w.__aud.push(m+': '+t);
  w.addEventListener('message',e=>{ const m=e.data; if(m&&m.source==='cf-module'&&m.type==='DATA_CHANGED'){ liveData[m.module]=liveData[m.module]||{keys:{}}; liveData[m.module].keys=liveData[m.module].keys||{}; liveData[m.module].keys[m.key]=m.value; } });
  w.eval(fs.readFileSync(B+'/e/codigo/src/siga-conta.js','utf8'));
  return w;
}
function abrir(ver, mid, parent, store){
  let html;
  if (mid==='financas'){ const s=fs.readFileSync(`${B}/t${ver}_demo/empacotado/app/index.html`,'utf8'); const m=/<script id="data-financas" type="text\/plain">(.*?)<\/script>/s.exec(s); html=Buffer.from(m[1].trim(),'base64').toString('utf8'); }
  else html=fs.readFileSync(`${B}/m${ver}/${mid}.html`,'utf8');
  const errs=[];
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://siga.local/'+mid,
    beforeParse(w){ Object.defineProperty(w,'localStorage',{value:store,configurable:true}); Object.defineProperty(w,'parent',{value:parent,configurable:true});
      w.confirm=()=>true; w.alert=(t)=>errs.push('alert: '+t); w.print=()=>{}; w.open=()=>null; w.scrollTo=()=>{};
      w.addEventListener('error',e=>errs.push('erro: '+(e.message||e.error)));
      w.HTMLCanvasElement.prototype.getContext=()=>null; }});
  dom.errs=errs; return dom;
}
module.exports={Store,mkParent,abrir};
