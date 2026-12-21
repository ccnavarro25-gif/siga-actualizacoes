# Patches da versão de teste 2.1.30 (pagamentos e Finanças). Cada entrada: (antigo, novo, vezes)
import os
P = {}
PAG_APROV_JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'pag-aprov.js'), encoding='utf8').read()

# ---------- Pagamentos de Alunos (data-pagamentos) ----------
P['pagamentos'] = [
("function sigaSemMulta(r, mes){",
 """// SIGA 2.1.30: conta do aluno (parcial, adiantado, crédito, preço guardado) — cálculo em siga-conta.js
function sigaSitMes(r, m){ try { return (parent && parent.sigaConta) ? parent.sigaConta(r, state).meses[Number(m)] : null; } catch (e) { return null; } }
function sigaMesOk(r, m, entries){ const s = sigaSitMes(r, m); return s && s.esp > 0 ? s.ok : (entries || []).length > 0; }
function sigaTextoRepartir(rp, valor){ return 'Recebeu ' + Number(valor).toLocaleString() + ' MT de mensalidade.\\n\\nO SIGA reparte assim:\\n' + rp.map(p => '• ' + MONTH_NAMES[p.mes - 1] + ': ' + Number(p.valor).toLocaleString() + ' MT' + (p.precisa && p.valor < p.precisa ? ' (fica a faltar ' + (p.precisa - p.valor).toLocaleString() + ' MT)' : (p.esp && p.precisa < p.esp ? ' (completa o mês)' : ''))).join('\\n') + '\\n\\nOK = repartir pelos meses.  Cancelar = deixar tudo no mês escolhido.'; }
function sigaSemMulta(r, mes){""" .replace("// SIGA 2.1.30: conta do aluno", PAG_APROV_JS + "// SIGA 2.1.30: conta do aluno", 1), 1),
("function pagamentoAtrasado(dataStr, mesAlvo, school) {\n",
 "function pagamentoAtrasado(dataStr, mesAlvo, school) {\n  try { if (parent && parent.sigaAntesDoPrazo && parent.sigaAntesDoPrazo(dataStr, mesAlvo, sigaAno())) return false; } catch (e) {} // pago adiantado: nunca é atraso\n", 1),
("  let paidCount = 0, specialCount = 0, pendingCount = 0, lateCount = 0;",
 "  let paidCount = 0, specialCount = 0, pendingCount = 0, lateCount = 0, parcialCount = 0, adiCount = 0;", 1),
("    let paid, valueLabel, note = '', pillBg, pillColor, rowBg = '', atrasado = false;",
 "    let paid, valueLabel, note = '', pillBg, pillColor, rowBg = '', atrasado = false, sitCls = '';", 1),
("      if (paid) totalCollected += total;\n",
 """      if (paid) totalCollected += total;
      { const _s = hasStatus ? null : sigaSitMes(r, monthVal);
        if (_s && _s.esp > 0) {
          if (_s.estado === 'credito') { paid = true; sitCls = 'adi'; adiCount++; valueLabel = '📅 pago adiantado' + (_s.de ? ' (pago em ' + MONTH_NAMES[_s.de - 1] + ')' : ''); }
          else if (_s.estado === 'parcial') { paid = false; sitCls = 'parcial'; parcialCount++; valueLabel = (total ? total.toLocaleString() + ' MT · ' : '') + 'Parcial · falta ' + _s.falta.toLocaleString() + ' MT' + (_s.credUsado ? ' (' + _s.credUsado.toLocaleString() + ' MT já pagos antes)' : ''); }
          else if (_s.estado === 'semmens') { paid = false; sitCls = 'parcial'; parcialCount++; valueLabel = total.toLocaleString() + ' MT · falta a mensalidade (' + _s.falta.toLocaleString() + ' MT)'; }
          else if (_s.estado === 'pago' && _s.adiantado) { sitCls = 'adi'; adiCount++; valueLabel = total.toLocaleString() + ' MT · 📅 pago adiantado'; }
          else if (_s.estado === 'pago' && _s.credUsado > 0 && _s.pago < _s.esp) { valueLabel = total.toLocaleString() + ' MT + ' + _s.credUsado.toLocaleString() + ' MT de crédito'; }
        } }
      try { if (sigaPendLista().some(p => String(p.rid) === String(r.id) && p.itens.some(n => String(n.mes) === String(monthVal)))) valueLabel += ' · ⏳ por aprovar'; } catch (e) {}
""", 1),
("    // Determine colours\n    if (hasStatus && !paid) {",
 "    // Determine colours\n    if (sitCls === 'parcial' && !hasStatus) {\n      pillBg = 'rgba(245,158,11,.22) !important'; pillColor = '#D97706 !important'; rowBg = '';\n    } else if (sitCls === 'adi' && !atrasado) {\n      pillBg = 'rgba(59,130,246,.20) !important'; pillColor = '#3B82F6 !important'; rowBg = '';\n    } else if (hasStatus && !paid) {", 1),
("""      <div class="stat-value" style="color:#0E9F6E;">${paidCount}</div>
    </div>""", """      <div class="stat-value" style="color:#0E9F6E;">${paidCount}</div>
      ${adiCount ? `<div style="font-size:11px;color:#1D4ED8;margin-top:2px">📅 ${adiCount} pago(s) adiantado</div>` : ''}
    </div>""", 1),
("""      <div class="stat-value" style="color:#E02424;">${pendingCount}</div>
    </div>""", """      <div class="stat-value" style="color:#E02424;">${pendingCount}</div>
      ${parcialCount ? `<div style="font-size:11px;color:#B45309;margin-top:2px">${parcialCount} com pagamento parcial</div>` : ''}
    </div>""", 1),
("""    const entries = (r.payments || {})[monthVal] || [];
    const paid = entries.length > 0;
    const hasStatus = studentHasSpecialStatus(r, monthVal);""",
 """    const entries = (r.payments || {})[monthVal] || [];
    const paid = sigaMesOk(r, monthVal, entries);
    const hasStatus = studentHasSpecialStatus(r, monthVal);""", 1),
("""        if (entries.length > 0) {
          paid++; mensalidade += monthTotal(entries);""", """        if (entries.length > 0) {
          if (sigaMesOk(r, monthFilter, entries)) paid++; mensalidade += monthTotal(entries);""", 1),
("""        } else if (hasSpecial) {
          special++;
        } else {
          previsao += valorEsperadoDoAluno(r);""", """        } else if (sigaMesOk(r, monthFilter, entries)) {
          paid++;
        } else if (hasSpecial) {
          special++;
        } else {
          previsao += valorEsperadoDoAluno(r);""", 1),
("""      if (entries.length > 0) {
        totalPaid++; totalMens += monthTotal(entries);""", """      if (entries.length > 0) {
        if (sigaMesOk(r, monthFilter, entries)) totalPaid++; totalMens += monthTotal(entries);""", 1),
("""      } else if (hasSpecial) {
        totalSpecial++;
      } else {
        totalPrevisao += valorEsperadoDoAluno(r);""", """      } else if (sigaMesOk(r, monthFilter, entries)) {
        totalPaid++;
      } else if (hasSpecial) {
        totalSpecial++;
      } else {
        totalPrevisao += valorEsperadoDoAluno(r);""", 1),
("  r.payments[editingMonth].push(Object.assign({ type, value, date, obs }, meio !== 'Numerário' ? { meio, ref } : {}));",
 """  const _ext = Object.assign(meio !== 'Numerário' ? { meio, ref } : {}, { fin: 1 }), _novos = [];
  let _partes = null;
  if (type === 'Mensalidade') { const _p = sigaMensalidadeDe(r); if (_p > 0) _ext.esp = _p;
    try { if (_p > 0 && value > _p && parent && parent.sigaRepartir) { const _rp = parent.sigaRepartir(r, Number(editingMonth), value, state); if (_rp.length > 1 && confirm(sigaTextoRepartir(_rp, value))) _partes = _rp; } } catch (e) {} }
  if (_partes) _partes.forEach(p => { _novos.push({ mes: p.mes, e: Object.assign({ type, value: p.valor, date, obs: 'Parte de ' + value.toLocaleString() + ' MT pagos de uma vez' }, _ext, p.esp ? { esp: p.esp } : {}) }); });
  else _novos.push({ mes: Number(editingMonth), e: Object.assign({ type, value, date, obs }, _ext) });""", 1),
("  const _multa = type === 'Mensalidade' ? sigaMultaDe(r, value, date, Number(editingMonth)) : 0;",
 "  const _pm = _partes ? _partes.find(p => p.mes === Number(editingMonth)) : null;\n  const _multa = type === 'Mensalidade' && (!_partes || _pm) ? sigaMultaDe(r, _partes ? (_pm.esp || _pm.valor) : value, date, Number(editingMonth)) : 0;", 1),
("    r.payments[editingMonth].push({ type: 'Multa', value: _multa, date, obs: 'Multa por atraso (' + _pctM + '%)' });\n  }\n",
 "    _novos.push({ mes: Number(editingMonth), e: { type: 'Multa', value: _multa, date, obs: 'Multa por atraso (' + _pctM + '%)', fin: 1 } });\n  }\n  const _pend = sigaGuardarNovos(r, _novos, 'Pagamentos');\n", 1),
("  renderMonthEntries();\n  showToast('Lançamento adicionado');\n}",
 "  renderMonthEntries();\n  if (_pend) { try { renderTable(); } catch (e) {} alert('⏳ Pagamento guardado como «por aprovar».\\n\\nSó conta (na grelha, nas Cobranças e nas Finanças) e só se pode passar o recibo depois de alguém com a autorização «Lançar e aprovar pagamentos» o aprovar.'); }\n  else showToast('Lançamento adicionado');\n}", 1),
("  livres.forEach(m => { (r.payments[m] = r.payments[m] || []).push({ type: 'Mensalidade', value: v, date: dt, obs: 'Plano ' + (SIGA_PLANOS[r.plano] || {}).n }); });\n  saveState(); renderMonthEntries(); try { renderTable(); } catch (e) {}\n  showToast(livres.length + ' meses registados');",
 "  const _pend = sigaGuardarNovos(r, livres.map(m => ({ mes: Number(m), e: { type: 'Mensalidade', value: v, date: dt, obs: 'Plano ' + (SIGA_PLANOS[r.plano] || {}).n, esp: v, fin: 1 } })), 'Plano');\n  saveState(); renderMonthEntries(); try { renderTable(); } catch (e) {}\n  if (_pend) alert('⏳ Os ' + livres.length + ' meses ficam «por aprovar». Só contam depois de alguém com a autorização «Lançar e aprovar pagamentos» os aprovar.'); else showToast(livres.length + ' meses registados');", 1),
# só quem tem a autorização altera ou apaga
("function sigaEditarLanc(idx){ sigaEditIdx = idx;", "function sigaEditarLanc(idx){ if (!sigaPodePag(true)) return; sigaEditIdx = idx;", 1),
("function sigaGuardarLanc(idx){\n", "function sigaGuardarLanc(idx){\n  if (!sigaPodePag(true)) return;\n", 1),
("function removeMonthEntry(idx) {\n", "function removeMonthEntry(idx) {\n  if (!sigaPodePag(true)) return;\n", 1),
# pendentes no quadro do mês
("  }).join('');\n}\n\n\nlet sigaEditIdx = null;", "  }).join('') + sigaPendHtml(r, editingMonth);\n}\n\n\nlet sigaEditIdx = null;", 1),
]
# migração do preço guardado (acrescentado no fim do script do módulo)
PAG_MIGRA = """
<script>
/* SIGA 2.1.30: guarda o preço de cada mês já pago (para um aumento não criar dívida nos meses pagos). Só acrescenta o campo «esp»; valores e datas não mudam. */
(function(){ function ok(){ try { if (parent && parent.eval && parent.eval('typeof CONSULTA !== "undefined" && (CONSULTA || BLOQUEADO)')) return false; } catch (e) {} return true; }
  setTimeout(function(){ try { if (!ok() || !state || !state.records) return; var n = 0;
    state.records.forEach(function(r){ var p = 0, pm = r.payments || {}; Object.keys(pm).forEach(function(m){ (pm[m] || []).forEach(function(e){ if (/^mensalidade/i.test(e.type || '') && !(Number(e.esp) > 0)) { if (!p) p = sigaMensalidadeDe(r); if (p > 0) { e.esp = p; n++; } } }); }); });
    if (n) { saveState(); try { renderTable(); } catch (e) {} } } catch (e) {} }, 1500);
  /* pagamentos por aprovar: botão no canto */
  setInterval(function(){ try { sigaPendPilula(); } catch (e) {} }, 2000); setTimeout(function(){ try { sigaPendPilula(); } catch (e) {} }, 800); })();
</script>
"""

# ---------- Cobranças ----------
P['cobrancas'] = [
("  function pago(r, mes){ var e = (r.payments || {})[String(mes)] || []; return e.length > 0; }",
 """  function sitMes(r, mes){ try { return parent.sigaMesSit ? parent.sigaMesSit(r, mes, estado()) : null; } catch (e) { return null; } }
  function pago(r, mes){ var s = sitMes(r, mes); if (s && s.esp > 0) return s.ok; var e = (r.payments || {})[String(mes)] || []; return e.length > 0; }
  function sitTxt(r, mes){ var s = sitMes(r, mes); if (!s || !(s.esp > 0)) return ''; if (s.estado === 'parcial') return '<div style="font-size:12px;color:#b45309;font-weight:600">Parcial · falta ' + mt(s.falta) + '</div>'; if (s.estado === 'semmens') return '<div style="font-size:12px;color:#b45309;font-weight:600">Falta a mensalidade (' + mt(s.falta) + ')</div>'; return ''; }""", 1),
("        return '<tr><td class=\"nome\">' + esc(r.name) + '</td>",
 "        return '<tr><td class=\"nome\">' + esc(r.name) + sitTxt(r, mes) + '</td>", 1),
("    var v = parseFloat(String(C.valor).replace(',', '.'));\n",
 "    var v = parseFloat(String(C.valor).replace(',', '.'));\n    try { var __s = sitMes(r, mes); if (__s && __s.falta > 0) v = __s.falta; } catch (e) {}\n", 1),
("    r.payments[mes].push({type: tipo, value: v, date: data, obs: obs, meio: meio, ref: ref});",
 """    var __esp = 0, __p = null; try { __esp = parent.sigaPrecoAtual ? parent.sigaPrecoAtual(r, o) : 0; } catch (e) {}
    if (tipo === 'Mensalidade' && __esp > 0 && v > __esp && parent.sigaRepartir) { try { var __rp = parent.sigaRepartir(r, +mes, v, o);
      if (__rp.length > 1 && confirm('Recebeu ' + mt(v) + ' de mensalidade (a mensalidade é ' + mt(__esp) + ').\\n\\nO SIGA reparte assim:\\n' + __rp.map(function(p){ return '• ' + MESES[p.mes - 1] + ': ' + mt(p.valor) + (p.precisa && p.valor < p.precisa ? ' (fica a faltar ' + mt(p.precisa - p.valor) + ')' : (p.esp && p.precisa < p.esp ? ' (completa o mês)' : '')); }).join('\\n') + '\\n\\nOK = repartir pelos meses.  Cancelar = deixar tudo em ' + MESES[mes - 1] + '.')) __p = __rp; } catch (e) {} }
    var __novos = [];
    if (__p) __p.forEach(function(p){ __novos.push({mes: +p.mes, e: {type: tipo, value: p.valor, date: data, obs: obs + ' · parte de ' + mt(v), meio: meio, ref: ref, esp: p.esp || __esp, fin: 1}}); });
    else __novos.push({mes: +mes, e: tipo === 'Mensalidade' && __esp > 0 ? {type: tipo, value: v, date: data, obs: obs, meio: meio, ref: ref, esp: __esp, fin: 1} : {type: tipo, value: v, date: data, obs: obs, meio: meio, ref: ref, fin: 1}});
    var __pend = false; if (parent.sigaPagGuardarNovos) __pend = parent.sigaPagGuardarNovos(o, r, __novos, 'Cobranças'); else __novos.forEach(function(n){ (r.payments[n.mes] = r.payments[n.mes] || []).push(n.e); });""", 1),
("    toast('✔ Pagamento registado.');",
 "    if (__pend) { avisoR('aviso', '⏳ Guardado <b>por aprovar</b>: ' + esc(tipo) + ' de ' + MESES[mes - 1] + ' · ' + esc(r.name) + ' · ' + mt(v) + '. Só conta (na grelha, nas Cobranças e nas Finanças) depois de alguém com a autorização «Lançar e aprovar pagamentos» o aprovar em Pagamentos.'); toast('⏳ Guardado por aprovar.'); } else toast('✔ Pagamento registado.');", 1),
("    C.registos.unshift({quando: new Date().toISOString(), id: r.id, nome: r.name, mes: +mes, valor: v, ref: ref, meio: meio, tipo: tipo, data: data});",
 "    C.registos.unshift({quando: new Date().toISOString(), id: r.id, nome: r.name, mes: +mes, valor: v, ref: ref, meio: meio, tipo: tipo, data: data, pend: __pend ? 1 : 0});", 1),
]

# ---------- Inscrição: o pagamento da inscrição entra pelo mesmo canal (e pode ficar por aprovar) ----------
P['inscricao'] = [
("        r.payments[mes] = r.payments[mes] || []; r.payments[mes].push({type: 'Inscrição', value: d.pv, date: S.pad(dt.getDate()) + '.' + S.pad(dt.getMonth() + 1), receiptNum: rn, metodo: d.met}); }",
 "        r.payments = r.payments || {}; var __e = {type: 'Inscrição', value: d.pv, date: S.pad(dt.getDate()) + '.' + S.pad(dt.getMonth() + 1), receiptNum: rn, metodo: d.met, fin: 1}; var __pd = false; try { __pd = parent.sigaPagGuardarNovos ? parent.sigaPagGuardarNovos(pag, r, [{mes: +mes, e: __e}], 'Inscrição') : ((r.payments[mes] = r.payments[mes] || []).push(__e), false); } catch (__x) { (r.payments[mes] = r.payments[mes] || []).push(__e); } if (__pd) setTimeout(function(){ alert('⏳ O pagamento da inscrição ficou «por aprovar». Só conta depois de alguém com a autorização «Lançar e aprovar pagamentos» o aprovar em Pagamentos.'); }, 300); }", 1),
("      if (d && d.pag) { r.payments[mesI] = [{type: d.pag.tipo || 'Inscrição', value: d.pag.valor, date: S.dmy(d.pag.data).slice(0, 5).replace('/', '.'), receiptNum: d.pag.recibo, metodo: d.pag.met, obs: 'Renovação da matrícula ' + N}]; }",
 "      if (d && d.pag) { var __e = {type: d.pag.tipo || 'Inscrição', value: d.pag.valor, date: S.dmy(d.pag.data).slice(0, 5).replace('/', '.'), receiptNum: d.pag.recibo, metodo: d.pag.met, obs: 'Renovação da matrícula ' + N, fin: 1}; try { if (parent.sigaPagGuardarNovos) parent.sigaPagGuardarNovos(pag, r, [{mes: +mesI, e: __e}], 'Renovação'); else r.payments[mesI] = [__e]; } catch (__x) { r.payments[mesI] = [__e]; } }", 1),
("if (it.pag) r.payments[mesI] = [{type: it.pag.tipo || 'Inscrição', value: it.pag.valor, date: S.dmy(it.pag.data).slice(0, 5).replace('/', '.'), receiptNum: it.pag.recibo, metodo: it.pag.met, obs: 'Inscrição ' + N}];",
 "if (it.pag) { var __e = {type: it.pag.tipo || 'Inscrição', value: it.pag.valor, date: S.dmy(it.pag.data).slice(0, 5).replace('/', '.'), receiptNum: it.pag.recibo, metodo: it.pag.met, obs: 'Inscrição ' + N, fin: 1}; try { if (parent.sigaPagGuardarNovos) parent.sigaPagGuardarNovos(pag, r, [{mes: +mesI, e: __e}], 'Inscrição'); else r.payments[mesI] = [__e]; } catch (__x) { r.payments[mesI] = [__e]; } }", 1),
("  function abrirAno(){\n    if (S.soLeitura()) return;\n",
 "  function abrirAno(){\n    if (S.soLeitura()) return;\n    try { var __pa = (S.lerPag() || {}).porAprovar || []; if (__pa.length) { alert('Há ' + __pa.length + ' pagamento(s) por aprovar em Pagamentos.\\n\\nAprove-os ou recuse-os antes de abrir o novo ano lectivo.'); return; } } catch (__x) {}\n", 1),
]

# ---------- S.divida em todos os módulos ----------
DIVIDA = ("    function divida(x, pag){",
          "    function divida(x, pag){ try { if (x && x.r && parent && parent.sigaDivida) { var __d = parent.sigaDivida(x.r, pag); if (__d) return __d; } } catch (__e) {}")

# ---------- Secretaria (Ficha 360º e Extracto) ----------
P['secretaria'] = [
("""    var fim = Math.max(mesAtual, com.length ? Math.max.apply(null, com) : 0);
    for (var m = 1; m <= 12; m++) {""", """    var fim = Math.max(mesAtual, com.length ? Math.max.apply(null, com) : 0);
    var SC = null; try { SC = parent.sigaConta ? parent.sigaConta(r, PAG) : null; } catch (__e) {}
    for (var m = 1; m <= 12; m++) {""", 1),
("""      var esperado = (m >= ini && m <= mesAtual && x.ativo && !st) ? out.mens : 0;
      var falta = esperado && men < esperado ? esperado - men : 0;
      out.meses.push({m: m, men: men, ou: ou, esp: esperado, falta: falta, lista: e, st: st});""",
"""      var _s = SC && SC.meses[m], _ok = _s && _s.esp > 0;
      var esperado = (m >= ini && m <= mesAtual && x.ativo && !st) ? (_ok ? _s.esp : out.mens) : 0;
      var falta = esperado ? (_ok ? _s.falta : (men < esperado ? esperado - men : 0)) : 0;
      if (!esperado && _ok && _s.ok && x.ativo && !st) esperado = _s.esp;
      out.meses.push({m: m, men: men, ou: ou, esp: esperado, falta: falta, lista: e, st: st, ad: !!(_ok && _s.adiantado), cr: !!(_ok && _s.estado === 'credito'), parc: !!(_ok && _s.estado === 'parcial'), de: _ok ? _s.de : 0});""", 1),
("""z.falta ? '<b style="color:#b3261e">Falta ' + S.mt(z.falta) + '</b>' : z.esp ? '<span style="color:#17683c">Pago</span>' : '')""",
 """z.falta ? '<b style="color:#b3261e">' + (z.parc ? 'Parcial · falta ' : 'Falta ') + S.mt(z.falta) + '</b>' : z.cr ? '<span style="color:#1d4ed8">Pago adiantado' + (z.de ? ' (com o que sobrou de ' + S.MESES[z.de - 1] + ')' : '') + '</span>' : z.ad ? '<span style="color:#1d4ed8">Pago adiantado</span>' : z.esp ? '<span style="color:#17683c">Pago</span>' : '')""", 1),
]

# ---------- Contabilidade ----------
P['contabilidade'] = [
("  D.cat = D.cat || {}; D.meio = D.meio || {}; D.man = D.man || []; D.fonte = D.fonte || 'financas'; D.si = D.si || '1.1';",
 """  D.cat = D.cat || {}; D.meio = D.meio || {}; D.man = D.man || []; D.fonte = D.fonte || 'financas'; D.si = D.si || '1.1';
  /* SIGA 2.1.30: contas para mensalidades pagas antes do mês e valores a devolver */
  [['4.6', 'Adiantamentos de encarregados (mensalidades pagas antes do mês)'], ['4.7', 'A devolver a encarregados']].forEach(function(z){ if (!D.plano.some(function(k){ return k.c === z[0]; })) D.plano.push({c: z[0], n: z[1]}); });""", 1),
]
# Pagamentos dos alunos na Contabilidade (SIGA 2.1.30):
#  - fonte «Pagamentos»: como antes, todos os pagamentos do ano (e os novos dos anos anteriores);
#  - fonte «Finanças» (a habitual): os lançamentos antigos vêm das Finanças como antes, e os novos (um só canal, fin: 1) vêm daqui.
CONTAB_PAG_RE = r"    if \(D\.fonte === 'pagamentos'\) \{ var pg = S\.lerPag\(\);.*?o: 'Pagamentos'\}\); \}\); \}\); \}\); \}\n"
CONTAB_PAG_NEW = """    { var __todos = null; try { __todos = parent.sigaPagTodos ? parent.sigaPagTodos(S.lerPag()) : null; } catch (__e) {} if (!__todos) __todos = [S.lerPag()]; var DC = null; try { DC = parent.sigaDataCaixa || null; } catch (__e) {}
      __todos.forEach(function(pg, __k){ if (!pg) return; var anoP = Number(pg.anoLectivo) || new Date().getFullYear(), tudo = D.fonte === 'pagamentos' && __k === 0;
      (pg.records || []).forEach(function(r){ var p = r.payments || {}; Object.keys(p).forEach(function(m){ (p[m] || []).forEach(function(e){
        if (!tudo && !e.fin) return;
        var v = Number(e.value) || 0; if (!(v > 0)) return; var di = DC ? DC(e.date, +m, anoP) : null, d = di ? di.iso : String(e.date || ''); if (!/^\\d{4}-\\d{2}-\\d{2}/.test(d)) return;
        var cat = e.type || 'Mensalidade', cc = catLig(cat, true); if (!cc) { cc = '7.8.9'; SEM['i|' + cat] = 1; }
        var meio = e.meio || e.metodo || e.method || 'Numerário', nm = r.name || '', rc = (e.receipt || e.receiptNum) ? ' · recibo ' + (e.receipt || e.receiptNum) : '', mesIni = anoP + '-' + S.pad(+m) + '-01';
        if (DC && /^mensalidade/i.test(cat) && d < mesIni) {
          L.push({d: d.slice(0, 10), x: cat + ' de ' + MESES[m - 1] + ' · ' + nm + ' (paga adiantada)' + rc, db: meioLig(meio), cr: '4.6', v: v, u: r.school || '', o: 'Pagamentos'});
          if (r.status && /sai|transfer/i.test(r.status) && r.statusMonth && +m >= +r.statusMonth) { var ds = anoP + '-' + S.pad(+r.statusMonth) + '-01'; L.push({d: ds < d ? d.slice(0, 10) : ds, x: 'A devolver: ' + cat + ' de ' + MESES[m - 1] + ' · ' + nm + ' (saiu)', db: '4.6', cr: '4.7', v: v, u: r.school || '', o: 'Pagamentos'}); }
          else L.push({d: mesIni, x: cat + ' de ' + MESES[m - 1] + ' · ' + nm + ' (do adiantamento)', db: '4.6', cr: cc, v: v, u: r.school || '', o: 'Pagamentos'});
        } else L.push({d: d.slice(0, 10), x: cat + ' · ' + nm + rc, db: meioLig(meio), cr: cc, v: v, u: r.school || '', o: 'Pagamentos'});
      }); }); }); }); }
"""

# ---------- Auditoria Financeira ----------
P['auditfin'] = [
("    var fin = S.lerKey('financas', 'escolinha_financas_v1', []) || [], un = unid === '' ? null : S.nomeUnid(+unid);",
 "    var fin = S.lerKey('financas', 'escolinha_financas_v1', []) || [], un = unid === '' ? null : S.nomeUnid(+unid);\n    try { if (parent.sigaFinEfectivo) fin = parent.sigaFinEfectivo(fin, pag); } catch (__e) {}", 1),
]

# ---------- Página inicial (Painel): contagens de mensalidades ----------
INICIO = [
("if (!l.length) { pp++; return; } l.forEach(function(x){ rec += Number(x.value) || 0; });",
 "var __s = null; try { __s = window.sigaMesSit ? window.sigaMesSit(r, m, p) : null; } catch (__e) {} if (__s && __s.esp > 0 ? !__s.ok : !l.length) { pp++; l.forEach(function(x){ rec += Number(x.value) || 0; }); return; } if (!l.length) { ok++; return; } l.forEach(function(x){ rec += Number(x.value) || 0; });"),
("var ok = (ps[m] || []).some(function(x){ return /mensal/i.test(x.type || 'Mensalidade'); }); if (!ok) n++;",
 "var ok = (ps[m] || []).some(function(x){ return /mensal/i.test(x.type || 'Mensalidade'); }); try { var __s = window.sigaMesSit ? window.sigaMesSit(r, m) : null; if (__s && __s.esp > 0) ok = __s.ok; } catch (__e) {} if (!ok) n++;"),
]

# ---------- Finanças (data-financas) ----------
P['financas'] = [
("function carregar() { try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch(e) { items = []; } }\nfunction salvar() { localStorage.setItem(KEY, JSON.stringify(items)); }",
 """function carregar() { try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch(e) { items = []; } sigaFinAuto(); }
function salvar() { localStorage.setItem(KEY, JSON.stringify(items.filter(i => !i.auto))); }
/* SIGA 2.1.30 — um só canal: os pagamentos dos alunos lançados em Pagamentos de Alunos (e Cobranças, Inscrição) a partir desta versão
   entram aqui sozinhos (🔒), no dia em que o dinheiro entrou e na conta da forma de pagamento. Os lançamentos feitos à mão antes ficam como estão. */
function sigaFinAuto(){
  const base = items.filter(i => !i.auto); let v = [];
  try { v = parent.sigaFinVirtuais ? parent.sigaFinVirtuais() : []; } catch(e) { v = []; }
  items = base.concat(v);
}
function sigaFinCanal(){ try { return !!(parent.sigaCanalActivo && parent.sigaCanalActivo()); } catch(e) { return false; } }
function sigaFinFaixa(){
  const n = items.filter(i => i.auto).length; if (!n && !sigaFinCanal()) return "";
  return `<div style="margin:0 0 10px;padding:8px 12px;border-radius:10px;background:#EAF5EE;border:1px solid #BFE0CB;color:#1F4F36;font-size:12.5px">🔒 As mensalidades, inscrições, uniformes e multas registadas em <b>Pagamentos de Alunos</b> entram aqui sozinhas, no dia em que o dinheiro entrou. Para corrigir uma, altere-a lá. Os lançamentos feitos à mão antes desta versão ficam como estavam.</div>`;
}""", 1),
("function renderizar() {\n", "function renderizar() {\n  sigaFinAuto();\n", 1),
("""    c.innerHTML = `<div class="vazio"><p>Nenhum lançamento${mesFiltro!=="todos"?" neste mês":""} ainda.</p><p>Adicione ou importe um Excel.</p></div>`;""",
 """    c.innerHTML = sigaFinFaixa() + `<div class="vazio"><p>Nenhum lançamento${mesFiltro!=="todos"?" neste mês":""} ainda.</p><p>Adicione ou importe um Excel.</p></div>`;""", 1),
("  c.innerHTML = html;\n", "  c.innerHTML = sigaFinFaixa() + html;\n", 1),
("""        <button class="bedit" onclick="abrirEditar('${l.id}')" title="Editar">✏️</button>
        <button class="bdel" onclick="remover('${l.id}')" title="Apagar">✕</button>""",
 """        ${l.auto ? `<span title="Vem dos Pagamentos de Alunos: para corrigir, altere-o lá" style="font-size:14px;cursor:help">🔒</span>` : `<button class="bedit" onclick="abrirEditar('${l.id}')" title="Editar">✏️</button>
        <button class="bdel" onclick="remover('${l.id}')" title="Apagar">✕</button>`}""", 1),
("function remover(id) {\n", "function remover(id) {\n  if (String(id).indexOf('pag-') === 0) { alert('Este lançamento vem dos Pagamentos de Alunos. Altere-o ou apague-o lá.'); return; }\n", 1),
("function abrirEditar(id) {\n", "function abrirEditar(id) {\n  if (String(id).indexOf('pag-') === 0) { alert('Este lançamento vem dos Pagamentos de Alunos. Altere-o lá.'); return; }\n", 1),
("  items.unshift(novo); salvar();", "  if (sigaFinCanal() && parent.sigaFinEhAluno && parent.sigaFinEhAluno(novo)) { mostrarErro('As mensalidades, inscrições, uniformes e multas entram aqui sozinhas. Registe este pagamento em Pagamentos de Alunos (ou nas Cobranças).'); return; }\n  items.unshift(novo); salvar();", 1),
("  const blob = new Blob([JSON.stringify(items, null, 2)], {type: \"application/json\"});", "  const blob = new Blob([JSON.stringify(items.filter(i => !i.auto), null, 2)], {type: \"application/json\"});", 1),
]

# ---------- Painel (Direcção): totais das Finanças com as entradas automáticas ----------
P['painel'] = [
("    var fin = S.lerKey('financas', 'escolinha_financas_v1', []) || [], un = unid === '' ? null : S.nomeUnid(+unid);\n    o.ent = 0;",
 "    var fin = S.lerKey('financas', 'escolinha_financas_v1', []) || [], un = unid === '' ? null : S.nomeUnid(+unid);\n    try { if (parent.sigaFinEfectivo) fin = parent.sigaFinEfectivo(fin, S.lerPag()); } catch (__e) {}\n    o.ent = 0;", 1),
]
