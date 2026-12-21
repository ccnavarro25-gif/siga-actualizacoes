const {Store,mkParent,abrir}=require('./h.js');
const fs=require('fs');
function dados(){
  const store=new Store(), live={};
  const keyset=(mod,k,v)=>{ live[mod]=live[mod]||{keys:{}}; live[mod].keys[k]=JSON.stringify(v); store.setItem(k,JSON.stringify(v)); };
  keyset('fichas_vol','fichas_voluntarios_v1',[{id:1,nome:'Ana Teste',funcao:'Educadora',setor:'Unidade Central',faltas:[]},{id:2,nome:'Beto Teste',funcao:'Guarda',setor:'Unidade Central',faltas:[]},{id:3,nome:'Carla Teste',funcao:'Directora',setor:'Unidade Jardim',faltas:[]}]);
  keyset('rh','rh_v1',{p:{f1:{base:20000,st:1500,irps:1200},f2:{base:15000},f3:{base:30000,sa:2000,irps:3500}},extra:[],fol:{},cfg:{inssT:3,inssE:4,dias:30,fer:22}});
  keyset('financas','escolinha_financas_v1',[{id:'m1',tipo:'ingresso',descricao:'Mensalidade',categoria:'Mensalidade',conta:'Caixa',escola:'',valor:150000,data:'2026-11-05'},{id:'m2',tipo:'ingresso',descricao:'Mensalidade',categoria:'Mensalidade',conta:'Caixa',escola:'',valor:150000,data:'2026-12-05'}]);
  keyset('pagamentos','pagamentos_escolas_local_v2',{anoLectivo:2026,records:[],tarifas:{},schoolNames:['Unidade Central','Unidade Jardim']});
  keyset('contabilidade','contabilidade_v1',{man:[{id:'x1',d:'2026-10-01',x:'Imposto antigo lançado à mão na conta 4.4',db:'6.8',cr:'4.4',v:500,u:''}]});
  live.__config={orgName:'Escola Fictícia',escolas:['Unidade Central','Unidade Jardim']};
  return {store,live,P:mkParent(live)};
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function txt(el){ return el ? el.textContent.replace(/\s+/g,' ').trim() : '(nada)'; }
async function rhRegistar(ctx, ver, mes){
  const dom=abrir(ver,'rh',ctx.P,ctx.store); await sleep(300); const d=dom.window.document;
  d.querySelector('.aba[data-p="fol"]').click(); const m=d.getElementById('sMes'); m.value=mes; m.dispatchEvent(new dom.window.Event('change'));
  d.getElementById('sFin').click(); await sleep(80);
  if (dom.errs.length) console.log('ERROS rh', ver, dom.errs);
  return dom;
}
function fin(ctx){ return JSON.parse(ctx.store.getItem('escolinha_financas_v1')); }
async function obr(ctx, ver, acc){ const dom=abrir(ver,'rh',ctx.P,ctx.store); await sleep(300); const d=dom.window.document; d.getElementById('oAno').value='2026'; d.querySelector('.aba[data-p="obr"]').click(); await sleep(20);
  if (acc) for (const [sel] of acc) { const b=d.querySelector(sel); if(!b) console.log('sem botão',sel); else b.click(); await sleep(60); }
  if (dom.errs.length) console.log('ERROS obr', dom.errs); return dom; }
async function contab(ctx, ver, de, ate){
  const dom=abrir(ver,'contabilidade',ctx.P,ctx.store); await sleep(300); const d=dom.window.document, W=dom.window;
  const set=(id,v)=>{ d.getElementById(id).value=String(v); d.getElementById(id).dispatchEvent(new W.Event('change')); };
  set('fAno','2026'); set('fDe',de); set('fAte',ate);
  const out={};
  for (const p of ['res','bal','dr','dia']) { d.querySelector('.aba[data-p="'+p+'"]').click(); await sleep(10); }
  out.ver=txt(d.getElementById('ver')); out.ori=txt(d.getElementById('ori'));
  const rows=[...d.querySelectorAll('#bal tr')].map(r=>[...r.cells].map(c=>c.textContent.replace(/\s+/g,' ').trim()).join(' | '));
  out.bal=rows; out.dr=[...d.querySelectorAll('#dr tr')].map(r=>[...r.cells].map(c=>c.textContent.replace(/\s+/g,' ').trim()).join(' | '));
  out.dia=[...d.querySelectorAll('#dia tr')].map(r=>[...r.cells].slice(0,6).map(c=>c.textContent.replace(/\s+/g,' ').trim()).join(' | '));
  out.balNota=txt(d.querySelector('#bal .nota'));
  if (dom.errs.length) console.log('ERROS contab', ver, dom.errs);
  return out;
}
async function auditfin(ctx, ver){ const dom=abrir(ver,'auditfin',ctx.P,ctx.store); await sleep(400); const d=dom.window.document;
  const al=[...d.querySelectorAll('#aVer .al')].map(e=>txt(e)); const conf=[...d.querySelectorAll('#aVer table tr')].map(r=>txt(r)).filter(t=>/Folha|salários|Salário/i.test(t));
  if (dom.errs.length) console.log('ERROS auditfin', dom.errs); return {al,conf}; }
module.exports={dados,rhRegistar,fin,obr,contab,auditfin,sleep,txt};
