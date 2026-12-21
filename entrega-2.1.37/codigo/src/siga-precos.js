/* SIGA 2.1.32 (teste) — Configurações › Preços, multas e descontos.
   Mensalidade e inscrição por unidade e por classe, multa (com subidas), descontos e «outros valores» (+ Adicionar valor).
   Os valores ficam nos dados dos Pagamentos de Alunos (tarifas de cada unidade). Os pagamentos já registados não mudam. */
(function (W) {
  if (W.__sigaPrecos) return; W.__sigaPrecos = true;
  var D = W.document, CH = 'pagamentos_escolas_local_v2';
  function esc(t){ return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ev(c){ try { return (0, eval)(c); } catch (e) { return undefined; } }
  function LD(){ return ev('typeof liveData !== "undefined" ? liveData : null'); }
  function sess(){ return ev('typeof SESSAO !== "undefined" ? SESSAO : null'); }
  function soLeitura(){ return !!ev('(typeof CONSULTA !== "undefined" && CONSULTA) || (typeof BLOQUEADO !== "undefined" && BLOQUEADO)'); }
  function mt(v){ v = Math.round(Number(v) || 0); return v.toLocaleString('pt-PT').replace(/\./g, ' ') + ' MT'; }
  function num(v){ if (v === '' || v == null) return null; var n = Number(String(v).replace(/\s/g, '').replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; }

  // ---------- dados: os Pagamentos de Alunos (abertos numa moldura, ou guardados) ----------
  function moduloAberto(){
    var fs = D.querySelectorAll('iframe');
    for (var i = 0; i < fs.length; i++) { try { var w = fs[i].contentWindow; if (w && w.state && w.state.records && typeof w.saveState === 'function' && w.STORAGE_KEY === CH) return w; } catch (e) {} }
    return null;
  }
  function lerPag(){ var w = moduloAberto(); if (w) return w.state; var l = LD(); try { var s = l && l.pagamentos && l.pagamentos.keys && l.pagamentos.keys[CH]; return typeof s === 'string' ? JSON.parse(s) : (s || null); } catch (e) { return null; } }
  function gravarPag(o){
    var w = moduloAberto();
    if (w && w.state) { w.state.tarifas = o.tarifas; try { w.saveState(); } catch (e) {} try { w.renderSchools(); } catch (e) {} try { w.renderTable(); } catch (e) {} }
    var l = LD(); if (!l) return false;
    l.pagamentos = l.pagamentos || {keys: {}}; l.pagamentos.keys = l.pagamentos.keys || {};
    var atual = null; try { atual = w ? w.state : JSON.parse(l.pagamentos.keys[CH] || 'null'); } catch (e) {}
    if (atual && !w) { atual.tarifas = o.tarifas; l.pagamentos.keys[CH] = JSON.stringify(atual); }
    else if (w) l.pagamentos.keys[CH] = JSON.stringify(w.state);
    try { ev('marcarNaoSalvo()'); } catch (e) {}
    return true;
  }
  // unidades: a chave usada nos registos («Escola 1» ou o próprio nome) e o nome que se mostra
  function unidades(o){
    o = o || {}; var recs = o.records || [], nomes = o.schoolNames || [], tar = o.tarifas || {}, l = [], vistos = {};
    nomes.forEach(function(n, i){ var k1 = 'Escola ' + (i + 1), k;
      if (recs.some(function(r){ return r.school === k1; })) k = k1; else if (recs.some(function(r){ return r.school === n; })) k = n; else if (tar[k1]) k = k1; else if (tar[n]) k = n; else k = k1;
      if (!vistos[k]) { vistos[k] = 1; l.push({k: k, n: n || k}); } });
    recs.forEach(function(r){ if (r.school && !vistos[r.school]) { vistos[r.school] = 1; l.push({k: r.school, n: r.school}); } });
    return l;
  }
  function classesDe(o, k, t){ var s = {}; (o.records || []).forEach(function(r){ if (r.school === k && r.classe && String(r.classe).trim()) s[String(r.classe).trim()] = 1; }); Object.keys((t && t.porClasse) || {}).forEach(function(c){ s[c] = 1; }); return Object.keys(s).sort(function(a, b){ return a.localeCompare(b, 'pt', {numeric: true}); }); }

  // ---------- regras (usadas também pelos Pagamentos, Cobranças e Inscrição) ----------
  function tarDe(o, r){ return ((o && o.tarifas) || {})[r.school] || {}; }
  W.sigaPrecoClasse = function(r, o, campo){ var t = tarDe(o, r), c = r && r.classe ? (t.porClasse || {})[String(r.classe).trim()] : null; var v = c ? Number(c[campo || 'mens']) : 0; return v > 0 ? v : 0; };
  W.sigaInscricaoDe = function(o, unidade, classe){ o = o || lerPag(); var T0 = (o && o.tarifas) || {}; if (/^\d+$/.test(String(unidade)) && o && o.schoolNames) { var ii = +unidade; unidade = T0['Escola ' + (ii + 1)] ? 'Escola ' + (ii + 1) : (o.schoolNames[ii] || unidade); } if (!T0[unidade] && o) { var ix = (o.schoolNames || []).indexOf(unidade); if (ix >= 0 && T0['Escola ' + (ix + 1)]) unidade = 'Escola ' + (ix + 1); } var t = T0[unidade] || {}, c = classe ? (t.porClasse || {})[String(classe).trim()] : null; var v = c && Number(c.mat) > 0 ? Number(c.mat) : Number(t.mat) || 0; return v > 0 ? v : 0; };
  // «outros valores» que se aplicam a um aluno (ligados, com valor para a classe dele)
  W.sigaOutrosDe = function(r, o){ var t = tarDe(o, r), l = [];
    (t.outros || []).forEach(function(x){ if (!x || x.ligado === false || !x.titulo) return; var v = x.modo === 'classe' ? Number(((x.porClasse || {})[String(r.classe || '').trim()]) || 0) : Number(x.valor) || 0; if (v > 0) l.push({id: x.id, titulo: x.titulo, valor: v, quando: x.quando || 'uma', prazo: x.prazo || ''}); });
    return l; };

  // ---------- resumo (Pagamentos › Unidades passa a só mostrar) ----------
  var QUANDO = {uma: 'Uma vez', mes: 'Todos os meses', ano: 'Uma vez por ano', prest: 'Em prestações'};
  W.sigaPrecosResumoHtml = function(o){
    o = o || lerPag() || {}; var tar = o.tarifas || {};
    return '<div style="color:#6B7280;font-size:13px;margin:0 0 14px">Aqui só se consultam os valores. Para os mudar, use <b>Ferramentas › Preços, multas e descontos</b>, onde ficam todas as configurações. <button type="button" class="btn btn-secondary" style="margin-left:6px;padding:5px 12px;font-size:12.5px" onclick="try{parent.sigaAbrirPrecos()}catch(e){}">💲 Abrir Preços, multas e descontos</button></div>' +
      unidades(o).map(function(u){ var t = tar[u.k] || {}, cls = classesDe(o, u.k, t), n = (o.records || []).filter(function(r){ return r.school === u.k; }).length;
        var pc = cls.map(function(c){ var x = (t.porClasse || {})[c] || {}; return Number(x.mens) > 0 ? esc(c) + ' ' + mt(x.mens).replace(' MT', '') : ''; }).filter(Boolean);
        var dia = Number(t.dia) || 0, mul = Number(t.multaPct) || 0, esca = (Array.isArray(t.escaloes) ? t.escaloes : []).filter(function(e){ return e && Number(e.de) > dia && Number(e.pct) > 0; });
        var multa = mul ? (dia ? 'sem multa até ao dia ' + dia + ' · ' : '') + mul + '%' + esca.map(function(e){ return ' · ' + e.pct + '% a partir do dia ' + e.de; }).join('') : 'sem multa';
        var ds = [['irmao2', '2.º irmão'], ['irmao3', '3.º irmão'], ['descTri', 'trimestral'], ['descSem', 'semestral'], ['descAnual', 'anual']].filter(function(d){ return Number(t[d[0]]) > 0; }).map(function(d){ return d[1] + ' ' + t[d[0]] + '%'; });
        var ou = (t.outros || []).filter(function(x){ return x && x.ligado !== false; }).map(function(x){ return esc(x.titulo) + (x.modo === 'classe' ? ' (por classe)' : ' ' + mt(x.valor).replace(' MT', '')); });
        var lin = function(a, b){ return '<div style="display:flex;gap:14px;font-size:13px;margin-top:4px"><span style="color:#6B7280;flex:0 0 140px">' + a + '</span><span>' + b + '</span></div>'; };
        return '<div class="card school-card" style="align-items:flex-start"><span style="font-size:22px">🏫</span><div style="flex:1;min-width:220px"><div style="font-weight:600;font-size:16px">' + esc(u.n) + '</div><div style="color:#6B7280;font-size:13px;margin-bottom:8px">' + n + ' alunos registados</div>' +
          lin('Mensalidade', (Number(t.mens) > 0 ? '<b>' + mt(t.mens) + '</b>' : '—') + (pc.length ? ' · ' + pc.join(' · ') : '') + (Number(t.expl) > 0 ? ' · Explicação ' + mt(t.expl).replace(' MT', '') : '')) +
          lin('Multa por atraso', multa) + lin('Descontos', ds.length ? ds.join(' · ') : '—') + (ou.length ? lin('Outros valores', ou.join(' · ')) : '') + '</div></div>';
      }).join('');
  };

  // ---------- janela «Preços, multas e descontos» ----------
  var CSS = '#sgPrecos{position:fixed;inset:0;z-index:99990;background:rgba(10,14,35,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:28px 12px;font-family:Inter,"Segoe UI",Arial,sans-serif}' +
    '#sgPrecos .cx{background:#fff;color:#1f2d5c;border-radius:16px;width:min(1020px,100%);box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden}' +
    '#sgPrecos .hd{background:linear-gradient(180deg,#1f2d5c,#22346b);color:#fff;padding:16px 20px 0}#sgPrecos .hd h2{margin:0;font-size:20px}#sgPrecos .hd p{margin:3px 0 10px;font-size:12.5px;color:#cfd8ff}' +
    '#sgPrecos .ab{display:flex;gap:4px;flex-wrap:wrap}#sgPrecos .ab button{border:0;background:transparent;color:#e6ebff;padding:9px 14px;border-radius:10px 10px 0 0;font:600 13.5px inherit;cursor:pointer}#sgPrecos .ab button.on{background:#fff;color:#1f2d5c}' +
    '#sgPrecos .x{float:right;border:0;background:rgba(255,255,255,.15);color:#fff;border-radius:8px;width:32px;height:32px;font-size:18px;cursor:pointer}' +
    '#sgPrecos .co{padding:16px 20px 20px;max-height:none}#sgPrecos .bl{border:1px solid #dde3ea;border-radius:12px;padding:14px;margin-bottom:14px;background:#f8fafc}' +
    '#sgPrecos h3{margin:0 0 2px;font-size:15px}#sgPrecos .d{font-size:12px;color:#5a6a86;margin:0 0 10px}' +
    '#sgPrecos .gr{display:flex;flex-wrap:wrap;gap:10px}#sgPrecos label.c{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#4a5a78;flex:1 1 150px}' +
    '#sgPrecos input,#sgPrecos select{border:1px solid #c5cfdc;border-radius:8px;padding:8px 10px;font:14px inherit;color:#1f2d5c;background:#fff;min-width:0}#sgPrecos input::placeholder{color:#9aa6b8}' +
    '#sgPrecos table{width:100%;border-collapse:collapse;font-size:13px}#sgPrecos th{text-align:left;font-size:12px;color:#4a5a78;padding:6px;border-bottom:1px solid #dde3ea}#sgPrecos td{padding:5px 6px;border-bottom:1px solid #eef1f5;vertical-align:middle}#sgPrecos td input{width:120px;text-align:right}' +
    '#sgPrecos .b{border:1px solid #c5cfdc;background:#fff;color:#1f2d5c;border-radius:8px;padding:7px 12px;font:600 13px inherit;cursor:pointer}#sgPrecos .b.p{background:#5b2d9e;border-color:#5b2d9e;color:#fff}#sgPrecos .b.g{background:#e3a21a;border-color:#e3a21a;color:#1b1530}#sgPrecos .b.del{color:#b3261e}' +
    '#sgPrecos .rp{display:flex;justify-content:flex-end;gap:8px;padding:12px 20px;border-top:1px solid #dde3ea;background:#f3f6fa;position:sticky;bottom:0}#sgPrecos .av{font-size:12.5px;margin-right:auto;align-self:center;color:#4a5a78}' +
    '#sgPrecos .tg{width:40px;height:22px;border-radius:11px;background:#b7c1cc;position:relative;border:0;cursor:pointer;flex:none}#sgPrecos .tg.on{background:#1e9e5a}#sgPrecos .tg i{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff}#sgPrecos .tg.on i{left:21px}' +
    '#sgPrecos .chip{display:inline-block;border:1px solid #c5cfdc;border-radius:12px;padding:2px 8px;margin:2px 4px 2px 0;font-size:12px}#sgPrecos tr.off td{opacity:.5}' +
    '#sgPrecosNv{position:fixed;inset:0;z-index:99991;background:rgba(10,14,35,.45);display:flex;align-items:center;justify-content:center;padding:12px}#sgPrecosNv .cx{background:#fff;border-radius:14px;padding:18px;width:min(560px,100%);max-height:92vh;overflow:auto;color:#1f2d5c;font-family:Inter,"Segoe UI",Arial,sans-serif}' +
    '#sgPrecosNv h3{margin:0 0 4px}#sgPrecosNv .d{font-size:12.5px;color:#5a6a86;margin:0 0 12px}#sgPrecosNv label.c{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:#4a5a78;margin-bottom:10px}#sgPrecosNv input,#sgPrecosNv select{border:1px solid #c5cfdc;border-radius:8px;padding:8px 10px;font:14px inherit;color:#1f2d5c}' +
    '#sgPrecosNv .op{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}#sgPrecosNv .op button{border:1px solid #c5cfdc;background:#fff;border-radius:16px;padding:6px 12px;font:600 12.5px inherit;color:#1f2d5c;cursor:pointer}#sgPrecosNv .op button.on{background:#1f2d5c;color:#fff;border-color:#1f2d5c}' +
    '#sgPrecosNv .pc{display:grid;grid-template-columns:1fr 130px;gap:6px 10px;align-items:center;margin:0 0 10px}#sgPrecosNv .b{border:1px solid #c5cfdc;background:#fff;color:#1f2d5c;border-radius:8px;padding:8px 14px;font:600 13px inherit;cursor:pointer}#sgPrecosNv .b.p{background:#5b2d9e;border-color:#5b2d9e;color:#fff}' +
    '@media (max-width:600px){#sgPrecos{padding:0}#sgPrecos .cx{border-radius:0;min-height:100%}#sgPrecos td input{width:84px}}';
  var ESTADO = null; // {o, tar (cópia), u (unidade aberta), mudou}
  function copia(x){ return JSON.parse(JSON.stringify(x || {})); }
  function podeEditar(){ var s = sess(); if (!s) return true; if (s.papel === 'admin') return true; var m = s.modulos; return m === '*' || (Array.isArray(m) && m.indexOf('pagamentos') >= 0); }
  W.sigaAbrirPrecos = function(){
    var o = lerPag(); if (!o) { alert('Ainda não há dados dos Pagamentos de Alunos. Abra primeiro «Pagamentos» uma vez.'); return; }
    if (!D.getElementById('sgPrecosCss')) { var st = D.createElement('style'); st.id = 'sgPrecosCss'; st.textContent = CSS; D.head.appendChild(st); }
    var us = unidades(o); if (!us.length) { alert('Ainda não há unidades nos Pagamentos de Alunos.'); return; }
    ESTADO = {o: o, tar: copia(o.tarifas), us: us, u: us[0].k, mudou: false};
    var ov = D.getElementById('sgPrecos'); if (ov) ov.remove();
    ov = D.createElement('div'); ov.id = 'sgPrecos'; D.body.appendChild(ov);
    desenhar();
  };
  function t(){ var T = ESTADO.tar; return T[ESTADO.u] = T[ESTADO.u] || {}; }
  function campo(k, rot, ph){ var v = t()[k]; return '<label class="c">' + rot + '<input type="number" min="0" data-k="' + k + '" value="' + (v != null && v !== '' ? esc(v) : '') + '" placeholder="' + esc(ph || '') + '"></label>'; }
  function desenhar(){
    var ov = D.getElementById('sgPrecos'); if (!ov) return; var E = ESTADO, T = t(), o = E.o, nome = (E.us.filter(function(u){ return u.k === E.u; })[0] || {}).n || E.u;
    var cls = classesDe(o, E.u, T), pcl = T.porClasse || {}, ro = soLeitura() || !podeEditar();
    var org = ''; try { org = (LD().__config || {}).orgName || ''; } catch (e) {}
    var esca = Array.isArray(T.escaloes) ? T.escaloes : [];
    var h = '<div class="cx"><div class="hd"><button type="button" class="x" data-a="fechar" title="Fechar">×</button><h2>💲 Preços, multas e descontos</h2><p>' + esc(org) + (o.anoLectivo ? ' · ano lectivo ' + esc(o.anoLectivo) : '') + ' · Ferramentas</p>' +
      '<div class="ab">' + E.us.map(function(u){ return '<button type="button" data-u="' + esc(u.k) + '"' + (u.k === E.u ? ' class="on"' : '') + '>🏫 ' + esc(u.n) + '</button>'; }).join('') + '</div></div><div class="co">' +
      '<p class="d" style="font-size:13px">Tudo o que define quanto se paga em <b>' + esc(nome) + '</b> fica aqui. A classe que ficar em branco usa o valor geral da unidade. Os pagamentos já registados não mudam.</p>' +
      '<div class="bl"><h3>Valor geral da unidade</h3><p class="d">Usado nas classes sem preço próprio.</p><div class="gr">' + campo('mens', 'Mensalidade geral (MT)', 'ex: 1500') + campo('expl', 'Mensalidade — Explicação (MT)', 'ex: 150') + campo('mat', 'Inscrição / matrícula geral (MT)', 'ex: 1000') + '</div></div>' +
      '<div class="bl"><h3>Preços por classe</h3><p class="d">Escreva por cima do valor a cinzento para dar à classe um preço próprio.</p>' +
      (cls.length ? '<table><thead><tr><th>Classe / grupo</th><th>Mensalidade (MT)</th><th>Inscrição (MT)</th></tr></thead><tbody>' + cls.map(function(c){ var x = pcl[c] || {}; return '<tr><td>' + esc(c) + '</td><td><input type="number" min="0" data-cl="' + esc(c) + '" data-f="mens" value="' + (x.mens != null ? esc(x.mens) : '') + '" placeholder="' + esc(T.mens || '') + '"></td><td><input type="number" min="0" data-cl="' + esc(c) + '" data-f="mat" value="' + (x.mat != null ? esc(x.mat) : '') + '" placeholder="' + esc(T.mat || '—') + '"></td></tr>'; }).join('') + '</tbody></table>' : '<p class="d">Ainda não há alunos com classe nesta unidade.</p>') +
      '<button type="button" class="b" data-a="addcl" style="margin-top:8px">+ Acrescentar classe ou grupo</button></div>' +
      '<div class="bl"><h3>Multa por atraso</h3><p class="d">A percentagem conta sobre a mensalidade da classe do aluno. Os dias contam-se desde o dia 1 do mês da mensalidade.</p><div class="gr">' + campo('dia', 'Último dia sem multa', 'ex: 5') + campo('multaPct', 'Multa por atraso (% da mensalidade)', 'ex: 10') + '</div>' +
      esca.map(function(e, i){ return '<div class="gr" style="align-items:center;margin-top:8px;font-size:13px">A multa sobe a partir do dia <input type="number" min="1" max="31" style="width:70px" data-es="' + i + '" data-f="de" value="' + esc(e.de || '') + '"> para <input type="number" min="0" style="width:70px" data-es="' + i + '" data-f="pct" value="' + esc(e.pct || '') + '"> % <button type="button" class="b del" data-a="delesc" data-i="' + i + '">×</button></div>'; }).join('') +
      '<button type="button" class="b" data-a="addesc" style="margin-top:8px">+ A multa sobe a partir de outro dia</button></div>' +
      '<div class="bl"><h3>Descontos</h3><p class="d">Em % da mensalidade. Os irmãos são reconhecidos pelo mesmo telefone do encarregado.</p><div class="gr">' + campo('irmao2', '2.º irmão (%)', 'ex: 10') + campo('irmao3', '3.º irmão e seguintes (%)', 'ex: 15') + campo('descTri', 'Plano trimestral (%)', 'ex: 3') + campo('descSem', 'Plano semestral (%)', 'ex: 5') + campo('descAnual', 'Plano anual (%)', 'ex: 10') + campo('mesFim', 'Último mês do ano lectivo', '12') + '</div></div>' +
      '<div class="bl"><div style="display:flex;align-items:flex-start;gap:10px"><div style="flex:1"><h3>Outros valores da escola</h3><p class="d">A escola escolhe o que cobra. Desligue o que não usa este ano, sem apagar. O SIGA passa a reconhecer estes valores nos pagamentos (M-Pesa e outros).</p></div><button type="button" class="b p" data-a="novo">+ Adicionar valor</button></div>' +
      ((T.outros || []).length ? '<table><thead><tr><th>Título</th><th>Valor (MT)</th><th>Quando se paga</th><th>Ligado</th><th></th></tr></thead><tbody>' + T.outros.map(function(x, i){ return '<tr' + (x.ligado === false ? ' class="off"' : '') + '><td><b>' + esc(x.titulo) + '</b>' + (x.modo === 'classe' ? '<div>' + Object.keys(x.porClasse || {}).filter(function(c){ return Number(x.porClasse[c]) > 0; }).map(function(c){ return '<span class="chip">' + esc(c) + ' ' + mt(x.porClasse[c]) + '</span>'; }).join('') + '</div>' : '') + '</td><td>' + (x.modo === 'classe' ? '<span class="chip">um valor por classe</span>' : mt(x.valor)) + '</td><td>' + esc(QUANDO[x.quando] || 'Uma vez') + (x.prazo ? ' · até ' + esc(String(x.prazo).split('-').reverse().join('/')) : '') + '</td><td><button type="button" class="tg' + (x.ligado !== false ? ' on' : '') + '" data-a="lig" data-i="' + i + '"><i></i></button></td><td style="white-space:nowrap"><button type="button" class="b" data-a="edit" data-i="' + i + '" title="Mudar">✏️</button> <button type="button" class="b del" data-a="del" data-i="' + i + '" title="Apagar">🗑</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="d">Ainda não há outros valores. Exemplos: uniforme, material escolar, transporte, seguro escolar.</p>') + '</div>' +
      '</div><div class="rp"><span class="av" id="sgPrAv">' + (ro ? '🔒 Só consulta: ' + (soLeitura() ? 'o SIGA está em modo de leitura.' : 'só quem tem acesso aos Pagamentos pode mudar os preços.') : (E.mudou ? 'Há alterações por guardar.' : '')) + '</span><button type="button" class="b" data-a="fechar">Fechar</button><button type="button" class="b g" data-a="guardar"' + (ro ? ' disabled' : '') + '>💾 Guardar</button></div></div>';
    ov.innerHTML = h;
    if (ro) [].forEach.call(ov.querySelectorAll('.co input,.co button'), function(e){ e.disabled = true; });
    ov.onclick = clique; ov.oninput = mudou;
  }
  function marcar(){ ESTADO.mudou = true; var a = D.getElementById('sgPrAv'); if (a) a.textContent = 'Há alterações por guardar.'; }
  function mudou(e){
    var el = e.target, T = t(); if (el.tagName !== 'INPUT') return;
    var v = num(el.value);
    if (el.hasAttribute('data-k')) { var k = el.getAttribute('data-k'); if (v == null) delete T[k]; else T[k] = v; }
    else if (el.hasAttribute('data-cl')) { var c = el.getAttribute('data-cl'), f = el.getAttribute('data-f'); T.porClasse = T.porClasse || {}; var x = T.porClasse[c] = T.porClasse[c] || {}; if (v == null) delete x[f]; else x[f] = v; if (!Object.keys(x).length) delete T.porClasse[c]; if (!Object.keys(T.porClasse).length) delete T.porClasse; }
    else if (el.hasAttribute('data-es')) { var i = +el.getAttribute('data-es'), f2 = el.getAttribute('data-f'); T.escaloes = T.escaloes || []; T.escaloes[i] = T.escaloes[i] || {}; T.escaloes[i][f2] = v == null ? '' : v; }
    marcar();
  }
  function clique(e){
    var b = e.target.closest('[data-a],[data-u]'); if (!b) { if (e.target.id === 'sgPrecos') fechar(); return; }
    var a = b.getAttribute('data-a'), T = t(), i = +b.getAttribute('data-i');
    if (b.hasAttribute('data-u')) { ESTADO.u = b.getAttribute('data-u'); desenhar(); return; }
    if (a === 'fechar') { fechar(); return; }
    if (a === 'guardar') { guardar(); return; }
    if (a === 'addcl') { var n = prompt('Nome da classe ou grupo (por exemplo «3 anos» ou «1.ª classe»):'); if (n && n.trim()) { T.porClasse = T.porClasse || {}; T.porClasse[n.trim()] = T.porClasse[n.trim()] || {}; marcar(); desenhar(); } return; }
    if (a === 'addesc') { T.escaloes = T.escaloes || []; var ult = T.escaloes.length ? Number(T.escaloes[T.escaloes.length - 1].de) || 0 : Number(T.dia) || 5; T.escaloes.push({de: Math.min(31, ult + 10), pct: ''}); marcar(); desenhar(); return; }
    if (a === 'delesc') { T.escaloes.splice(i, 1); if (!T.escaloes.length) delete T.escaloes; marcar(); desenhar(); return; }
    if (a === 'lig') { var x = T.outros[i]; x.ligado = x.ligado === false; marcar(); desenhar(); return; }
    if (a === 'del') { if (confirm('Apagar «' + T.outros[i].titulo + '» dos valores desta unidade? Os pagamentos já registados não mudam.')) { T.outros.splice(i, 1); marcar(); desenhar(); } return; }
    if (a === 'novo') { novoValor(null); return; }
    if (a === 'edit') { novoValor(i); return; }
  }
  function fechar(){ if (ESTADO && ESTADO.mudou && !confirm('Há alterações por guardar. Fechar sem guardar?')) return; var ov = D.getElementById('sgPrecos'); if (ov) ov.remove(); ESTADO = null; }
  function guardar(){
    if (soLeitura() || !podeEditar()) return;
    var o = lerPag(); if (!o) { alert('Não foi possível ler os Pagamentos de Alunos.'); return; }
    Object.keys(ESTADO.tar).forEach(function(k){ var T = ESTADO.tar[k]; if (Array.isArray(T.escaloes)) { T.escaloes = T.escaloes.filter(function(e){ return Number(e.de) > 0 && Number(e.pct) > 0; }).map(function(e){ return {de: Number(e.de), pct: Number(e.pct)}; }).sort(function(a, b){ return a.de - b.de; }); if (!T.escaloes.length) delete T.escaloes; } });
    o.tarifas = copia(ESTADO.tar);
    if (!gravarPag(o)) { alert('Não foi possível guardar.'); return; }
    ESTADO.o = lerPag() || o; ESTADO.mudou = false; desenhar();
    var a = D.getElementById('sgPrAv'); if (a) a.textContent = '✔ Guardado. Os Pagamentos, as Cobranças e a Inscrição já usam estes valores.';
  }
  function novoValor(i){
    var T = t(), x = i != null ? copia(T.outros[i]) : {titulo: '', modo: 'igual', valor: '', porClasse: {}, quando: 'uma', prazo: '', ligado: true};
    var cls = classesDe(ESTADO.o, ESTADO.u, T);
    var nv = D.createElement('div'); nv.id = 'sgPrecosNv';
    function pinta(){
      nv.innerHTML = '<div class="cx"><h3>' + (i != null ? '✏️ Mudar valor' : '+ Novo valor') + '</h3><p class="d">Escreva o que se vai cobrar e quanto. O SIGA passa a reconhecer este valor nos pagamentos.</p>' +
        '<label class="c">Título<input id="nvT" value="' + esc(x.titulo) + '" placeholder="Ex.: Uniforme, Material escolar, Transporte"></label>' +
        '<div style="font-size:12.5px;color:#4a5a78;margin-bottom:6px">Valor</div><div class="op"><button type="button" data-m="igual"' + (x.modo !== 'classe' ? ' class="on"' : '') + '>O mesmo para todas as classes</button><button type="button" data-m="classe"' + (x.modo === 'classe' ? ' class="on"' : '') + '>Um valor para cada classe</button></div>' +
        (x.modo === 'classe' ? (cls.length ? '<div class="pc">' + cls.map(function(c){ return '<span>' + esc(c) + '</span><input type="number" min="0" data-pc="' + esc(c) + '" value="' + esc((x.porClasse || {})[c] || '') + '" placeholder="não se aplica">'; }).join('') + '</div>' : '<p class="d">Ainda não há classes nesta unidade.</p>') : '<label class="c">Valor (MT)<input id="nvV" type="number" min="0" value="' + esc(x.valor || '') + '"></label>') +
        '<div style="font-size:12.5px;color:#4a5a78;margin-bottom:6px">Quando se paga</div><div class="op">' + Object.keys(QUANDO).map(function(k){ return '<button type="button" data-q="' + k + '"' + ((x.quando || 'uma') === k ? ' class="on"' : '') + '>' + QUANDO[k] + '</button>'; }).join('') + '</div>' +
        '<label class="c">Prazo (opcional)<input id="nvP" type="date" value="' + esc(x.prazo || '') + '"></label>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="b" data-n="cancelar">Cancelar</button><button type="button" class="b p" data-n="ok">💾 Guardar</button></div></div>';
    }
    function ler(){ var e = nv.querySelector('#nvT'); if (e) x.titulo = e.value.trim(); e = nv.querySelector('#nvV'); if (e) x.valor = num(e.value) || ''; e = nv.querySelector('#nvP'); if (e) x.prazo = e.value; [].forEach.call(nv.querySelectorAll('[data-pc]'), function(inp){ var v = num(inp.value); x.porClasse = x.porClasse || {}; if (v) x.porClasse[inp.getAttribute('data-pc')] = v; else delete x.porClasse[inp.getAttribute('data-pc')]; }); }
    nv.onclick = function(e){ var b = e.target.closest('[data-m],[data-q],[data-n]'); if (!b) { if (e.target === nv) nv.remove(); return; } ler();
      if (b.hasAttribute('data-m')) { x.modo = b.getAttribute('data-m'); pinta(); return; }
      if (b.hasAttribute('data-q')) { x.quando = b.getAttribute('data-q'); pinta(); return; }
      if (b.getAttribute('data-n') === 'cancelar') { nv.remove(); return; }
      if (!x.titulo) { alert('Escreva o título.'); return; }
      if (x.modo === 'classe' ? !Object.keys(x.porClasse || {}).length : !(Number(x.valor) > 0)) { alert('Escreva o valor.'); return; }
      var dup = (T.outros || []).some(function(y, j){ return j !== i && String(y.titulo).trim().toLowerCase() === x.titulo.toLowerCase(); }); if (dup) { alert('Já existe um valor com este título nesta unidade.'); return; }
      if (!x.id) x.id = 'v' + Date.now().toString(36);
      if (x.modo === 'classe') delete x.valor; else delete x.porClasse;
      if (!x.prazo) delete x.prazo;
      T.outros = T.outros || []; if (i != null) T.outros[i] = x; else T.outros.push(x);
      nv.remove(); marcar(); desenhar(); };
    pinta(); D.body.appendChild(nv); var f = nv.querySelector('#nvT'); if (f) f.focus();
  }

  // ---------- botão em Ferramentas (computador e telemóvel) ----------
  function botoes(){
    var gr = [].filter.call(D.querySelectorAll('#rpPg .rp-pg-gr'), function(g){ return /Utilizadores e permiss|Users and permissions|Usuarios y permisos/.test(g.textContent); })[0];
    if (gr && !gr.querySelector('.sg-precos')) { var b = D.createElement('button'); b.type = 'button'; b.className = 'rp-pg-q sg-precos'; b.style.cssText = '--tc:30,158,90'; b.innerHTML = '<span class="i">💲</span><span class="t">Preços, multas e descontos</span>'; b.onclick = function(e){ e.stopPropagation(); W.sigaAbrirPrecos(); }; gr.insertBefore(b, gr.firstChild); }
    var ar = D.getElementById('sigaArea');
    if (ar && ar.classList.contains('on') && /Ferramentas|Tools|Herramientas|Configurações|Settings|Configuración/.test((ar.querySelector('h1') || {}).textContent || '') && !ar.querySelector('.sg-precos')) {
      var mo = ar.querySelector('.sa-mo'); if (mo) { var c = mo.cloneNode(true); c.classList.add('sg-precos'); c.removeAttribute('data-mod'); [].forEach.call(c.attributes, function(at){ if (/^data-/.test(at.name)) c.removeAttribute(at.name); });
        var st = c.querySelector('strong'), sm = c.querySelector('small'), ic = c.querySelector('.sa-ic,i,b'); if (st) st.textContent = 'Preços, multas e descontos'; if (sm) sm.textContent = 'Mensalidades por classe, multas, descontos e outros valores'; if (ic) ic.textContent = '💲';
        c.onclick = function(e){ e.preventDefault(); e.stopPropagation(); W.sigaAbrirPrecos(); }; mo.parentNode.insertBefore(c, mo); }
    }
  }
  function ligar(){ setInterval(function(){ try { botoes(); } catch (e) {} }, 700); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', ligar); else ligar();
})(window);
