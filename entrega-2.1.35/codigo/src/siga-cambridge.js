/* SIGA 2.1.35 (teste) — notas Cambridge.
   Só aparece quando o sistema Cambridge está activado (Configurações › Regras da educação nacional › Currículo).
   - Professor › Notas Cambridge: Lançar notas (classwork % + term test % por term → term %, letra sozinha,
     Checkpoint 0–50 com banda nos Stages 6 e 9), Report cards com 3 terms em inglês ou português.
   - Configurações › Notas Cambridge: cortes das letras, bandas do Checkpoint, pesos e turmas de excepção.
   Guarda à parte (liveData.siga_cambridge). Não mexe no módulo Notas e Boletins nem nas notas nacionais (0 a 20). */
(function (W) {
  if (W.__sigaCambridge) return; W.__sigaCambridge = true;
  var D = W.document, U = W.sigaMenusUtil; if (!U || !W.sigaRegrasEducacao) return;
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
  function cfg(){ var c = ler('siga_cambridge', 'config_v1', null); if (!c || !c.letras) c = clone(CFG_DEF); c.excecoes = c.excecoes || []; if (!(c.pesoCW >= 0 && c.pesoCW <= 100)) c.pesoCW = 50; return c; }
  function letra(p, C){ if (p === '' || p == null || isNaN(p)) return ''; for (var i = 0; i < C.letras.length; i++) if (p >= C.letras[i][1]) return C.letras[i][0]; return C.semLetra || 'U'; }
  function banda(v, C){ if (v === '' || v == null || isNaN(v)) return ''; for (var i = 0; i < C.bandas.length; i++) if (v >= C.bandas[i][1]) return C.bandas[i][0]; return ''; }
  function num(x){ if (x === '' || x == null) return ''; var n = parseFloat(String(x).replace(',', '.')); return isFinite(n) ? n : ''; }
  function termPct(n, C){ var cw = num(n && n.cw), tt = num(n && n.tt); if (cw === '' && tt === '') return ''; if (cw === '') return Math.round(tt); if (tt === '') return Math.round(cw); return Math.round((cw * C.pesoCW + tt * (100 - C.pesoCW)) / 100); }
  W.sigaCambLetra = function(p){ return letra(p, cfg()); };
  W.sigaCambTermPct = function(n){ return termPct(n, cfg()); };

  // ---------------------------------------------------------------- dados
  function N(){ var o = ler('siga_cambridge', 'notas_v1', null) || {}; o.t = o.t || {}; return o; }   // o.t[turmaId][disciplina][term][alunoId] = {cw, tt, ck, of}
  function turmas(){ var o = ler('siga_turmas', 'turmas_v1', null) || {}; return (o.turmas || []).slice().sort(function(a, b){ return (a.classe + a.letra).localeCompare(b.classe + b.letra, 'pt', {numeric: true}); }); }
  function stage(t){ var m = /(\d{1,2})/.exec(t.classe || ''); return m ? +m[1] : 0; }
  function nomeT(t){ var s = stage(t); return (s ? (s <= 9 ? 'Stage ' + s : 'Year ' + s) : t.classe) + ' ' + t.letra + ' (' + t.classe + ')'; }
  function alunos(){ var m = {}; try { ((W.sigaContaLerPag && W.sigaContaLerPag()) || {}).records.forEach(function(r){ m[r.id] = r; }); } catch (e) {} return m; }
  function meuNome(){ var s = U.sess(); return s ? String(s.nome || s.utilizador || '').trim().toLowerCase() : ''; }
  function minhas(t){ if (U.admin()) return true; var n = meuNome(); if (!n) return false; function eu(x){ return String(x || '').trim().toLowerCase() === n; } return eu(t.prof) || eu(t.director) || (t.disc || []).some(function(d){ return eu(d.prof); }); }
  function discsDe(t){ if (U.admin()) return (t.disc || []).map(function(d){ return d.d; }); var n = meuNome(); function eu(x){ return String(x || '').trim().toLowerCase() === n; } return (t.disc || []).filter(function(d){ return eu(d.prof) || (!d.prof && eu(t.prof)) || eu(t.director); }).map(function(d){ return d.d; }); }
  function cambTurmas(){ var C = cfg(); return turmas().filter(function(t){ return C.excecoes.indexOf(t.id) < 0; }); }
  function podeLancar(){ return !U.soLeitura() && (U.admin() || U.pode('notas')); }

  // ---------------------------------------------------------------- janela: Lançar notas e Report cards
  var TXT = {
    pt: {rc: 'Boletim (Report card)', al: 'Aluno', st: 'Turma', ano: 'Ano lectivo', di: 'Disciplina', t1: '1.º term', t2: '2.º term', t3: '3.º term', fi: 'Final', le: 'Letra', ck: 'Checkpoint', ba: 'Banda', of: 'Resultado oficial', co: 'Comentário do(a) professor(a)', as1: 'Director(a) de turma', as2: 'Encarregado(a) de educação', cur: 'Currículo Cambridge International'},
    en: {rc: 'Report card', al: 'Student', st: 'Class', ano: 'School year', di: 'Subject', t1: 'Term 1', t2: 'Term 2', t3: 'Term 3', fi: 'Final', le: 'Grade', ck: 'Checkpoint', ba: 'Band', of: 'Official result', co: 'Teacher\'s comment', as1: 'Class teacher', as2: 'Parent / guardian', cur: 'Cambridge International curriculum'}
  };
  W.sigaAbrirNotasCamb = function(){
    if (!ligado()) { alert('O sistema Cambridge está desligado. Para o ligar: Configurações › Regras da educação nacional › Currículo.'); return; }
    var C = cfg(), O = N(), orig = JSON.stringify(O), ro = !podeLancar(), ab = 'ln', AL = alunos();
    var TS = cambTurmas().filter(minhas), tid = TS[0] ? TS[0].id : '', dis = '', term = '1', lang = 'en', rcAl = '';
    var j = W.sigaJanela('sgCamb', '🎓 Notas Cambridge', 'Percentagens de 0 a 100: a letra aparece sozinha. A coluna Checkpoint guarda o resultado oficial que chega da Cambridge (0 a 50). As notas nacionais (0 a 20) ficam no módulo Notas e Boletins.', [['ln', '✏️ Lançar notas'], ['pa', '📋 Pauta do term'], ['rc', '🎓 Report cards']]);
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
      if (!TS.length) { j.co.innerHTML = '<div class="ro">' + (!turmas().length ? 'Ainda não há turmas. Crie-as em Professor › Turmas e disciplinas.' : !cambTurmas().length ? 'Todas as turmas estão marcadas como excepção (currículo nacional). Pode mudar em Configurações › Notas Cambridge.' : 'Não há turmas Cambridge atribuídas a si. O administrador escolhe os professores em Professor › Turmas e disciplinas.') + '</div>'; return; }
      if (ro) h += '<div class="ro">Só para ver: precisa do módulo Notas e Boletins para lançar.</div>';
      h += sel(); var t = T(), dsb = ro ? ' disabled' : '';
      if (!t) { j.co.innerHTML = h; return; }
      if (ab === 'ln') {
        if (!dis) { j.co.innerHTML = h + '<p class="d">Esta turma não tem disciplinas atribuídas a si.</p>'; return; }
        var ck = ckTurma(t) && term === '3', of = ofTurma(t) && term === '3';
        h += '<div class="bl"><p class="d"><b>' + esc(nomeT(t)) + ' · ' + esc(dis) + ' · Term ' + term + '</b> <span class="chip ir">🎓 Cambridge</span> Term % = classwork ' + C.pesoCW + '% + term test ' + (100 - C.pesoCW) + '%.</p><table><tr><th>#</th><th>Aluno</th><th>Classwork %</th><th>Term test %</th><th>Term %</th><th>Letra</th>' + (ck ? '<th>Checkpoint (0–50)</th><th>Banda</th>' : '') + (of ? '<th>Resultado oficial</th>' : '') + '</tr>' +
          t.alunos.map(function(a, i){ var n = ver(t, dis, term, a), p = termPct(n, C), L = letra(p, C); return '<tr><td>' + (i + 1) + '</td><td><b>' + esc((AL[a] || {}).name || '(aluno saiu)') + '</b></td>' +
            '<td><input type="number" min="0" max="100" style="width:80px" data-a="' + esc(a) + '" data-k="cw" value="' + esc(n.cw == null ? '' : n.cw) + '"' + dsb + '></td><td><input type="number" min="0" max="100" style="width:80px" data-a="' + esc(a) + '" data-k="tt" value="' + esc(n.tt == null ? '' : n.tt) + '"' + dsb + '></td>' +
            '<td><b data-p="' + esc(a) + '">' + (p === '' ? '' : p) + '</b></td><td><span class="chip" data-l="' + esc(a) + '">' + esc(L) + '</span></td>' +
            (ck ? '<td><input type="number" min="0" max="50" style="width:80px" data-a="' + esc(a) + '" data-k="ck" value="' + esc(n.ck == null ? '' : n.ck) + '"' + dsb + '></td><td data-b="' + esc(a) + '">' + esc(banda(num(n.ck), C)) + '</td>' : '') +
            (of ? '<td><input style="width:90px" data-a="' + esc(a) + '" data-k="of" value="' + esc(n.of || '') + '" placeholder="ex.: A*"' + dsb + '></td>' : '') + '</tr>'; }).join('') + '</table>' +
          (ckTurma(t) && term !== '3' ? '<p class="d" style="margin-top:8px">A coluna Checkpoint aparece no Term 3 (Stage ' + stage(t) + ').</p>' : '') + '</div>';
      }
      if (ab === 'pa') {
        var ds = discsDe(t);
        h += '<div class="bl" style="overflow:auto"><h3>Pauta · ' + esc(nomeT(t)) + ' · Term ' + term + '</h3><table><tr><th>Aluno</th>' + ds.map(function(d){ return '<th>' + esc(d) + '</th>'; }).join('') + '<th>Média</th></tr>' +
          t.alunos.map(function(a){ var s = 0, c = 0; return '<tr><td><b>' + esc((AL[a] || {}).name || a) + '</b></td>' + ds.map(function(d){ var p = termPct(ver(t, d, term, a), C); if (p !== '') { s += p; c++; } return '<td>' + (p === '' ? '' : p + ' <small>' + esc(letra(p, C)) + '</small>') + '</td>'; }).join('') + '<td><b>' + (c ? Math.round(s / c) + ' ' + esc(letra(Math.round(s / c), C)) : '') + '</b></td></tr>'; }).join('') + '</table></div>';
      }
      if (ab === 'rc') h += '<div class="bl"><p class="d">O report card mostra os 3 terms de cada disciplina, a nota final do ano (média dos terms lançados) e, no Stage 6 e 9, o Checkpoint.</p><button class="b p" data-rc>🖨 Ver e imprimir report card</button></div>';
      j.co.innerHTML = h;
    }
    function rcHtml(t, ids, L){
      var X = TXT[L], ds = (t.disc || []).map(function(d){ return d.d; }), inst = ''; try { inst = (ev('typeof liveData !== "undefined" && liveData.__config ? liveData.__config : {}') || {}).nome || ''; } catch (e) {}
      if (!inst) { var tt = D.querySelector('#rpInst .nm, .sb-header h1, title'); inst = tt ? tt.textContent : ''; }
      return ids.map(function(a){ var r = AL[a] || {}; var ckv = '';
        var linhas = ds.map(function(d){ var ps = ['1', '2', '3'].map(function(tr){ return termPct(ver(t, d, tr, a), C); }), vs = ps.filter(function(p){ return p !== ''; }), f = vs.length ? Math.round(vs.reduce(function(s, p){ return s + p; }, 0) / vs.length) : '', n3 = ver(t, d, '3', a);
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
      if (e.target.closest('[data-gr]')) { if (gravar('siga_cambridge', 'notas_v1', O)) { orig = JSON.stringify(O); aviso(j, '✔ Notas guardadas.'); } else aviso(j, 'Não foi possível guardar (modo só de consulta).', '#b3261e'); }
    });
    j.el.addEventListener('change', function(e){ var x = e.target, s = x.getAttribute('data-s');
      if (s) { if (s === 'tid') tid = x.value; else if (s === 'dis') dis = x.value; else if (s === 'term') term = x.value; else if (s === 'lang') lang = x.value; else if (s === 'rcAl') rcAl = x.value; desenhar(); return; }
      var a = x.getAttribute('data-a'), k = x.getAttribute('data-k'), t = T(); if (!a || !k || !t || ro) return;
      var c = cel(t, dis, term), v = k === 'of' ? x.value.trim() : num(x.value), mx = k === 'ck' ? 50 : 100;
      if (k !== 'of' && v !== '' && (v < 0 || v > mx)) { aviso(j, 'O valor tem de estar entre 0 e ' + mx + '.', '#b3261e'); x.value = ''; v = ''; }
      c[a] = c[a] || {}; if (v === '') delete c[a][k]; else c[a][k] = v; if (!Object.keys(c[a]).length) delete c[a];
      var n = c[a] || {}, p = termPct(n, C), pe = j.el.querySelector('[data-p="' + a + '"]'), le = j.el.querySelector('[data-l="' + a + '"]'), be = j.el.querySelector('[data-b="' + a + '"]');
      if (pe) pe.textContent = p === '' ? '' : p; if (le) le.textContent = letra(p, C); if (be) be.textContent = banda(num(n.ck), C); aviso(j, 'Há notas por guardar.', '#8a5a00'); });
    desenhar();
  };

  W.sigaAbrirCfgCamb = function(){
    var C = cfg(), orig = JSON.stringify(C), ro = !U.admin() || U.soLeitura();
    var j = W.sigaJanela('sgCambCfg', '🎓 Notas Cambridge — configuração', 'Cortes das letras, bandas do Checkpoint, pesos do term e turmas que continuam no currículo nacional.');
    j.cx.insertAdjacentHTML('beforeend', '<div class="rp"><span class="av"></span>' + (ro ? '' : '<button class="b" data-repor>↺ Repor valores do SIGA</button><button class="b p" data-gr>💾 Guardar</button>') + '</div>');
    j.el.__antesFechar = function(){ return JSON.stringify(C) === orig || confirm('Há alterações por guardar. Fechar sem guardar?'); };
    function desenhar(){ var dsb = ro ? ' disabled' : '', ts = turmas();
      j.co.innerHTML = (ro ? '<div class="ro">Só o administrador pode mudar.</div>' : '') +
        '<div class="bl"><h3>Peso de cada parte do term</h3><div class="gr"><label class="c" style="max-width:200px">Classwork %<input type="number" min="0" max="100" data-cw value="' + C.pesoCW + '"' + dsb + '></label><label class="c" style="max-width:200px">Term test %<input disabled value="' + (100 - C.pesoCW) + '"></label></div></div>' +
        '<div class="bl"><h3>Cortes das letras</h3><p class="d">A letra é a primeira cuja percentagem mínima o aluno atinge. Abaixo da última fica «' + esc(C.semLetra) + '».</p><table><tr><th>Letra</th><th>A partir de (%)</th></tr>' + C.letras.map(function(l, i){ return '<tr><td><b>' + esc(l[0]) + '</b></td><td><input type="number" min="0" max="100" style="width:90px" data-li="' + i + '" value="' + l[1] + '"' + dsb + '></td></tr>'; }).join('') + '</table></div>' +
        '<div class="bl"><h3>Bandas do Checkpoint (0 a 50)</h3><table><tr><th>Banda</th><th>A partir de</th></tr>' + C.bandas.map(function(b, i){ return '<tr><td><b>' + esc(b[0]) + '</b></td><td><input type="number" min="0" max="50" style="width:90px" data-bi="' + i + '" value="' + b[1] + '"' + dsb + '></td></tr>'; }).join('') + '</table></div>' +
        '<div class="bl"><h3>Turmas de excepção</h3><p class="d">Uma turma marcada continua com o currículo nacional (notas de 0 a 20 no módulo Notas e Boletins) e não aparece nas Notas Cambridge.</p>' + (ts.length ? ts.map(function(t){ return '<label style="display:inline-flex;gap:6px;align-items:center;margin:4px 14px 4px 0;font-size:13px"><input type="checkbox" data-ex="' + t.id + '"' + (C.excecoes.indexOf(t.id) >= 0 ? ' checked' : '') + dsb + '> ' + esc(t.classe + ' ' + t.letra) + '</label>'; }).join('') : '<p class="d">Ainda não há turmas.</p>') + '</div>'; }
    function valido(){ for (var i = 1; i < C.letras.length; i++) if (C.letras[i][1] >= C.letras[i - 1][1]) return 'Os cortes das letras têm de descer (ex.: A* 90, A 80, B 70…).'; for (i = 1; i < C.bandas.length; i++) if (C.bandas[i][1] >= C.bandas[i - 1][1]) return 'As bandas têm de descer (ex.: 40, 30, 20, 0).'; return ''; }
    j.el.addEventListener('click', function(e){ if (ro) return;
      if (e.target.closest('[data-repor]')) { if (confirm('Repor os valores sugeridos pelo SIGA? (as turmas de excepção ficam)')) { var ex = C.excecoes; C = clone(CFG_DEF); C.excecoes = ex; desenhar(); } return; }
      if (e.target.closest('[data-gr]')) { var m = valido(); if (m) { aviso(j, m, '#b3261e'); return; } if (gravar('siga_cambridge', 'config_v1', C)) { orig = JSON.stringify(C); aviso(j, '✔ Guardado.'); } else aviso(j, 'Não foi possível guardar.', '#b3261e'); } });
    j.el.addEventListener('change', function(e){ var x = e.target; if (ro) return;
      if (x.hasAttribute('data-cw')) { C.pesoCW = Math.max(0, Math.min(100, Math.round(+x.value || 0))); desenhar(); }
      else if (x.hasAttribute('data-li')) C.letras[+x.getAttribute('data-li')][1] = +x.value || 0;
      else if (x.hasAttribute('data-bi')) C.bandas[+x.getAttribute('data-bi')][1] = +x.value || 0;
      else if (x.hasAttribute('data-ex')) { var id = x.getAttribute('data-ex'); C.excecoes = C.excecoes.filter(function(z){ return z !== id; }); if (x.checked) C.excecoes.push(id); } });
    desenhar();
  };

  // ---------------------------------------------------------------- onde aparece (só com o Cambridge ligado)
  W.__sigaEsp.notascamb = function(M){ return (ligado() && M.notas) ? {i: '🎓', t: 'Notas Cambridge', f: function(){ W.sigaAbrirNotasCamb(); }} : null; };
  var cfgAntes = W.sigaItensCfg;
  W.sigaItensCfg = function(){ var l = cfgAntes ? cfgAntes() : []; if (U.admin() && ligado()) l = l.concat([{i: '🎓', t: 'Notas Cambridge (cortes e excepções)', f: function(){ W.sigaAbrirCfgCamb(); }}]); return l; };
  W.sigaCartaoArea({cls: 'sg-camb', area: /^(Professor|Teacher|Profesor)$/, ic: '🎓', icn: 'graduation-cap', t: 'Notas Cambridge', d: 'Percentagens, letras, Checkpoint e report cards', mostra: function(){ return ligado() && U.pode('notas'); }, f: function(){ W.sigaAbrirNotasCamb(); }});
  W.sigaCartaoArea({cls: 'sg-cambcfg', area: /^(Configurações|Settings|Configuración)$/, ic: '🎓', icn: 'graduation-cap', t: 'Notas Cambridge', d: 'Cortes das letras, bandas e turmas de excepção', mostra: function(){ return ligado() && U.admin(); }, f: function(){ W.sigaAbrirCfgCamb(); }});
})(window);
