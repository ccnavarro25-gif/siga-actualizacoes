/* SIGA — conta do aluno (pagamentos parciais, adiantados, crédito, preço guardado). Versão de teste 2.1.30. */
(function (W) {
  if (W.sigaConta) return;
  var MC = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  var PLANOS = {mensal: {m: 1, k: ''}, trimestral: {m: 3, k: 'descTri'}, semestral: {m: 6, k: 'descSem'}, anual: {m: 12, k: 'descAnual'}};
  function familia(r){ if (r.familia) return 'f:' + String(r.familia).toLowerCase().trim(); var t = String(r.phone || ((r.encarregados || [])[0] || {}).telefone || '').replace(/\D/g, ''); return t.length >= 9 ? 't:' + t.slice(-9) : ''; }
  function ativo(r){ var s = r.status || ''; return s !== 'Saiu' && s !== 'Transferida' && s !== 'Transferido'; }
  function irmaos(r, recs){ var f = familia(r); if (!f) return [r]; return recs.filter(function(x){ return x === r || (ativo(x) && familia(x) === f && x.categoria !== 'Explicação'); }).sort(function(a, b){ return (a.id || 0) - (b.id || 0); }); }
  function descontos(r, recs, tar){
    var t = (tar || {})[r.school] || {}, o = {irmao: 0, ordem: 1, plano: 0, bolsa: 0, total: 0};
    if (ativo(r) && r.categoria !== 'Explicação') { var l = irmaos(r, recs || []); o.ordem = l.indexOf(r) + 1; }
    if (o.ordem === 2) o.irmao = Number(t.irmao2) || 0; else if (o.ordem >= 3) o.irmao = Number(t.irmao3 || t.irmao2) || 0;
    var p = PLANOS[r.plano]; if (p && p.k) o.plano = Number(t[p.k]) || 0;
    o.bolsa = Number(r.bolsaPct) || 0; o.total = Math.max(0, Math.min(100, o.irmao + o.plano + o.bolsa)); return o;
  }
  function precoAtual(r, pag){ var t = ((pag && pag.tarifas) || {})[r.school] || {}, pc = r.categoria !== 'Explicação' && r.classe && t.porClasse ? Number((t.porClasse[String(r.classe).trim()] || {}).mens) || 0 : 0, b = pc > 0 ? pc : (Number(r.categoria === 'Explicação' ? t.expl : t.mens) || 0); if (!(b > 0)) return 0; return Math.round(b * (100 - descontos(r, (pag && pag.records) || [], pag && pag.tarifas).total) / 100); }
  function ehMens(e){ return /^mensalidade/i.test(String((e && e.type) || '')); }
  var cacheS = null, cacheO = null;
  function lerPag(){
    var s = null;
    try { var ld = (0, eval)('typeof liveData !== "undefined" ? liveData : null'); s = ld && ld.pagamentos && ld.pagamentos.keys && ld.pagamentos.keys.pagamentos_escolas_local_v2; } catch (e) {}
    if (s == null) { try { s = W.localStorage.getItem('pagamentos_escolas_local_v2'); } catch (e) {} }
    if (typeof s !== 'string') return (s && typeof s === 'object') ? s : null;
    if (s === cacheS) return cacheO; cacheS = s; try { cacheO = JSON.parse(s); } catch (e) { cacheO = null; } return cacheO;
  }
  function anoDe(pag){ var a = Number(pag && pag.anoLectivo); return a > 1990 ? a : new Date().getFullYear(); }
  // Data do dinheiro: «AAAA-MM-DD», «DD-MM-AAAA», «DD.MM.AA», «DD-MM», «DD.MM». Sem ano: o do ano lectivo; se assim ficasse mais de 6 meses DEPOIS do mês pago, é do ano anterior (pago adiantado).
  function dataDe(str, mesRef, ano){
    str = String(str || '').trim(); if (!str) return null; var y, m, d, x;
    if ((x = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(str))) { y = +x[1]; m = +x[2]; d = +x[3]; }
    else if ((x = /^(\d{1,2})[-.\/](\d{1,2})(?:[-.\/](\d{2,4}))?/.exec(str))) { d = +x[1]; m = +x[2]; if (x[3]) { y = +x[3]; if (y < 100) y += 2000; } }
    else return null;
    if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
    if (!y) { y = ano; if (mesRef && (m - mesRef) > 6) y = ano - 1; }
    var pad = function(n){ return (n < 10 ? '0' : '') + n; };
    return {y: y, m: m, d: d, iso: y + '-' + pad(m) + '-' + pad(d), t: Date.UTC(y, m - 1, d)};
  }
  // Pago antes do prazo: antes do dia 20 do mês anterior ao mês pago.
  function antesDoPrazo(str, mesRef, ano){ var i = dataDe(str, mesRef, ano); if (!i || !mesRef) return false; return i.t < Date.UTC(ano, mesRef - 2, 20); }
  function especial(r, m){ return !!(r.status && r.statusMonth && Number(m) >= Number(r.statusMonth)); }
  function conta(r, pag){
    pag = pag || lerPag() || {records: [], tarifas: {}};
    var ano = anoDe(pag), pm = (r && r.payments) || {}, preco = precoAtual(r, pag), hoje = new Date();
    var mesAtual = hoje.getFullYear() > ano ? 12 : (hoje.getFullYear() < ano ? 0 : hoje.getMonth() + 1);
    var com = Object.keys(pm).map(Number).filter(function(m){ return (pm[m] || []).length; }), ini = com.length ? Math.min.apply(null, com) : 13;
    var out = {meses: [null], credito: 0, divida: 0, mesesDivida: [], preco: preco, ini: ini, ano: ano}, cred = 0, deOnde = 0;
    for (var m = 1; m <= 12; m++) {
      var l = pm[m] || [], ms = l.filter(ehMens), pago = 0, outros = 0, espG = 0;
      ms.forEach(function(e){ pago += Number(e.value) || 0; var g = Number(e.esp); if (g > espG) espG = g; });
      l.forEach(function(e){ if (!ehMens(e)) outros += Number(e.value) || 0; });
      var o = {m: m, pago: pago, outros: outros, entradas: l.length, esp: 0, falta: 0, credUsado: 0, estado: '', ok: false, adiantado: false, devido: false, de: 0};
      if (especial(r, m)) { o.estado = 'estado'; o.ok = true; out.meses.push(o); continue; }
      var esp = espG > 0 ? espG : preco; o.esp = esp;
      if (!(esp > 0)) { o.estado = l.length ? 'pago' : 'vazio'; o.ok = l.length > 0; out.meses.push(o); continue; }
      if (m < ini) { o.estado = 'vazio'; out.meses.push(o); continue; }
      var disp = pago + cred;
      if (pago === 0 && cred >= esp) { o.estado = 'credito'; o.ok = true; o.credUsado = esp; cred -= esp; o.adiantado = true; o.de = deOnde; }
      else if (disp >= esp) { o.estado = 'pago'; o.ok = true; o.credUsado = Math.max(0, esp - pago); cred = disp - esp; }
      else if (disp > 0) { o.estado = 'parcial'; o.falta = esp - disp; o.credUsado = cred; cred = 0; }
      else { o.estado = l.length ? 'semmens' : 'vazio'; o.falta = esp; }
      if (o.estado === 'pago' && ms.length && ms.every(function(e){ return e.date && antesDoPrazo(e.date, m, ano); })) o.adiantado = true;
      if (pago > esp && cred > 0) deOnde = m;
      o.devido = m <= mesAtual && !o.ok;
      if (o.devido) { out.divida += o.falta; out.mesesDivida.push(MC[m - 1]); }
      out.meses.push(o);
    }
    out.credito = cred; return out;
  }
  function mesSit(r, mes, pag){ var c = conta(r, pag); return c.meses[Number(mes)] || null; }
  // Para S.divida dos módulos: {v, m:['Jan',…]} só até ao mês corrente.
  function divida(r, pag){ if (!r) return {v: 0, m: []}; var c = conta(r, pag); if (!(c.preco > 0) && !c.meses.some(function(o){ return o && o.esp > 0; })) return null; return {v: c.divida, m: c.mesesDivida.slice(), credito: c.credito}; }
  // Reparte um valor de mensalidade: do mês mais antigo em dívida (até ao mês escolhido) para os seguintes.
  function repartir(r, mesEscolhido, valor, pag){
    var c = conta(r, pag), resto = Number(valor) || 0, partes = [], m0 = Number(mesEscolhido);
    for (var k = Math.max(1, c.ini); k < m0; k++) { var o = c.meses[k]; if (o && o.esp > 0 && !o.ok && o.estado !== 'estado') { m0 = k; break; } }
    for (var m = m0; m <= 12 && resto > 0; m++) {
      var x = c.meses[m]; if (!x || x.estado === 'estado') continue;
      var precisa = x.esp > 0 ? (x.ok ? 0 : (x.estado === 'parcial' || x.estado === 'semmens' || x.estado === 'vazio' ? (x.falta || x.esp) : x.esp)) : 0;
      if (m === Number(mesEscolhido) && !(x.esp > 0)) precisa = resto;
      if (!(precisa > 0)) continue;
      var v = Math.min(resto, precisa); partes.push({mes: m, valor: v, esp: x.esp, precisa: precisa}); resto -= v;
    }
    if (resto > 0) { if (partes.length) partes[partes.length - 1].valor += resto; else partes.push({mes: Number(mesEscolhido), valor: resto, esp: c.preco, precisa: c.preco}); }
    return partes;
  }
  // ---------- Um só canal: os pagamentos lançados a partir desta versão (fin: 1) entram sozinhos nas Finanças ----------
  var CAT_AL = {'mensalidade': 1, 'inscrição': 1, 'inscricao': 1, 'matrícula': 1, 'matricula': 1, 'uniforme': 1, 'multa': 1};
  function LD(){ try { return (0, eval)('typeof liveData !== "undefined" ? liveData : null'); } catch (e) { return null; } }
  var cacheA = {};
  function lerArquivos(){
    var out = [], ld = LD(), k = ld && ld.pagamentos && ld.pagamentos.keys; if (!k) return out;
    Object.keys(k).forEach(function(n){ var x = /^pagamentos_arquivo_(\d{4})$/.exec(n); if (!x) return; var v = k[n], o = null;
      if (typeof v === 'string') { if (cacheA[n] && cacheA[n].s === v) o = cacheA[n].o; else { try { o = JSON.parse(v); } catch (e) { o = null; } cacheA[n] = {s: v, o: o}; } } else o = v;
      if (o && o.records) { if (!(Number(o.anoLectivo) > 1990)) o.anoLectivo = +x[1]; out.push(o); } });
    return out;
  }
  function pagTodos(pg){ var c = pg || lerPag(), l = lerArquivos(); if (c) { var ac = anoDe(c); l = l.filter(function(o){ return anoDe(o) !== ac; }); l.unshift(c); } return l; }
  function finEhAluno(i){ return !!(i && i.tipo === 'ingresso' && CAT_AL[String(i.categoria || '').trim().toLowerCase()]); }
  function finEscola(pg, r){ var x = /^Escola (\d+)$/.exec(r.school || ''); return x ? ((pg.schoolNames || [])[+x[1] - 1] || r.school) : (r.school || ''); }
  function meioDe(e){ return (e && (e.meio || e.metodo || e.method)) || 'Numerário'; }
  // Conta das Finanças para cada forma de pagamento (no recinto ou por telemóvel)
  function finConta(meio){ var m = String(meio || '').trim(); if (!m || /^numer|^dinheiro|^cash/i.test(m)) return 'Caixa'; if (/m-?pesa/i.test(m)) return 'M-Pesa'; if (/e-?mola/i.test(m)) return 'E-mola'; if (/transf|banc/i.test(m)) return 'Banco (transferência)'; if (/pos|cart/i.test(m)) return 'Banco (POS / cartão)'; return m; }
  var MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  function finVirtuais(pg){
    var out = [];
    pagTodos(pg).forEach(function(P){ var ano = anoDe(P);
      (P.records || []).forEach(function(r){ var p = r.payments || {}; Object.keys(p).forEach(function(m){ (p[m] || []).forEach(function(e, k){
        if (!e || !e.fin) return; var v = Number(e.value) || 0; if (!(v > 0)) return; var di = dataDe(e.date, +m, ano); if (!di) return;
        var adi = ehMens(e) && di.iso < ano + '-' + (m < 10 ? '0' : '') + m + '-01';
        out.push({id: 'pag-' + ano + '-' + r.id + '-' + m + '-' + k, auto: true, tipo: 'ingresso', descricao: (e.type || 'Mensalidade') + ' · ' + (r.name || ''), categoria: e.type || 'Mensalidade',
          obs: (r.name || '') + ' · ' + MESES[m - 1] + ' ' + ano + (adi ? ' (pago adiantado)' : '') + (e.ref ? ' · ref ' + e.ref : '') + (e.receiptNum ? ' · recibo ' + e.receiptNum : ''), conta: finConta(meioDe(e)), meio: meioDe(e), escola: finEscola(P, r), valor: v, data: di.iso, categoriaAluno: ''});
      }); }); });
    });
    return out;
  }
  function finEfectivo(stored, pg){ stored = Array.isArray(stored) ? stored : []; return stored.filter(function(i){ return !i.auto; }).concat(finVirtuais(pg)); }
  // Há lançamentos dos alunos feitos pelo canal único? (a partir daí as Finanças deixam de aceitar mensalidades à mão)
  function canalActivo(pg){ return pagTodos(pg).some(function(P){ return (P.records || []).some(function(r){ var p = r.payments || {}; return Object.keys(p).some(function(m){ return (p[m] || []).some(function(e){ return e && e.fin; }); }); }); }); }
  W.sigaFinEhAluno = finEhAluno; W.sigaFinVirtuais = finVirtuais; W.sigaFinEfectivo = finEfectivo; W.sigaFinConta = finConta; W.sigaPagTodos = pagTodos; W.sigaPagMeio = meioDe; W.sigaCanalActivo = canalActivo;

  // ---------- Lançar e aprovar pagamentos (autorização dada pelo administrador em Utilizadores) ----------
  function sessao(){ try { return (0, eval)('typeof SESSAO !== "undefined" ? SESSAO : null'); } catch (e) { return null; } }
  function usuarios(){ var ld = LD(); return ld && ld.__usuarios && Array.isArray(ld.__usuarios.lista) ? ld.__usuarios.lista : []; }
  // A regra só fica ligada quando o administrador dá a autorização a pelo menos uma pessoa (até lá, tudo funciona como antes).
  function regraActiva(){ return usuarios().some(function(u){ return u && u.aprovaPag && u.ativo !== false; }); }
  function quem(){ var s = sessao(); return s ? {id: s.id || '', nome: s.nome || s.utilizador || ''} : {id: '', nome: ''}; }
  function podeLancar(){ var s = sessao(); if (!s || !regraActiva()) return true; var u = usuarios().filter(function(x){ return x.id === s.id; })[0]; return !!(u && u.aprovaPag && u.ativo !== false); }
  function guardarNovos(pag, r, novos, origem){
    var q = quem(); r.payments = r.payments || {};
    if (podeLancar()) { novos.forEach(function(n){ var e = n.e; if (q.nome) e.lancou = q.nome; (r.payments[n.mes] = r.payments[n.mes] || []).push(e); }); return false; }
    pag.porAprovar = Array.isArray(pag.porAprovar) ? pag.porAprovar : [];
    pag.porAprovar.push({id: 'pa' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), rid: r.id, aluno: r.name || '', origem: origem || '', lancou: q, em: new Date().toISOString(), itens: novos});
    Object.keys(r.payments).forEach(function(m){ if (Array.isArray(r.payments[m]) && !r.payments[m].length) delete r.payments[m]; });
    return true;
  }
  W.sigaPagRegraActiva = regraActiva; W.sigaPagPodeLancar = podeLancar; W.sigaPagQuem = quem; W.sigaPagGuardarNovos = guardarNovos;
  // Caixa «Lançar e aprovar pagamentos» no formulário de Utilizadores (só o administrador abre este formulário)
  function montarUtil(){
    var pap = document.getElementById('usrPapel'); if (!pap || document.getElementById('usrAprovPag')) return;
    var box = document.getElementById('usrModsBox'), d = document.createElement('div'); d.id = 'usrAprovPagBox'; d.style.cssText = 'margin:10px 0 4px';
    d.innerHTML = '<label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer;font-weight:normal"><input type="checkbox" id="usrAprovPag" style="margin-top:3px;width:auto"><span><b>💰 Lançar e aprovar pagamentos</b><br><span style="font-size:12px;opacity:.8">Os pagamentos que esta pessoa lança contam logo, e é ela quem aprova os que outras pessoas deixam «por aprovar».</span></span></label>';
    var ref = box || pap; ref.parentNode.insertBefore(d, ref.nextSibling);
    if (typeof W.usrAbrirForm === 'function' && !W.usrAbrirForm.__siga) { var o1 = W.usrAbrirForm; W.usrAbrirForm = function(u){ var x = o1.apply(this, arguments); try { document.getElementById('usrAprovPag').checked = !!(u && u.aprovaPag); } catch (e) {} return x; }; W.usrAbrirForm.__siga = 1; }
    var bg = document.getElementById('usrGuardar'); if (bg) bg.addEventListener('click', function(){ var c = document.getElementById('usrAprovPag'), u = document.getElementById('usrUser'); W.__sigaAprovPend = {v: !!(c && c.checked), u: String((u && u.value) || '').trim().toLowerCase()}; }, true);
    if (typeof W.gravarUsuarios === 'function' && !W.gravarUsuarios.__siga) { var o2 = W.gravarUsuarios; W.gravarUsuarios = function(){ var p = W.__sigaAprovPend; W.__sigaAprovPend = null;
      if (p && p.u) usuarios().forEach(function(x){ if (String(x.utilizador || '').trim().toLowerCase() === p.u) { if (p.v) x.aprovaPag = true; else delete x.aprovaPag; } });
      return o2.apply(this, arguments); }; W.gravarUsuarios.__siga = 1; }
  }
  if (W.document) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(montarUtil, 0); }); else setTimeout(montarUtil, 0); W.addEventListener('load', function(){ setTimeout(montarUtil, 500); }); }
  W.sigaConta = conta; W.sigaMesSit = mesSit; W.sigaDivida = divida; W.sigaRepartir = repartir;
  W.sigaDataCaixa = dataDe; W.sigaAntesDoPrazo = antesDoPrazo; W.sigaPrecoAtual = precoAtual; W.sigaContaLerPag = lerPag;
  W.sigaContaMeses = MC;
})(window);
