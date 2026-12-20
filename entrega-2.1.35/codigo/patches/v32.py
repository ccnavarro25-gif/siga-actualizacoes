# 2.1.32 (teste) — Configurações › Preços, multas e descontos; M-Pesa reconhece o que o valor paga.
P32 = {}

P32['pagamentos'] = [
 ("function sigaMensalidadeBase(r){ if (!r) return 0; const t = sigaTar(r.school); const v = Number(r.categoria === 'Explicação' ? t.expl : t.mens); return v > 0 ? v : 0; }",
  "function sigaMensalidadeBase(r){ if (!r) return 0; const t = sigaTar(r.school); const pc = r.categoria !== 'Explicação' && r.classe && t.porClasse ? Number((t.porClasse[String(r.classe).trim()] || {}).mens) || 0 : 0; if (pc > 0) return pc; const v = Number(r.categoria === 'Explicação' ? t.expl : t.mens); return v > 0 ? v : 0; }", 1),
 ("function renderSchools() {\n",
  "function renderSchools() {\n  try { if (parent && parent.sigaPrecosResumoHtml) { document.getElementById('schoolsList').innerHTML = parent.sigaPrecosResumoHtml(state); return; } } catch (e) {}\n", 1),
]

QUE = r"""
  // ---------- 2.1.32: o que este valor paga (mensalidade + outros valores da classe do aluno) ----------
  var QUE = null;
  function queAluno(){ var o = estado(), id = $('rEst').value, r = null; if (!o || !id) return null; (o.records || []).forEach(function(x){ if (String(x.id) === String(id)) r = x; }); return r ? {o: o, r: r} : null; }
  function queItens(r, mes, o){
    var l = [], s = sitMes(r, mes);
    if (s && s.falta > 0) l.push({k: 'mens', titulo: 'Mensalidade de ' + MESES[mes - 1], tipo: 'Mensalidade', valor: Math.round(s.falta)});
    var outs = []; try { outs = parent.sigaOutrosDe ? parent.sigaOutrosDe(r, o) : []; } catch (e) {}
    outs.forEach(function(x){
      var pago = 0, t = String(x.titulo).trim().toLowerCase();
      Object.keys(r.payments || {}).forEach(function(m){ (r.payments[m] || []).forEach(function(e){ if (String(e.type || '').trim().toLowerCase() === t && (x.quando !== 'mes' || +m === +mes)) pago += Number(e.value) || 0; }); });
      var f = Math.round(x.valor - pago); if (f > 0) l.push({k: 'o', titulo: x.titulo, tipo: x.titulo, valor: f, cl: r.classe || ''});
    });
    return l;
  }
  function queSubconj(l, v){
    var melhor = null, n = Math.min(l.length, 12);
    for (var m = 1; m < (1 << n); m++) { var s = 0, sel = []; for (var i = 0; i < n; i++) if (m & (1 << i)) { s += l[i].valor; sel.push(l[i]); }
      if (Math.abs(s - v) < 0.5) { var temM = sel.some(function(x){ return x.k === 'mens'; }); var p = (temM ? 1000 : 0) - sel.length; if (!melhor || p > melhor.p) melhor = {p: p, sel: sel}; } }
    return melhor ? melhor.sel : null;
  }
  function queTipos(o){ var sel = $('rTipo'), ja = [].map.call(sel.options, function(op){ return op.value || op.textContent; }), t = (o && o.tarifas) || {};
    Object.keys(t).forEach(function(k){ (t[k].outros || []).forEach(function(x){ if (x && x.titulo && x.ligado !== false && ja.indexOf(x.titulo) < 0) { var op = document.createElement('option'); op.textContent = x.titulo; sel.appendChild(op); ja.push(x.titulo); } }); }); }
  function queDesenhar(){
    var cx = $('rQue'); if (!cx) { cx = document.createElement('div'); cx.id = 'rQue'; $('rAviso').parentNode.insertBefore(cx, $('rAviso').nextSibling); }
    QUE = null; cx.innerHTML = '';
    var a = queAluno(), v = numero($('rValor').value), mes = +$('rMes').value; if (a) queTipos(a.o);
    if (!a || !v || !(v > 0) || !mes || $('rTipo').value !== 'Mensalidade') return;
    var l = queItens(a.r, mes, a.o); if (!l.length) return;
    var so = l.filter(function(x){ return x.k === 'mens'; })[0];
    if (so && Math.abs(so.valor - v) < 0.5) return;   /* paga só a mensalidade: segue como sempre */
    var sel = queSubconj(l, v), pn = String(a.r.name || '').split(' ')[0];
    if (sel && !(sel.length === 1 && sel[0].k === 'mens')) {
      QUE = {modo: 'itens', l: sel, v: v};
      cx.innerHTML = '<div class="ok" style="border:1.5px solid #1e9e5a;border-radius:12px;padding:10px 12px;margin:8px 0"><b>🔎 O que este valor paga</b>' +
        sel.map(function(x, i){ return '<label style="display:flex;align-items:center;gap:8px;margin-top:6px;font-weight:600"><input type="checkbox" data-qi="' + i + '" checked style="width:auto"> ' + esc(x.titulo) + (x.k === 'o' && x.cl ? ' <span style="font-weight:400;opacity:.8">(classe ' + esc(x.cl) + ')</span>' : '') + '<span style="margin-left:auto">' + mt(x.valor) + '</span></label>'; }).join('') +
        '<div style="display:flex;margin-top:6px;border-top:1px solid rgba(0,0,0,.12);padding-top:6px"><span>Total</span><b style="margin-left:auto">' + mt(v) + '</b></div><div style="font-size:12.5px;margin-top:4px">' + mt(v) + ' = ' + sel.map(function(x){ return x.k === 'mens' ? 'mensalidade' : esc(x.titulo).toLowerCase(); }).join(' + ') + ' de ' + esc(pn) + '. Pode tirar o visto de uma linha se não for isso. Confirme antes de registar.</div></div>';
      return;
    }
    QUE = {modo: 'nao'};
    var resumo = l.map(function(x){ return (x.k === 'mens' ? 'Mensalidade' : esc(x.titulo)) + ' ' + mt(x.valor).replace(' MT', ''); }).join(' · ');
    var outrosB = l.filter(function(x){ return x.k === 'o'; }).map(function(x){ return '<option>' + esc(x.tipo) + '</option>'; }).join('');
    cx.innerHTML = '<div class="aviso" style="border-radius:12px;padding:10px 12px;margin:8px 0"><b>⚠ ' + mt(v) + ' não é igual a nenhum valor de ' + esc(pn) + '</b><div style="margin-top:3px">' + resumo + '. Escolha o que é:</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><button type="button" class="btn sec" data-qn="parte" style="padding:6px 12px">Parte da mensalidade de ' + MESES[mes - 1] + '</button><button type="button" class="btn sec" data-qn="adi" style="padding:6px 12px">Adiantamento</button>' +
      (outrosB ? '<select id="rQueOutro" style="width:auto"><option value="">Outro valor… (escolher)</option>' + outrosB + '</select>' : '') + '</div>' +
      (so ? '<div style="font-size:12.5px;margin-top:6px">Se for parte da mensalidade, o mês fica <b>Parcial · falta ' + mt(Math.max(0, so.valor - v)) + '</b> na grelha, nas Cobranças e nos Pendentes.</div>' : '') + '</div>';
  }
  function queEscolha(ev){
    var b = ev.target.closest('[data-qn]'), cx = $('rQue');
    if (b && b.getAttribute('data-qn') === 'parte') { QUE = null; $('rTipo').value = 'Mensalidade'; cx.innerHTML = '<div class="ok" style="margin:8px 0">✔ Fica como parte da mensalidade de ' + MESES[$('rMes').value - 1] + '. Confirme e registe.</div>'; return; }
    if (b && b.getAttribute('data-qn') === 'adi') { var a = queAluno(), m0 = +$('rMes').value, alvo = 0; if (a) for (var m = m0 + 1; m <= 12 && !alvo; m++) { var s = sitMes(a.r, m); if (!s || s.falta > 0) alvo = m; }
      QUE = null; if (alvo) $('rMes').value = String(alvo); cx.innerHTML = '<div class="ok" style="margin:8px 0">✔ Fica como adiantamento da mensalidade de ' + MESES[(alvo || m0) - 1] + '. Confirme e registe.</div>'; return; }
  }
  function queOutro(ev){ if (ev.target.id !== 'rQueOutro' || !ev.target.value) return; var t = ev.target.value; QUE = null; $('rTipo').value = t; $('rQue').innerHTML = '<div class="ok" style="margin:8px 0">✔ Fica registado como <b>' + esc(t) + '</b>. Confirme e registe.</div>'; }
  function queRegistar(){
    if (!QUE || QUE.modo !== 'itens') return false;
    if (soLeitura()) { avisoR('aviso', 'O SIGA está em modo de leitura (consulta ou licença): não é possível registar.'); return true; }
    var sel = QUE.l.filter(function(x, i){ var c = document.querySelector('#rQue [data-qi="' + i + '"]'); return c && c.checked; });
    var v = numero($('rValor').value), soma = sel.reduce(function(s, x){ return s + x.valor; }, 0);
    if (!sel.length) { QUE = null; $('rQue').innerHTML = ''; return false; }
    if (Math.abs(soma - v) >= 0.5) { avisoR('aviso', 'A soma das linhas marcadas (' + mt(soma) + ') não é igual ao valor recebido (' + mt(v) + '). Marque as linhas certas, ou tire todos os vistos para registar o valor como antes.'); return true; }
    var a = queAluno(); if (!a) { avisoR('aviso', 'Escolha o aluno.'); return true; }
    var mes = $('rMes').value, ref = $('rRef').value.trim(), data = $('rData').value.trim(), meio = $('rMeio').value;
    if (data && !/^\d{1,2}-\d{1,2}$/.test(data)) { avisoR('aviso', 'A data deve ser dia-mês, por exemplo 27-10.'); return true; }
    if (ref && C.registos.some(function(x){ return x.ref && x.ref.toUpperCase() === ref.toUpperCase(); })) { if (!confirm('A referência ' + ref + ' já foi registada antes. Registar outra vez?')) return true; }
    var ld = hub('typeof liveData !== "undefined" ? liveData : null'), o = a.o, r = a.r; if (!ld) { avisoR('aviso', 'Não foi possível ler o módulo Pagamentos.'); return true; }
    var obs = meio + (ref ? ' ref ' + ref : '') + (sel.length > 1 ? ' · parte de ' + mt(v) : ''), esp = 0; try { esp = parent.sigaPrecoAtual ? parent.sigaPrecoAtual(r, o) : 0; } catch (e) {}
    var novos = sel.map(function(x){ var e = {type: x.tipo, value: x.valor, date: data, obs: obs, meio: meio, ref: ref, fin: 1}; if (x.k === 'mens' && esp > 0) e.esp = esp; return {mes: +mes, e: e}; });
    r.payments = r.payments || {};
    var pend = false; if (parent.sigaPagGuardarNovos) pend = parent.sigaPagGuardarNovos(o, r, novos, 'Cobranças'); else novos.forEach(function(n){ (r.payments[n.mes] = r.payments[n.mes] || []).push(n.e); });
    ld.pagamentos.keys.pagamentos_escolas_local_v2 = JSON.stringify(o);
    try { parent.marcarNaoSalvo(); } catch (e) { try { parent.eval('marcarNaoSalvo()'); } catch (x) {} }
    sel.forEach(function(x){ C.registos.unshift({quando: new Date().toISOString(), id: r.id, nome: r.name, mes: +mes, valor: x.valor, ref: ref, meio: meio, tipo: x.tipo, data: data, pend: pend ? 1 : 0}); });
    if (C.registos.length > 2000) C.registos.length = 2000;
    guardar();
    var txt = sel.map(function(x){ return esc(x.titulo) + ' ' + mt(x.valor); }).join(' + ');
    if (pend) { avisoR('aviso', '⏳ Guardado <b>por aprovar</b>: ' + txt + ' · ' + esc(r.name) + '. Só conta depois de alguém com a autorização «Lançar e aprovar pagamentos» o aprovar em Pagamentos.'); toast('⏳ Guardado por aprovar.'); }
    else { avisoR('ok', '✔ Registado: ' + txt + ' · ' + esc(r.name) + (ref ? ' · ref ' + esc(ref) : '') + '. Já aparece no módulo Pagamentos.'); toast('✔ Pagamento registado.'); }
    ['sms', 'rValor', 'rRef'].forEach(function(i){ $(i).value = ''; }); $('ext').innerHTML = ''; QUE = null; $('rQue').innerHTML = '';
    return true;
  }
  function queLigar(){ var f = function(){ setTimeout(function(){ try { queDesenhar(); } catch (e) {} }, 0); };
    $('sms').addEventListener('input', f); $('rEst').addEventListener('change', f); $('rMes').addEventListener('change', f); $('rTipo').addEventListener('change', f); $('rValor').addEventListener('input', f);
    $('rAviso').addEventListener('click', f); document.addEventListener('click', function(ev){ if (ev.target.closest && ev.target.closest('#rQue')) queEscolha(ev); }); document.addEventListener('change', queOutro);
    $('limpar').addEventListener('click', function(){ QUE = null; if ($('rQue')) $('rQue').innerHTML = ''; }); }
  queLigar();

  // ---------- registar no módulo Pagamentos ----------"""

P32['cobrancas'] = [
 ("\n  // ---------- registar no módulo Pagamentos ----------", QUE, 1),
 ("  $('registar').onclick = function(){\n", "  $('registar').onclick = function(){\n    if (queRegistar()) return;\n", 1),
]

INSC = r"""
// ---------- 2.1.32: inscrição com o valor da classe (Ferramentas › Preços, multas e descontos) ----------
(function(){
  function v(){ try { var o = parent.sigaContaLerPag ? parent.sigaContaLerPag() : null, u = (document.getElementById('iUnid') || {}).value || '', c = (document.getElementById('iClasse') || {}).value || ''; return parent.sigaInscricaoDe ? parent.sigaInscricaoDe(o, u, c) : 0; } catch (e) { return 0; } }
  function encher(){ var p = document.getElementById('pVal'); if (!p) return; var x = v(); if (!p.value || p.__auto) { if (x > 0) { p.value = x; p.__auto = true; } else if (p.__auto) { p.value = ''; } } p.placeholder = x > 0 ? 'Inscrição desta classe: ' + x + ' MT' : '0'; }
  document.addEventListener('input', function(e){ if (e.target && e.target.id === 'pVal') e.target.__auto = false; if (e.target && (e.target.id === 'iClasse')) encher(); });
  document.addEventListener('change', function(e){ if (e.target && (e.target.id === 'iUnid' || e.target.id === 'iClasse')) encher(); });
})();
</script>"""
P32['inscricao'] = []   # o bloco INSC entra antes do último </script> (ver aplicar.py)
