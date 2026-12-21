# SIGA 2.1.37 — salários: a folha do RH passa a registar o bruto como gasto com pessoal, o IRPS retido e o INSS
# (trabalhador e instituição) como dívidas ao Estado até serem pagos, e o líquido como dívida ao pessoal.
# As folhas registadas antes ficam como estavam (só a categoria «INSS» ganha conta própria nos Gastos com o pessoal).
import os
P37 = {}

# ---------------------------------------------------------------- RH (folha, impostos e INSS)
RH_SFIN_OLD = """  $('sFin').onclick = function(){
    var mes = $('sMes').value, f = folha(mes); if (f.lancada && !confirm('Esta folha já foi registada em Finanças. Registar de novo?')) return;
    var l = pessoas().filter(function(x){ return x.c.base || f.linhas[x.id]; }); if (!l.length) return;
    var conta = ''; var fin = S.lerKey('financas', 'escolinha_financas_v1', []) || [];
    var contas = {}; fin.forEach(function(i){ if (i.conta) contas[i.conta] = 1; }); var cs = Object.keys(contas); conta = cs[0] || 'Numerário';
    var hoje = S.hojeISO(), d = mes + '-' + (hoje.slice(0, 7) === mes ? hoje.slice(8) : '28');
    if (!confirm('Registar ' + l.length + ' salários (líquido) de ' + nomeMes(mes) + ' como saídas em Finanças, na conta "' + conta + '", com a data ' + S.dmy(d) + '?\\nDepois pode mudar a conta de cada lançamento em Finanças.')) return;
    l.forEach(function(x){ var ln = linhaDe(x, mes, f); if (ln.liq > 0) fin.push({id: Date.now() + '-' + S.uid(), tipo: 'fixa', descricao: 'Salário — ' + x.nome, categoria: 'Salário', obs: 'Folha ' + nomeMes(mes), conta: conta, escola: x.setor || '', valor: ln.liq, data: d, categoriaAluno: ''}); });
    var T = l.reduce(function(a, x){ var ln = linhaDe(x, mes, f); return a + ln.inss + ln.inssE; }, 0);
    if (T) fin.push({id: Date.now() + '-' + S.uid(), tipo: 'fixa', descricao: 'INSS — ' + nomeMes(mes), categoria: 'INSS', obs: 'Folha ' + nomeMes(mes), conta: conta, escola: '', valor: T, data: d, categoriaAluno: ''});
    try { var L0 = S.L(); L0.financas = L0.financas || {keys: {}}; L0.financas.keys = L0.financas.keys || {}; var v = JSON.stringify(fin); L0.financas.keys.escolinha_financas_v1 = v; try { localStorage.setItem('escolinha_financas_v1', v); } catch(e) {} try { parent.marcarNaoSalvo(); } catch(e) { S.hub('marcarNaoSalvo()'); } f.lancada = true; gravar(); desenharFol(); S.auditar('financas', 'Salários de ' + nomeMes(mes) + ' registados a partir do RH (' + l.length + ' pessoas)'); S.toast('Registado em Finanças.'); }
    catch(e) { S.toast('Não foi possível registar em Finanças.'); }
  };
"""
RH_SFIN_NEW = """  /* SIGA 2.1.37 — salários: o líquido sai das Finanças no dia da folha; o IRPS retido e o INSS (trabalhador e instituição)
     ficam «a entregar» e só saem das Finanças quando se marca «Pago» em Impostos e INSS. A Contabilidade lê a folha registada
     (f.reg37) e lança o bruto em Gastos com o pessoal e as dívidas ao Estado e ao pessoal. Folhas registadas antes ficam como estavam. */
  function finLer37(){ return S.lerKey('financas', 'escolinha_financas_v1', []) || []; }
  function finGravar37(fin){ var L0 = S.L(); L0.financas = L0.financas || {keys: {}}; L0.financas.keys = L0.financas.keys || {}; var v = JSON.stringify(fin); L0.financas.keys.escolinha_financas_v1 = v; try { localStorage.setItem('escolinha_financas_v1', v); } catch(e) {} try { parent.marcarNaoSalvo(); } catch(e) { S.hub('marcarNaoSalvo()'); } }
  function tot37(g){ var t = {liq: 0, irps: 0, inss: 0, inssE: 0, desc: 0, n: 0}; ((g && g.linhas) || []).forEach(function(z){ t.n++; t.liq += Math.max(0, n(z.liq)); t.irps += n(z.irps); t.inss += n(z.inss); t.inssE += n(z.inssE); t.desc += n(z.desc); }); return t; }
  function seguinte37(mes){ var y = +mes.slice(0, 4), m = +mes.slice(5, 7) + 1; if (m > 12) { m = 1; y++; } return y + '-' + S.pad(m); }
  $('sFin').onclick = function(){
    var mes = $('sMes').value, f = folha(mes); if (f.lancada && !confirm('Esta folha já foi registada em Finanças. Registar de novo?' + (f.reg37 ? '\\nOs salários deste mês lançados antes pelo RH são substituídos pelos novos.' : '\\nFoi registada pela forma antiga: os lançamentos dessa altura ficam em Finanças.'))) return;
    var l = pessoas().filter(function(x){ return x.c.base || f.linhas[x.id]; }); if (!l.length) return;
    var fin = finLer37(), conta = f.reg37 && f.reg37.conta ? f.reg37.conta : '';
    if (!conta) { var contas = {}; fin.forEach(function(i){ if (i.conta) contas[i.conta] = 1; }); var cs = Object.keys(contas); conta = cs[0] || 'Numerário'; }
    var hoje = S.hojeISO(), d = mes + '-' + (hoje.slice(0, 7) === mes ? hoje.slice(8) : '28'), pz = seguinte37(mes);
    var linhas = l.map(function(x){ var ln = linhaDe(x, mes, f); return {id: x.id, nome: x.nome, setor: x.setor || '', liq: n(ln.liq), irps: n(ln.irps), inss: n(ln.inss), inssE: n(ln.inssE), desc: n(ln.emp) + n(ln.out)}; }), T = tot37({linhas: linhas});
    if (!confirm('Registar a folha de ' + nomeMes(mes) + ' em Finanças, na conta "' + conta + '", com a data ' + S.dmy(d) + '?\\n\\n• Salários líquidos (saem agora): ' + S.mt(T.liq) + ' — ' + l.length + ' pessoa(s)\\n• IRPS retido (a entregar às Finanças até ' + S.dmy(pz + '-20') + '): ' + S.mt(T.irps) + '\\n• INSS ' + D.cfg.inssT + '% + ' + D.cfg.inssE + '% (a entregar ao INSS até ' + S.dmy(pz + '-10') + '): ' + S.mt(T.inss + T.inssE) + '\\n\\nO IRPS e o INSS só saem das Finanças quando marcar «Pago» em Impostos e INSS.\\nDepois pode mudar a conta de cada lançamento em Finanças.')) return;
    if (f.reg37) fin = fin.filter(function(i){ return !(i.rh37 === mes && i.categoria === 'Salário'); });
    linhas.forEach(function(z){ if (z.liq > 0) fin.push({id: Date.now() + '-' + S.uid(), tipo: 'fixa', descricao: 'Salário — ' + z.nome, categoria: 'Salário', obs: 'Folha ' + nomeMes(mes) + ' · líquido', conta: conta, escola: z.setor, valor: z.liq, data: d, categoriaAluno: '', rh37: mes}); });
    try { finGravar37(fin); f.reg37 = {d: d, conta: conta, em: hoje, linhas: linhas}; f.lancada = true; gravar(); desenharFol(); S.auditar('financas', 'Salários de ' + nomeMes(mes) + ' registados a partir do RH (' + l.length + ' pessoas; IRPS ' + S.mt(T.irps) + ' e INSS ' + S.mt(T.inss + T.inssE) + ' a entregar)'); S.toast('Registado em Finanças.'); }
    catch(e) { S.toast('Não foi possível registar em Finanças.'); }
  };
"""
P37['rh'] = [
  (RH_SFIN_OLD, RH_SFIN_NEW, 1),
  ("D.obr.ispcPago = D.obr.ispcPago || {}; D.obr.vol =", "D.obr.ispcPago = D.obr.ispcPago || {}; D.obr.irpsPago = D.obr.irpsPago || {}; D.obr.vol =", 1),
  ("""    <div class="card tw"><h2>ISPC — imposto da instituição, de 3 em 3 meses</h2>""",
   """    <div class="card tw"><h2>IRPS retido aos trabalhadores — todos os meses</h2><div id="oIrps"></div>
      <div class="dica">O IRPS descontado nos salários é para entregar às Finanças até ao dia 20 do mês seguinte. O valor de cada pessoa vem do contrato ou da Folha de salários. Quando a folha é registada em Finanças, o IRPS e o INSS ficam «a entregar» e só saem das Finanças quando marcar <b>Pago</b>.</div></div>
    <div class="card tw"><h2>ISPC — imposto da instituição, de 3 em 3 meses</h2>""", 1),
  ("    if (!o.on) { $('oIspc')",
   """    var lr37 = [], TR37 = 0; for (var m37 = 1; m37 <= 12; m37++) { var mes37 = ano + '-' + S.pad(m37); if (mes37 > hoje.slice(0, 7)) break; var R37 = irpsMes37(mes37); if (!R37.v) continue;
      var lim37 = seguinte37(mes37) + '-20', pg37 = o.irpsPago[mes37]; TR37 += R37.v;
      lr37.push('<tr><td><b>' + MESES_N[m37 - 1] + '</b>' + (R37.prov ? ' <span class="pill">provisório</span>' : '') + '</td><td class="n">' + R37.n + '</td><td class="n"><b>' + S.mt(R37.v) + '</b></td><td>' + S.dmy(lim37) + ' ' + (pg37 || !conta(lim37) ? '' : prazoTxt(lim37)) + '</td><td style="white-space:nowrap">' + (pg37 ? '<span class="pill p-ok">✔ Pago ' + S.dmy(pg37) + '</span> <button class="btn sec mini so-edit" data-rp="' + mes37 + '">desfazer</button>' : '<button class="btn mini so-edit" data-rp="' + mes37 + '">Marcar pago</button>') + '</td></tr>');
      if (!pg37 && conta(lim37) && diasAte(lim37) <= 10) al.push((diasAte(lim37) < 0 ? '⚠️ IRPS de <b>' + MESES_N[m37 - 1] + '</b> em atraso: ' : '⏳ IRPS de <b>' + MESES_N[m37 - 1] + '</b>: ') + S.mt(R37.v) + ' — entregar até ' + S.dmy(lim37) + '.'); }
    if ($('oIrps')) $('oIrps').innerHTML = lr37.length ? '<table class="t"><tr><th>Mês</th><th class="n">Pessoas</th><th class="n">IRPS retido</th><th>Entregar até</th><th></th></tr>' + lr37.join('') + '<tr class="tot"><td colspan="2">Total do ano</td><td class="n">' + S.mt(TR37) + '</td><td colspan="2"></td></tr></table>' : '<div class="vazio">Sem IRPS retido neste ano. O IRPS de cada pessoa escreve-se no contrato ou na Folha de salários.</div>';
    if (!o.on) { $('oIspc')""", 1),
  ("  function prazoTxt(iso){",
   """  function irpsMes37(mes){ var f = D.fol[mes]; if (f && f.reg37) { var t = tot37(f.reg37), c = f.reg37.linhas.filter(function(z){ return n(z.irps); }).length; return {v: t.irps, n: c, prov: false}; }
    var l = pessoas().filter(function(x){ return x.c.base || (f && f.linhas[x.id]); }), R = {v: 0, n: 0, prov: !(f && f.fechada)};
    l.forEach(function(x){ var sv = f && f.linhas[x.id], ln = sv ? (f.fechada ? sv : calc(JSON.parse(JSON.stringify(sv)))) : linhaDe(x, mes, {linhas: {}}); if (n(ln.irps)) { R.n++; R.v += n(ln.irps); } }); return R; }
  function prazoTxt(iso){""", 1),
  ("""    var b = ev.target.closest('[data-ip],[data-qp]'); if (!b) return; var o = OB(), k, l;
    if (b.dataset.ip) { k = b.dataset.ip; l = o.inssPago; } else { k = b.dataset.qp; l = o.ispcPago; }
    if (l[k]) delete l[k]; else l[k] = S.hojeISO(); gravar(); desenharObr(); });""",
   """    var b = ev.target.closest('[data-ip],[data-qp],[data-rp]'); if (!b) return; var o = OB(), k, l, cat = '';
    if (b.dataset.ip) { k = b.dataset.ip; l = o.inssPago; cat = 'INSS'; } else if (b.dataset.rp) { k = b.dataset.rp; l = o.irpsPago; cat = 'IRPS'; } else { k = b.dataset.qp; l = o.ispcPago; }
    /* SIGA 2.1.37: com a folha registada pela forma nova, marcar «Pago» lança a saída em Finanças; «desfazer» retira-a */
    var g = cat && D.fol[k] && D.fol[k].reg37, pagar = !l[k];
    if (g) { var t = tot37(g), v = cat === 'INSS' ? t.inss + t.inssE : t.irps;
      if (pagar && v > 0 && !confirm('Marcar o ' + cat + ' de ' + nomeMes(k) + ' como pago hoje?\\nO SIGA lança a saída de ' + S.mt(v) + ' em Finanças, na conta "' + (g.conta || 'Numerário') + '". Depois pode mudar a data ou a conta lá.')) return;
      if (!pagar && !confirm('Desfazer o pagamento do ' + cat + ' de ' + nomeMes(k) + '?\\nA saída lançada em Finanças é retirada.')) return;
      try { var fin = finLer37().filter(function(i){ return !(i.rh37 === k && i.categoria === cat); });
        if (pagar && v > 0) fin.push({id: Date.now() + '-' + S.uid(), tipo: 'fixa', descricao: cat + ' — ' + nomeMes(k), categoria: cat, obs: 'Folha ' + nomeMes(k) + (cat === 'INSS' ? ' · trabalhadores ' + S.mt(t.inss) + ' + instituição ' + S.mt(t.inssE) : ' · retido nos salários'), conta: g.conta || 'Numerário', escola: '', valor: v, data: S.hojeISO(), categoriaAluno: '', rh37: k});
        finGravar37(fin); S.auditar('financas', cat + ' de ' + nomeMes(k) + (pagar ? ' pago: ' + S.mt(v) + ' lançado em Finanças' : ': pagamento desfeito, saída retirada de Finanças')); }
      catch(e) { S.toast('Não foi possível actualizar as Finanças.'); return; } }
    if (l[k]) delete l[k]; else l[k] = S.hojeISO(); gravar(); desenharObr(); });""", 1),
]

# ---------------------------------------------------------------- Contabilidade
P37['contabilidade'] = [
  ("'Limpeza': '6.3.5', 'Manutenção': '6.3.6'};",
   "'Limpeza': '6.3.5', 'Manutenção': '6.3.6', 'INSS': '6.2.3', 'IRPS': '6.2.1'};", 1),
  ("['4.6', 'Adiantamentos de encarregados (mensalidades pagas antes do mês)'], ['4.7', 'A devolver a encarregados']].forEach(function(z){ if (!D.plano.some(function(k){ return k.c === z[0]; })) D.plano.push({c: z[0], n: z[1]}); });",
   """['4.6', 'Adiantamentos de encarregados (mensalidades pagas antes do mês)'], ['4.7', 'A devolver a encarregados']].forEach(function(z){ if (!D.plano.some(function(k){ return k.c === z[0]; })) D.plano.push({c: z[0], n: z[1]}); });
  /* SIGA 2.1.37: contas da folha de salários (IRPS e INSS a entregar, remunerações a pagar, encargos da instituição) */
  [['4.4', 'Estado'], ['4.4.1', 'IRPS retido a entregar'], ['4.4.2', 'INSS a entregar (trabalhadores e instituição)'], ['4.4.9', 'Estado — outros'], ['4.5', 'Outros devedores e credores'], ['4.5.1', 'Remunerações a pagar ao pessoal'], ['4.5.2', 'Descontos ao pessoal (empréstimos e outros)'], ['4.5.9', 'Outros devedores e credores — diversos'], ['6.2', 'Gastos com o pessoal'], ['6.2.3', 'Encargos sobre remunerações (INSS)']].forEach(function(z){ if (!D.plano.some(function(k){ return k.c === z[0]; })) D.plano.push({c: z[0], n: z[1]}); });""", 1),
  ("  function catLig(cat, ing){ return D.cat[(ing ? 'i|' : 'd|') + cat] || catConta0(cat, ing); }\n  function meioLig(m){ return D.meio[m] || meioConta0(m) || '1.1'; }",
   """  /* SIGA 2.1.37: o que estava em 4.4 ou 4.5 (sem subcontas antes) passa a 4.4.9 / 4.5.9, para os totais continuarem certos */
  function rm37(c){ return (c === '4.4' || c === '4.5') && !folha(c) && conta(c + '.9') ? c + '.9' : c; }
  function catLig(cat, ing){ var c = D.cat[(ing ? 'i|' : 'd|') + cat] || catConta0(cat, ing); return c ? rm37(c) : c; }
  function meioLig(m){ return rm37(D.meio[m] || meioConta0(m) || '1.1'); }""", 1),
  ("      var cc = catLig(cat, ing); if (!cc) { cc = ing ? '7.8.9' : '6.3.9'; SEM[(ing ? 'i|' : 'd|') + cat] = 1; }",
   "      var cc = catLig(cat, ing); if (!cc) { cc = ing ? '7.8.9' : '6.3.9'; SEM[(ing ? 'i|' : 'd|') + cat] = 1; }\n      if (!ing && i.rh37) { var c37 = {'Salário': '4.5.1', 'INSS': '4.4.2', 'IRPS': '4.4.1'}[cat]; if (c37) cc = c37; }   /* 2.1.37: pagamento do que a folha deixou a pagar */", 1),
  ("    D.man.forEach(function(m){ L.push({d: m.d, x: m.x, db: m.db, cr: m.cr, v: Number(m.v) || 0, u: m.u || '', o: 'Manual', id: m.id, doc: m.doc}); });",
   """    /* SIGA 2.1.37: folhas de salários registadas pela forma nova (RH): bruto em Gastos com o pessoal; líquido, IRPS e INSS a pagar */
    try { var rh37 = S.lerKey('rh', 'rh_v1', null), fo37 = (rh37 && rh37.fol) || {};
      Object.keys(fo37).sort().forEach(function(mes){ var g = fo37[mes] && fo37[mes].reg37; if (!g || !Array.isArray(g.linhas) || !/^\\d{4}-\\d{2}-\\d{2}/.test(String(g.d || ''))) return;
        var por = {}, nm = MESES[+mes.slice(5, 7) - 1] + ' de ' + mes.slice(0, 4);
        g.linhas.forEach(function(z){ var o = por[z.setor || ''] = por[z.setor || ''] || {liq: 0, irps: 0, inss: 0, inssE: 0, desc: 0}; o.liq += Math.max(0, Number(z.liq) || 0); o.irps += Number(z.irps) || 0; o.inss += Number(z.inss) || 0; o.inssE += Number(z.inssE) || 0; o.desc += Number(z.desc) || 0; });
        Object.keys(por).forEach(function(u){ var o = por[u];
          [['salários líquidos', '6.2.1', '4.5.1', o.liq], ['IRPS retido', '6.2.1', '4.4.1', o.irps], ['INSS dos trabalhadores', '6.2.1', '4.4.2', o.inss], ['descontos (empréstimos e outros)', '6.2.1', '4.5.2', o.desc], ['INSS da instituição', '6.2.3', '4.4.2', o.inssE]].forEach(function(z){
            if (z[3] > 0) L.push({d: g.d.slice(0, 10), x: 'Folha de salários de ' + nm + ' · ' + z[0], db: z[1], cr: z[2], v: Math.round(z[3] * 100) / 100, u: u, o: 'RH'}); }); }); });
    } catch (__e37) {}
    D.man.forEach(function(m){ L.push({d: m.d, x: m.x, db: m.db, cr: m.cr, v: Number(m.v) || 0, u: m.u || '', o: 'Manual', id: m.id, doc: m.doc}); });
    L.forEach(function(l){ l.db = rm37(l.db); l.cr = rm37(l.cr); });""", 1),
  ("['Finanças', 'Pagamentos', 'Manual'].map(function(o){ var x = por[o] || {n: 0, v: 0}; return '<tr><td>' + (o === 'Manual' ? 'Lançamentos manuais' : o === 'Pagamentos' ? 'Pagamentos de Alunos' : 'Finanças')",
   "['Finanças', 'Pagamentos', 'RH', 'Manual'].map(function(o){ var x = por[o] || {n: 0, v: 0}; return '<tr><td>' + (o === 'Manual' ? 'Lançamentos manuais' : o === 'Pagamentos' ? 'Pagamentos de Alunos' : o === 'RH' ? 'Folha de salários (RH)' : 'Finanças')", 1),
]
