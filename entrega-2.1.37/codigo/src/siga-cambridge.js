/* SIGA 2.1.35/2.1.36 (teste) — notas Cambridge.
   2.1.36: tudo fica no módulo Notas e Boletins (liveData.notas, notas_escola_v1). Turma Cambridge = turma do Notas
   com «Avaliação: Cambridge»; classwork = ACS (a1), term test = AT (acp), Checkpoint em ckp, resultado oficial em camOf;
   pesos e cortes em camPeso, camLim, ckBandas, ckClasses. Quem lança aqui ou no Notas vê as mesmas notas.
   Só aparece quando o sistema Cambridge está activado (Configurações › Regras da educação nacional › Currículo).
   - Professor › Notas Cambridge: Lançar notas (classwork % + term test % por term → term %, letra sozinha,
     Checkpoint 0–50 com banda nos Stages 6 e 9), Report cards com 3 terms em inglês ou português.
   - Configurações › Notas Cambridge: cortes das letras, bandas do Checkpoint, pesos e turmas de excepção.
   (Na 2.1.35 guardava à parte em liveData.siga_cambridge; a 2.1.36 passa esses dados para o Notas uma vez.) */
(function (W) {
  if (W.__sigaCambridge) return; W.__sigaCambridge = true;
  var D = W.document, U = W.sigaMenusUtil; if (!U || !W.sigaRegrasEducacao || !W.sigaNotasDados || !W.sigaEnsino) return;
  var NB = W.sigaNotasDados.ler, gravarNB = W.sigaNotasDados.gravar, E = W.sigaEnsino;
  var esc = U.esc;
  function ev(s){ return (0, eval)(s); }
  function marcar(){ try { ev('marcarNaoSalvo()'); } catch (e) {} }
  function ler(ns, k, def){ var l = U.LD(); try { var v = l && l[ns] && l[ns].keys && l[ns].keys[k]; return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function gravar(ns, k, o){ var l = U.LD(); if (!l || U.soLeitura()) return false; l[ns] = l[ns] || {}; l[ns].keys = l[ns].keys || {}; l[ns].keys[k] = JSON.stringify(o); marcar(); return true; }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function aviso(j, t, cor){ var a = j.el.querySelector('.av'); if (a) { a.textContent = t; a.style.color = cor || '#1e7a45'; } }
  function ligado(){ try { var c = W.sigaRegrasEducacao().cambridge; return !!(c && c.on); } catch (e) { return false; } }
  W.sigaCambridgeLigado = ligado;

  // ---------------------------------------------------------------- configuração (cortes, bandas, pesos, excepções)
  var CFG_DEF = {pesoCW: 50, letras: [['A*', 90], ['A', 80], ['B', 70], ['C', 60], ['D', 50], ['E', 40], ['F', 30], ['G', 20]], semLetra: 'U',
    bandas: [['Outstanding', 40], ['High', 30], ['Good', 20], ['Aspiring', 0]], checkpoint: [6, 9], excecoes: []};
  var LETRAS = ['A*', 'A', 'B', 'C', 'D', 'E', 'F', 'G'];
  function cfg(d){ d = d || NB(); var cuts = String(d.camLim || '90,80,70,60,50,40').split(',').filter(function(x){ return x.trim() !== ''; }).map(Number).slice(0, 8);
    return {pesoCW: d.camPeso != null && d.camPeso !== '' ? Math.max(0, Math.min(100, +d.camPeso)) : null, letras: cuts.map(function(c, i){ return [LETRAS[i], c]; }), semLetra: 'U',
      bandas: d.ckBandas || clone(CFG_DEF.bandas), checkpoint: d.ckClasses || [6, 9], formula: d.formula || 'sne2018', nacs: +d.nacs || 2}; }
  // peso da classwork como o Notas e Boletins calcula quando a escola não escolheu um peso
  function pesoDe(t, C){ if (C.pesoCW != null) return C.pesoCW; if (C.formula === 'sne2018') { var n = stage(t); return n >= 1 && n <= 6 ? 50 : 200 / 3; } return C.formula === 'sne' ? 200 / 3 : 50; }
  function letra(p, C){ if (p === '' || p == null || isNaN(p)) return ''; for (var i = 0; i < C.letras.length; i++) if (p >= C.letras[i][1]) return C.letras[i][0]; return C.semLetra || 'U'; }
  function banda(v, C){ if (v === '' || v == null || isNaN(v)) return ''; for (var i = 0; i < C.bandas.length; i++) if (v >= C.bandas[i][1]) return C.bandas[i][0]; return ''; }
  function num(x){ if (x === '' || x == null) return ''; var n = parseFloat(String(x).replace(',', '.')); return isFinite(n) ? n : ''; }
  function termPct(n, C, t){ var cw = num(n && n.cw), tt = num(n && n.tt), pw = t ? pesoDe(t, C) : (C.pesoCW == null ? 50 : C.pesoCW); if (cw === '' && tt === '') return ''; if (cw === '') return Math.round(tt); if (tt === '') return Math.round(cw); return Math.round((cw * pw + tt * (100 - pw)) / 100); }
  W.sigaCambLetra = function(p){ return letra(p, cfg()); };
  W.sigaCambTermPct = function(n, t){ return termPct(n, cfg(), t); };

  // ---------------------------------------------------------------- dados
  // vista: o.t[turmaId][disciplina][term][alunoId] = {cw, tt, ck, of}, lida das notas do Notas e Boletins
  function vid(e){ return e.rid != null && e.rid !== '' ? e.rid : 'n:' + e.id; }
  function vista(t, nd){ return {id: t.id, classe: t.classe, letra: t.letra || '', prof: t.prof || '', director: t.prof || '', disc: t.discs.map(function(x){ return {id: x.id, d: x.nome, prof: x.prof || ''}; }), alunos: t.ests.map(vid), nomes: t.ests.reduce(function(m, e){ m[vid(e)] = e.nome; return m; }, {}), nb: t}; }
  function N(nd){ nd = nd || NB(); var o = {t: {}}, k = +nd.nacs || 2;
    nd.turmas.filter(function(t){ return t.tipo === 'cam'; }).forEach(function(t){ var ot = o.t[t.id] = {};
      t.discs.forEach(function(x){ var od = ot[x.nome] = {};
        ['1', '2', '3'].forEach(function(tr){ var oc = od[tr] = {}, src = (((nd.notas || {})[t.id] || {})[x.id] || {})[tr] || {};
          t.ests.forEach(function(e){ var r = src[e.id] || {}, a = [], c = {}; for (var i = 1; i <= k; i++) { var v = num(r['a' + i]); if (v !== '') a.push(v); }
            if (a.length) c.cw = Math.round(a.reduce(function(s, v){ return s + v; }, 0) / a.length * 10) / 10; if (num(r.acp) !== '') c.tt = num(r.acp);
            if (tr === '3') { var ck = (((nd.ckp || {})[t.id] || {})[x.id] || {})[e.id], of = (((nd.camOf || {})[t.id] || {})[x.id] || {})[e.id]; if (ck !== undefined && ck !== '') c.ck = ck; if (of) c.of = of; }
            if (Object.keys(c).length) oc[vid(e)] = c; }); }); }); });
    return o; }
  function no(o, ks){ ks.forEach(function(k){ o = o[k] = o[k] || {}; }); return o; }
  function bloqueado(nd, tid, tr){ if (nd.usarAprov === false) return false; var s = ((nd.estado || {})[tid] || {})[tr]; s = s && s.s; return s === 'aprovada' || (s === 'submetida' && !E.podeAprovar(nd)); }
  // grava só o que mudou em relação à vista inicial (O0), por cima das notas actuais do Notas e Boletins
  function gravarN(O, O0){ var nd = NB(), k = +nd.nacs || 2, mud = 0, presos = 0;
    nd.turmas.filter(function(t){ return t.tipo === 'cam' && O.t[t.id]; }).forEach(function(t){
      t.discs.forEach(function(x){ ['1', '2', '3'].forEach(function(tr){ var a = ((O.t[t.id][x.nome] || {})[tr]) || {}, b = (((O0.t[t.id] || {})[x.nome] || {})[tr]) || {};
        t.ests.forEach(function(e){ var v = vid(e), na = a[v] || {}, nb0 = b[v] || {};
          ['cw', 'tt', 'ck', 'of'].forEach(function(f){ if (String(na[f] == null ? '' : na[f]) === String(nb0[f] == null ? '' : nb0[f])) return;
            if (bloqueado(nd, t.id, tr)) { presos++; return; } mud++;
            var val = na[f] == null ? '' : na[f];
            if (f === 'cw' || f === 'tt') { var r = no(nd.notas, [t.id, x.id, tr, e.id]); if (f === 'tt') { if (val === '') delete r.acp; else r.acp = val; } else { for (var i = 2; i <= Math.max(k, 6); i++) delete r['a' + i]; if (val === '') delete r.a1; else r.a1 = val; } }
            else { var c = no(nd, [f === 'ck' ? 'ckp' : 'camOf', t.id, x.id]); if (val === '') delete c[e.id]; else c[e.id] = val; } }); }); }); }); });
    if (!mud) return {ok: true, mud: 0, presos: presos};
    return {ok: gravarNB(nd), mud: mud, presos: presos}; }
  function turmas(nd){ nd = nd || NB(); return nd.turmas.filter(function(t){ return t.tipo === 'cam'; }).map(function(t){ return vista(t, nd); }).sort(function(a, b){ return (a.classe + a.letra).localeCompare(b.classe + b.letra, 'pt', {numeric: true}); }); }
  function stage(t){ var m = /(\d{1,2})/.exec(t.classe || ''); return m ? +m[1] : 0; }
  function nomeT(t){ var s = stage(t); return (s ? (s <= 9 ? 'Stage ' + s : 'Year ' + s) : t.classe) + ' ' + t.letra + ' (' + t.classe + ')'; }
  function alunos(ts){ var m = {}; (ts || turmas()).forEach(function(t){ Object.keys(t.nomes).forEach(function(k){ m[k] = {name: t.nomes[k]}; }); }); try { ((W.sigaContaLerPag && W.sigaContaLerPag()) || {}).records.forEach(function(r){ if (m[r.id]) m[r.id] = r; }); } catch (e) {} return m; }
  function meuNome(){ var s = U.sess(); return s ? String(s.nome || s.utilizador || '').trim().toLowerCase() : ''; }
  function minhas(t){ return E.turma(NB(), t.nb); }
  function discsDe(t){ var nd = NB(); return t.nb.discs.filter(function(x){ return E.disc(nd, t.nb, x); }).map(function(x){ return x.nome; }); }
  function cambTurmas(){ return turmas(); }
  function podeLancar(){ return !U.soLeitura() && (U.admin() || U.pode('notas')); }

  // ---------------------------------------------------------------- janela: Lançar notas e Report cards
  var TXT = {
    pt: {rc: 'Boletim (Report card)', al: 'Aluno', st: 'Turma', ano: 'Ano lectivo', di: 'Disciplina', t1: '1.º term', t2: '2.º term', t3: '3.º term', fi: 'Final', le: 'Letra', ck: 'Checkpoint', ba: 'Banda', of: 'Resultado oficial', co: 'Comentário do(a) professor(a)', as1: 'Director(a) de turma', as2: 'Encarregado(a) de educação', cur: 'Currículo Cambridge International'},
    en: {rc: 'Report card', al: 'Student', st: 'Class', ano: 'School year', di: 'Subject', t1: 'Term 1', t2: 'Term 2', t3: 'Term 3', fi: 'Final', le: 'Grade', ck: 'Checkpoint', ba: 'Band', of: 'Official result', co: 'Teacher\'s comment', as1: 'Class teacher', as2: 'Parent / guardian', cur: 'Cambridge International curriculum'}
  };
  W.sigaAbrirNotasCamb = function(){
    if (!ligado()) { alert('O sistema Cambridge está desligado. Para o ligar: Configurações › Regras da educação nacional › Currículo.'); return; }
    var C = cfg(), O = N(), O0 = N(), orig = JSON.stringify(O), ro = !podeLancar(), ab = 'ln', AL = alunos();
    var TS = cambTurmas().filter(minhas), tid = TS[0] ? TS[0].id : '', dis = '', term = '1', lang = 'en', rcAl = '';
    var j = W.sigaJanela('sgCamb', '🎓 Notas Cambridge', 'Percentagens de 0 a 100: a letra aparece sozinha. A coluna Checkpoint guarda o resultado oficial que chega da Cambridge (0 a 50). São as mesmas notas das turmas Cambridge do Notas e Boletins: lançar aqui ou lá dá no mesmo.', [['ln', '✏️ Lançar notas'], ['pa', '📋 Pauta do term'], ['rc', '🎓 Report cards']]);
    j.cx.insertAdjacentHTML('beforeend', '<div class="rp"><span class="av"></span>' + (ro ? '' : '<button class="b g" data-gr>💾 Guardar</button>') + '</div>');
    j.el.__antesFechar = function(){ return JSON.stringify(O) === orig || confirm('Há notas por guardar. Fechar sem guardar?'); };
    function T(){ return TS.filter(function(t){ return t.id === tid; })[0]; }
    function cel(t, d, tr){ O.t[t.id] = O.t[t.id] || {}; O.t[t.id][d] = O.t[t.id][d] || {}; O.t[t.id][d][tr] = O.t[t.id][d][tr] || {}; return O.t[t.id][d][tr]; }
    function ver(t, d, tr, a){ return (((O.t[t.id] || {})[d] || {})[tr] || {})[a] || {}; }
    function sel(){ var t = T(), ds = t ? discsDe(t) : []; if (ds.indexOf(dis) < 0) dis = ds[0] || '';
      return '<div class="bl"><div class="gr"><label class="c">Turma<select data-s="tid">' + TS.map(function(x){ return '<option value="' + x.id + '"' + (x.id === tid ? ' selected' : '') + '>' + esc(nomeT(x)) + '</option>'; }).join('') + '</select></label>' +
        (ab !== 'rc' ? '<label class="c">Disciplina<select data-s="dis">' + ds.map(function(x){ return '<option' + (x === dis ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label><label class="c">Term<select data-s="term">' + ['1', '2', '3'].map(function(x){ return '<option value="' + x + '"' + (x === term ? ' selected' : '') + '>Term ' + x + '</option>'; }).join('') + '</select></label>' : '') +
        (ab === 'rc' ? '<label class="c">Aluno<select data-s="rcAl"><option value="">Todos os alunos da turma</option>' + (t ? t.alunos : []).map(function(a){ return '<option value="' + esc(a) + '"' + (String(a) === String(rcAl) ? ' selected' : '') + '>' + esc((AL[a] || {}).name || a) + '</option>'; }).join('') + '</select></label><label class="c">Língua<select data-s="lang"><option value="en"' + (lang === 'en' ? ' selected' : '') + '>English</option><option value="pt"' + (lang === 'pt' ? ' selected' : '') + '>Português</option></select></label>' : '') + '</div></div>'; }
    function ckTurma(t){ return C.checkpoint.indexOf(stage(t)) >= 0; }
    function ofTurma(t){ return stage(t) === 11 || stage(t) === 13; }
    function desenhar(){
      var h = '';
      if (!TS.length) { j.co.innerHTML = '<div class="ro">' + (!cambTurmas().length ? 'Ainda não há turmas Cambridge. Marque-as em Configurações › Notas Cambridge, ou no Notas e Boletins (🏫 Turmas › Avaliação: Cambridge).' : 'Não há turmas Cambridge atribuídas a si. A Direcção escolhe os professores em Professor › Turmas e disciplinas.') + '</div>'; return; }
      if (ro) h += '<div class="ro">Só para ver: precisa do módulo Notas e Boletins para lançar.</div>';
      h += sel(); var t = T(), preso = t && bloqueado(NB(), t.id, term), dsb = ro || preso ? ' disabled' : '';
      if (!t) { j.co.innerHTML = h; return; }
      if (ab === 'ln') {
        if (!dis) { j.co.innerHTML = h + '<p class="d">Esta turma não tem disciplinas atribuídas a si.</p>'; return; }
        var ck = ckTurma(t) && term === '3', of = ofTurma(t) && term === '3', pw = Math.round(pesoDe(t, C));
        h += (preso ? '<div class="ro">Este term já foi submetido ou aprovado no Notas e Boletins: só a Coordenação o pode devolver para correcção.</div>' : '') + '<div class="bl"><p class="d"><b>' + esc(nomeT(t)) + ' · ' + esc(dis) + ' · Term ' + term + '</b> <span class="chip ir">🎓 Cambridge</span> Term % = classwork ' + pw + '% + term test ' + (100 - pw) + '%.</p><table><tr><th>#</th><th>Aluno</th><th>Classwork %</th><th>Term test %</th><th>Term %</th><th>Letra</th>' + (ck ? '<th>Checkpoint (0–50)</th><th>Banda</th>' : '') + (of ? '<th>Resultado oficial</th>' : '') + '</tr>' +
          t.alunos.map(function(a, i){ var n = ver(t, dis, term, a), p = termPct(n, C, t), L = letra(p, C); return '<tr><td>' + (i + 1) + '</td><td><b>' + esc((AL[a] || {}).name || '(aluno saiu)') + '</b></td>' +
            '<td><input type="number" min="0" max="100" style="width:80px" data-a="' + esc(a) + '" data-k="cw" value="' + esc(n.cw == null ? '' : n.cw) + '"' + dsb + '></td><td><input type="number" min="0" max="100" style="width:80px" data-a="' + esc(a) + '" data-k="tt" value="' + esc(n.tt == null ? '' : n.tt) + '"' + dsb + '></td>' +
            '<td><b data-p="' + esc(a) + '">' + (p === '' ? '' : p) + '</b></td><td><span class="chip" data-l="' + esc(a) + '">' + esc(L) + '</span></td>' +
            (ck ? '<td><input type="number" min="0" max="50" style="width:80px" data-a="' + esc(a) + '" data-k="ck" value="' + esc(n.ck == null ? '' : n.ck) + '"' + dsb + '></td><td data-b="' + esc(a) + '">' + esc(banda(num(n.ck), C)) + '</td>' : '') +
            (of ? '<td><input style="width:90px" data-a="' + esc(a) + '" data-k="of" value="' + esc(n.of || '') + '" placeholder="ex.: A*"' + dsb + '></td>' : '') + '</tr>'; }).join('') + '</table>' +
          (ckTurma(t) && term !== '3' ? '<p class="d" style="margin-top:8px">A coluna Checkpoint aparece no Term 3 (Stage ' + stage(t) + ').</p>' : '') + '</div>';
      }
      if (ab === 'pa') {
        var ds = discsDe(t);
        h += '<div class="bl" style="overflow:auto"><h3>Pauta · ' + esc(nomeT(t)) + ' · Term ' + term + '</h3><table><tr><th>Aluno</th>' + ds.map(function(d){ return '<th>' + esc(d) + '</th>'; }).join('') + '<th>Média</th></tr>' +
          t.alunos.map(function(a){ var s = 0, c = 0; return '<tr><td><b>' + esc((AL[a] || {}).name || a) + '</b></td>' + ds.map(function(d){ var p = termPct(ver(t, d, term, a), C, t); if (p !== '') { s += p; c++; } return '<td>' + (p === '' ? '' : p + ' <small>' + esc(letra(p, C)) + '</small>') + '</td>'; }).join('') + '<td><b>' + (c ? Math.round(s / c) + ' ' + esc(letra(Math.round(s / c), C)) : '') + '</b></td></tr>'; }).join('') + '</table></div>';
      }
      if (ab === 'rc') h += '<div class="bl"><p class="d">O report card mostra os 3 terms de cada disciplina, a nota final do ano (média dos terms lançados) e, no Stage 6 e 9, o Checkpoint.</p><button class="b p" data-rc>🖨 Ver e imprimir report card</button></div>';
      j.co.innerHTML = h;
    }
    function rcHtml(t, ids, L){
      var X = TXT[L], ds = (t.disc || []).map(function(d){ return d.d; }), inst = ''; try { inst = (ev('typeof liveData !== "undefined" && liveData.__config ? liveData.__config : {}') || {}).nome || ''; } catch (e) {}
      if (!inst) { var tt = D.querySelector('#rpInst .nm, .sb-header h1, title'); inst = tt ? tt.textContent : ''; }
      return ids.map(function(a){ var r = AL[a] || {}; var ckv = '';
        var linhas = ds.map(function(d){ var ps = ['1', '2', '3'].map(function(tr){ return termPct(ver(t, d, tr, a), C, t); }), vs = ps.filter(function(p){ return p !== ''; }), f = vs.length ? Math.round(vs.reduce(function(s, p){ return s + p; }, 0) / vs.length) : '', n3 = ver(t, d, '3', a);
          if (num(n3.ck) !== '') ckv += '<tr><td>' + esc(d) + '</td><td>' + n3.ck + '</td><td>' + esc(banda(num(n3.ck), C)) + '</td></tr>';
          return '<tr><td>' + esc(d) + '</td>' + ps.map(function(p){ return '<td>' + (p === '' ? '' : p + '% ' + letra(p, C)) + '</td>'; }).join('') + '<td><b>' + (f === '' ? '' : f + '%') + '</b></td><td><b>' + esc(letra(f, C)) + '</b></td>' + (ofTurma(t) ? '<td>' + esc(n3.of || '') + '</td>' : '') + '</tr>'; }).join('');
        return '<div class="pg"><h1>' + esc(X.rc) + '</h1><p>' + esc(X.cur) + '<br><b>' + esc(X.al) + ':</b> ' + esc(r.name || a) + ' &nbsp; <b>' + esc(X.st) + ':</b> ' + esc(nomeT(t)) + ' &nbsp; <b>' + esc(X.ano) + ':</b> ' + esc(W.sigaAnoLectivo ? W.sigaAnoLectivo() : '') + '</p>' +
          '<table><tr><th>' + X.di + '</th><th>' + X.t1 + '</th><th>' + X.t2 + '</th><th>' + X.t3 + '</th><th>' + X.fi + '</th><th>' + X.le + '</th>' + (ofTurma(t) ? '<th>' + X.of + '</th>' : '') + '</tr>' + linhas + '</table>' +
          (ckv ? '<h3>' + X.ck + '</h3><table><tr><th>' + X.di + '</th><th>0–50</th><th>' + X.ba + '</th></tr>' + ckv + '</table>' : '') +
          '<p><b>' + X.co + ':</b> ______________________________________________</p><br><p>' + X.as1 + ': ____________________ &nbsp;&nbsp; ' + X.as2 + ': ____________________</p></div>'; }).join('');
    }
    function imprimir(){ var t = T(); if (!t) return; var ids = rcAl ? [isNaN(+rcAl) ? rcAl : +rcAl] : t.alunos; if (!ids.length) { alert('A turma não tem alunos.'); return; }
      var w = W.open('', '_blank'); if (!w) { alert('Não foi possível abrir a janela de impressão.'); return; }
      w.document.write('<html><he' + 'ad><meta charset="utf-8"><title>Report card</title><style>body{font-family:Arial,sans-serif;color:#1f2d5c;margin:24px}h1{font-size:20px;margin:0 0 4px}td,th{border:1px solid #ccd;padding:5px 7px;text-align:left;font-size:13px}table{border-collapse:collapse;width:100%;margin:8px 0}.pg{page-break-after:always;margin-bottom:30px}</style><\/head><body>' + rcHtml(t, ids, lang) + '<\/body><\/html>');
      w.document.close(); setTimeout(function(){ try { w.print(); } catch (e) {} }, 300); }
    W.__sigaCambRc = function(){ var t = T(); return t ? rcHtml(t, rcAl ? [isNaN(+rcAl) ? rcAl : +rcAl] : t.alunos, lang) : ''; };   // usado nos testes
    j.el.addEventListener('click', function(e){
      var x = e.target.closest('[data-ab]'); if (x) { ab = x.getAttribute('data-ab'); [].forEach.call(j.el.querySelectorAll('.hd .ab button'), function(b){ b.classList.toggle('on', b === x); }); desenhar(); return; }
      if (e.target.closest('[data-rc]')) { imprimir(); return; }
      if (e.target.closest('[data-gr]')) { if (ro) return; var rr = gravarN(O, O0); if (rr.ok) { O = N(); O0 = N(); orig = JSON.stringify(O); desenhar(); aviso(j, rr.mud ? '✔ Notas guardadas no Notas e Boletins.' + (rr.presos ? ' ' + rr.presos + ' valor(es) não mudaram: esse term já foi submetido ou aprovado.' : '') : 'Nada mudou.'); } else aviso(j, 'Não foi possível guardar (modo só de consulta).', '#b3261e'); }
    });
    j.el.addEventListener('change', function(e){ var x = e.target, s = x.getAttribute('data-s');
      if (s) { if (s === 'tid') tid = x.value; else if (s === 'dis') dis = x.value; else if (s === 'term') term = x.value; else if (s === 'lang') lang = x.value; else if (s === 'rcAl') rcAl = x.value; desenhar(); return; }
      var a = x.getAttribute('data-a'), k = x.getAttribute('data-k'), t = T(); if (!a || !k || !t || ro || bloqueado(NB(), t.id, term)) return;
      var c = cel(t, dis, term), v = k === 'of' ? x.value.trim() : num(x.value), mx = k === 'ck' ? 50 : 100;
      if (k !== 'of' && v !== '' && (v < 0 || v > mx)) { aviso(j, 'O valor tem de estar entre 0 e ' + mx + '.', '#b3261e'); x.value = ''; v = ''; }
      c[a] = c[a] || {}; if (v === '') delete c[a][k]; else c[a][k] = v; if (!Object.keys(c[a]).length) delete c[a];
      var n = c[a] || {}, p = termPct(n, C, t), pe = j.el.querySelector('[data-p="' + a + '"]'), le = j.el.querySelector('[data-l="' + a + '"]'), be = j.el.querySelector('[data-b="' + a + '"]');
      if (pe) pe.textContent = p === '' ? '' : p; if (le) le.textContent = letra(p, C); if (be) be.textContent = banda(num(n.ck), C); aviso(j, 'Há notas por guardar.', '#8a5a00'); });
    desenhar();
  };

  W.sigaAbrirCfgCamb = function(){
    var nd0 = NB(), C0 = cfg(nd0), ro = !U.admin() || U.soLeitura();
    var C = {pesoCW: C0.pesoCW == null ? 50 : C0.pesoCW, cuts: LETRAS.map(function(l, i){ return C0.letras[i] ? C0.letras[i][1] : ''; }), bandas: clone(C0.bandas), cam: {}};
    nd0.turmas.forEach(function(t){ if (t.tipo !== 'qual') C.cam[t.id] = t.tipo === 'cam'; });
    var orig = JSON.stringify(C);
    var j = W.sigaJanela('sgCambCfg', '🎓 Notas Cambridge — configuração', 'Turmas Cambridge, pesos do term, cortes das letras e bandas do Checkpoint. Fica guardado no Notas e Boletins e conta lá também.');
    j.cx.insertAdjacentHTML('beforeend', '<div class="rp"><span class="av"></span>' + (ro ? '' : '<button class="b" data-repor>↺ Repor valores do SIGA</button><button class="b p" data-gr>💾 Guardar</button>') + '</div>');
    j.el.__antesFechar = function(){ return JSON.stringify(C) === orig || confirm('Há alterações por guardar. Fechar sem guardar?'); };
    function temNotas(id){ var n = nd0.notas && nd0.notas[id]; return !!(n && Object.keys(n).length); }
    function desenhar(){ var dsb = ro ? ' disabled' : '', ts = nd0.turmas.filter(function(t){ return t.tipo !== 'qual'; });
      j.co.innerHTML = (ro ? '<div class="ro">Só o administrador pode mudar.</div>' : '') +
        '<div class="bl"><h3>Turmas Cambridge</h3><p class="d">Marcada: a turma lança percentagens de 0 a 100 com letra (aqui e no Notas e Boletins). Sem marca: currículo nacional, notas de 0 a 20.</p>' + (ts.length ? ts.map(function(t){ return '<label style="display:inline-flex;gap:6px;align-items:center;margin:4px 14px 4px 0;font-size:13px"><input type="checkbox" data-cam="' + t.id + '"' + (C.cam[t.id] ? ' checked' : '') + dsb + '> ' + esc(t.classe + (t.letra ? ' ' + t.letra : '')) + (temNotas(t.id) ? ' <small style="color:#8a5a00">(já tem notas)</small>' : '') + '</label>'; }).join('') : '<p class="d">Ainda não há turmas. Crie-as em Professor › Turmas e disciplinas ou no Notas e Boletins.</p>') + '</div>' +
        '<div class="bl"><h3>Peso de cada parte do term</h3><div class="gr"><label class="c" style="max-width:200px">Classwork %<input type="number" min="0" max="100" data-cw value="' + C.pesoCW + '"' + dsb + '></label><label class="c" style="max-width:200px">Term test %<input disabled value="' + (100 - C.pesoCW) + '"></label></div></div>' +
        '<div class="bl"><h3>Cortes das letras</h3><p class="d">A letra é a primeira cuja percentagem mínima o aluno atinge. Deixe em branco as letras que a escola não usa; abaixo da última fica «U».</p><table><tr><th>Letra</th><th>A partir de (%)</th></tr>' + LETRAS.map(function(l, i){ return '<tr><td><b>' + esc(l) + '</b></td><td><input type="number" min="0" max="100" style="width:90px" data-li="' + i + '" value="' + C.cuts[i] + '"' + dsb + '></td></tr>'; }).join('') + '</table></div>' +
        '<div class="bl"><h3>Bandas do Checkpoint (0 a 50)</h3><table><tr><th>Banda</th><th>A partir de</th></tr>' + C.bandas.map(function(b, i){ return '<tr><td><b>' + esc(b[0]) + '</b></td><td><input type="number" min="0" max="50" style="width:90px" data-bi="' + i + '" value="' + b[1] + '"' + dsb + '></td></tr>'; }).join('') + '</table></div>'; }
    function valido(){ var l = C.cuts, fim = false, ant = 101; for (var i = 0; i < l.length; i++) { if (l[i] === '' || l[i] == null) { fim = true; continue; } if (fim) return 'Não deixe letras em branco no meio (por exemplo, E vazio e F preenchido).'; if (+l[i] >= ant) return 'Os cortes das letras têm de descer (ex.: A* 90, A 80, B 70…).'; ant = +l[i]; } if (l[0] === '' || l[0] == null) return 'Preencha pelo menos o corte de A*.'; for (i = 1; i < C.bandas.length; i++) if (C.bandas[i][1] >= C.bandas[i - 1][1]) return 'As bandas têm de descer (ex.: 40, 30, 20, 0).'; return ''; }
    j.el.addEventListener('click', function(e){ if (ro) return;
      if (e.target.closest('[data-repor]')) { if (confirm('Repor os pesos, os cortes e as bandas sugeridos pelo SIGA? (as turmas Cambridge ficam como estão)')) { C.pesoCW = CFG_DEF.pesoCW; C.cuts = CFG_DEF.letras.map(function(x){ return x[1]; }); C.bandas = clone(CFG_DEF.bandas); desenhar(); } return; }
      if (e.target.closest('[data-gr]')) { var m = valido(); if (m) { aviso(j, m, '#b3261e'); return; }
        var mud = Object.keys(C.cam).filter(function(id){ var t = nd0.turmas.filter(function(z){ return z.id === id; })[0]; return t && (t.tipo === 'cam') !== C.cam[id] && temNotas(id); });
        if (mud.length && !confirm('Vai mudar a escala de ' + mud.length + ' turma(s) que já têm notas. As notas não se apagam nem mudam de valor, mas passam a ser lidas na nova escala (0 a 100 ou 0 a 20). Continuar?')) return;
        var nd = NB(); nd.camPeso = C.pesoCW; nd.camLim = C.cuts.filter(function(x){ return x !== '' && x != null; }).join(','); nd.ckBandas = C.bandas;
        nd.turmas.forEach(function(t){ if (C.cam[t.id] === true) t.tipo = 'cam'; else if (C.cam[t.id] === false && t.tipo === 'cam') t.tipo = 'num'; });
        if (gravarNB(nd)) { nd0 = NB(); orig = JSON.stringify(C); desenhar(); aviso(j, '✔ Guardado no Notas e Boletins.'); } else aviso(j, 'Não foi possível guardar.', '#b3261e'); } });
    j.el.addEventListener('change', function(e){ var x = e.target; if (ro) return;
      if (x.hasAttribute('data-cw')) { C.pesoCW = Math.max(0, Math.min(100, Math.round(+x.value || 0))); desenhar(); }
      else if (x.hasAttribute('data-li')) C.cuts[+x.getAttribute('data-li')] = x.value === '' ? '' : Math.max(0, Math.min(100, +x.value || 0));
      else if (x.hasAttribute('data-bi')) C.bandas[+x.getAttribute('data-bi')][1] = +x.value || 0;
      else if (x.hasAttribute('data-cam')) C.cam[x.getAttribute('data-cam')] = x.checked; });
    desenhar();
  };

  // ---------------------------------------------------------------- onde aparece (só com o Cambridge ligado)
  W.__sigaEsp.notascamb = function(M){ return (ligado() && M.notas) ? {i: '🎓', t: 'Notas Cambridge', f: function(){ W.sigaAbrirNotasCamb(); }} : null; };
  var cfgAntes = W.sigaItensCfg;
  W.sigaItensCfg = function(){ var l = cfgAntes ? cfgAntes() : []; if (U.admin() && ligado()) l = l.concat([{i: '🎓', t: 'Notas Cambridge (turmas, pesos e cortes)', f: function(){ W.sigaAbrirCfgCamb(); }}]); return l; };
  W.sigaCartaoArea({cls: 'sg-camb', area: /^(Professor|Teacher|Profesor)$/, ic: '🎓', icn: 'graduation-cap', t: 'Notas Cambridge', d: 'Percentagens, letras, Checkpoint e report cards', mostra: function(){ return ligado() && U.pode('notas'); }, f: function(){ W.sigaAbrirNotasCamb(); }});
  W.sigaCartaoArea({cls: 'sg-cambcfg', area: /^(Configurações|Settings|Configuración)$/, ic: '🎓', icn: 'graduation-cap', t: 'Notas Cambridge', d: 'Turmas Cambridge, pesos, cortes das letras e bandas', mostra: function(){ return ligado() && U.admin(); }, f: function(){ W.sigaAbrirCfgCamb(); }});
})(window);
