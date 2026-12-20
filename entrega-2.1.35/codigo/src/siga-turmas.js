/* SIGA 2.1.34 (teste) — Professor › Turmas e disciplinas, Configurações › Regras da educação nacional
   (com o sistema Cambridge desligado por defeito) e RH › Avaliação de desempenho (critérios em Configurações).
   Tudo novo e guardado à parte (liveData.siga_turmas e liveData.siga_avaliacao): não muda alunos, pagamentos nem notas. */
(function (W) {
  if (W.__sigaTurmas) return; W.__sigaTurmas = true;
  var D = W.document, U = W.sigaMenusUtil; if (!U) return;
  var esc = U.esc, norm = U.norm;
  function ev(s){ return (0, eval)(s); }
  function marcar(){ try { ev('marcarNaoSalvo()'); } catch (e) {} }
  function ler(ns, k, def){ var l = U.LD(); try { var v = l && l[ns] && l[ns].keys && l[ns].keys[k]; return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function gravar(ns, k, o){ var l = U.LD(); if (!l || U.soLeitura()) return false; l[ns] = l[ns] || {}; l[ns].keys = l[ns].keys || {}; l[ns].keys[k] = JSON.stringify(o); marcar(); return true; }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function nid(){ return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function hoje(){ var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function quem(){ var s = U.sess(); return s ? (s.nome || s.utilizador) : ''; }
  function aviso(j, t, cor){ var a = j.el.querySelector('.av'); if (a) { a.textContent = t; a.style.color = cor || '#1e7a45'; } }

  // ================================================================ regras da educação nacional (oficiais por defeito)
  var DISC_P1 = ['Português', 'Matemática', 'Educação Física'];
  var DISC_P2 = ['Português', 'Matemática', 'Ciências Sociais', 'Ciências Naturais', 'Educação Visual e Ofícios', 'Educação Física'];
  var DISC_S1 = ['Português', 'Inglês', 'Matemática', 'Biologia', 'Química', 'Física', 'História', 'Geografia', 'Educação Física', 'Educação Visual', 'TIC'];
  var DISC_S2 = ['Português', 'Inglês', 'Matemática', 'Biologia', 'Química', 'Física', 'História', 'Geografia', 'Filosofia', 'Educação Física', 'TIC'];
  var OFICIAIS = {
    limite: 40,
    classes: [
      {de: 1, ate: 2, nivel: 'Primário · 1.º ciclo', regime: 'mono', disc: DISC_P1, fim: 'Transição'},
      {de: 3, ate: 3, nivel: 'Primário · 1.º ciclo', regime: 'mono', disc: DISC_P1, fim: 'Avaliação final (AF)'},
      {de: 4, ate: 5, nivel: 'Primário · 2.º ciclo', regime: 'mono', disc: DISC_P2, fim: 'Transição'},
      {de: 6, ate: 6, nivel: 'Primário · 2.º ciclo', regime: 'mono', disc: DISC_P2, fim: 'Exame: Português e Matemática'},
      {de: 7, ate: 8, nivel: 'Secundário · 1.º ciclo', regime: 'disc', disc: DISC_S1, fim: 'Transição'},
      {de: 9, ate: 9, nivel: 'Secundário · 1.º ciclo', regime: 'disc', disc: DISC_S1, fim: 'Exame'},
      {de: 10, ate: 11, nivel: 'Secundário · 2.º ciclo', regime: 'disc', disc: DISC_S2, fim: 'Transição'},
      {de: 12, ate: 12, nivel: 'Secundário · 2.º ciclo', regime: 'disc', disc: DISC_S2, fim: 'Exame'}
    ],
    avaliacao: 'Notas de 0 a 20, positiva a partir de 10 · pelo menos 2 ACS e 1 AT por trimestre · sem dispensa nas classes de exame · no Primário, a Educação Física é qualitativa e não entra na média · transição e admissão a exame calculadas sozinhas, como o SIGA já faz hoje.',
    cambridge: {on: false}
  };
  var CAMBRIDGE = [['Stage 1–6', 'Cambridge Primary', 'Professor da turma', 'Checkpoint no Stage 6 (0–50)'], ['Stage 7–9', 'Cambridge Lower Secondary', 'Professor por disciplina', 'Checkpoint no Stage 9 (0–50)'], ['Year 10–11', 'Cambridge Upper Secondary · IGCSE', 'Professor por disciplina', 'IGCSE A* a G'], ['Year 12–13', 'Cambridge Advanced · AS & A Level', 'Professor por disciplina', 'AS a–e · A Level A*–E']];
  function regras(){ var r = ler('siga_turmas', 'regras_v1', null); if (!r || !r.classes) { r = clone(OFICIAIS); r.cambridge = (r && r.cambridge) || {on: false}; } r.cambridge = r.cambridge || {on: false}; if (!(r.limite > 0)) r.limite = 40; return r; }
  W.sigaRegrasEducacao = regras;
  function numClasse(c){ var m = /(\d{1,2})/.exec(String(c || '')); var n = m ? +m[1] : 0; return /ano|mes|mês/i.test(String(c || '')) && !/classe/i.test(String(c || '')) ? 0 : n; }
  function regraDe(c, R){ var n = numClasse(c); R = R || regras(); for (var i = 0; i < R.classes.length; i++) if (n >= R.classes[i].de && n <= R.classes[i].ate) return R.classes[i]; return null; }
  function rotClasse(x){ return x.de === x.ate ? x.de + '.ª' : x.de + '.ª – ' + x.ate + '.ª'; }
  function podeRegras(){ return U.admin() && !U.soLeitura(); }

  W.sigaAbrirRegras = function(){
    var R = regras(), orig = JSON.stringify(R), j = W.sigaJanela('sgRegras', '⚙️ Regras da educação nacional', 'Vêm já com as regras oficiais. A escola pode mudar uma classe, e «Repor regras oficiais» volta ao original.', [['cl', '📚 Por classe'], ['av', '📝 Avaliação'], ['tu', '🏫 Turmas'], ['cu', '🎓 Currículo']]);
    var ab = 'cl', ro = !podeRegras();
    j.cx.insertAdjacentHTML('beforeend', '<div class="rp"><span class="av"></span>' + (ro ? '' : '<button class="b" data-repor>↺ Repor regras oficiais</button><button class="b p" data-gr>💾 Guardar</button>') + '</div>');
    j.el.__antesFechar = function(){ return JSON.stringify(R) === orig || confirm('Há alterações por guardar. Fechar sem guardar?'); };
    function desenhar(){
      var h = ro ? '<div class="ro">Só o administrador pode mudar estas regras.</div>' : '';
      if (ab === 'cl') h += '<div class="bl"><h3>Regras por classe</h3><p class="d">Regime de docência: na monodocência um(a) professor(a) dá todas as disciplinas da turma (pode haver excepções, por exemplo Educação Física). As disciplinas separam-se por vírgulas.</p><table><tr><th>Classe</th><th>Nível e ciclo</th><th>Regime de docência</th><th>Disciplinas</th><th>Fim do ano</th></tr>' +
        R.classes.map(function(x, i){ return '<tr><td><b>' + rotClasse(x) + '</b></td><td>' + esc(x.nivel) + '</td><td><select data-i="' + i + '" data-f="regime"' + (ro ? ' disabled' : '') + '><option value="mono"' + (x.regime === 'mono' ? ' selected' : '') + '>Monodocência</option><option value="disc"' + (x.regime === 'disc' ? ' selected' : '') + '>Professor por disciplina</option></select></td>' +
          '<td><textarea data-i="' + i + '" data-f="disc" rows="3" style="width:100%;min-width:300px"' + (ro ? ' disabled' : '') + '>' + esc(x.disc.join(', ')) + '</textarea></td><td><input data-i="' + i + '" data-f="fim" value="' + esc(x.fim) + '"' + (ro ? ' disabled' : '') + '></td></tr>'; }).join('') + '</table></div>';
      if (ab === 'av') h += '<div class="bl"><h3>Avaliação (Regulamento Geral de Avaliação, DM n.º 7/2019)</h3><p class="d">Texto de referência para a escola. O lançamento de notas continua no módulo Notas e Boletins, como hoje.</p><textarea data-g="avaliacao" rows="5" style="width:100%"' + (ro ? ' disabled' : '') + '>' + esc(R.avaliacao) + '</textarea></div>';
      if (ab === 'tu') h += '<div class="bl"><h3>Turmas</h3><p class="d">Número máximo de alunos por turma, usado em «Formar turmas».</p><label class="c" style="max-width:220px">Limite por turma<input type="number" min="5" max="80" data-g="limite" value="' + R.limite + '"' + (ro ? ' disabled' : '') + '></label></div>';
      if (ab === 'cu') { var c = R.cambridge || {};
        h += '<div class="bl"><p class="d" style="margin:0">Currículo oficial desta instituição</p><h3 style="font-size:20px;margin:4px 0">' + (c.on ? '🎓 Cambridge International' : '🇲🇿 Currículo nacional (MINEDH)') + '</h3>' +
          (c.on ? '<p class="d">Activado por ' + esc(c.por || '') + ' a ' + esc(c.em || '') + '. As regras nacionais ficam guardadas para quando voltar.</p>' + (ro ? '' : '<button class="b" data-camb="0">↩ Voltar ao currículo nacional</button>')
            : '<p class="d">O sistema Cambridge está desligado. Só se liga se a escola seguir o currículo Cambridge.</p>' + (ro ? '' : '<button class="b g" data-camb="1">🎓 Activar sistema Cambridge</button>')) + '</div>';
        if (c.on) h += '<div class="bl"><h3>Estágios Cambridge</h3><table><tr><th>Anos</th><th>Estágio</th><th>Regime de docência</th><th>Avaliação externa</th></tr>' + CAMBRIDGE.map(function(x){ return '<tr><td><b>' + x[0] + '</b></td><td>' + x[1] + '</td><td>' + x[2] + '</td><td>' + x[3] + '</td></tr>'; }).join('') + '</table><p class="d" style="margin-top:8px">Notas internas em percentagem (0 a 100) com letra A* a E; 3 terms. ' + (W.sigaAbrirNotasCamb ? 'As notas Cambridge lançam-se em Professor › Notas Cambridge; os cortes das letras e as turmas de excepção estão em Configurações › Notas Cambridge. As notas nacionais (0 a 20) ficam como estão.' : 'Nesta versão de teste, o Cambridge fica registado e as turmas mostram-no; o lançamento de notas continua igual.') + '</p></div>'; }
      j.co.innerHTML = h;
    }
    j.el.addEventListener('click', function(e){
      var t = e.target.closest('[data-ab]'); if (t) { ab = t.getAttribute('data-ab'); [].forEach.call(j.el.querySelectorAll('.ab button'), function(b){ b.classList.toggle('on', b === t); }); desenhar(); return; }
      if (e.target.closest('[data-repor]')) { if (!confirm('Repor as regras oficiais? As mudanças feitas pela escola nas classes, na avaliação e no limite por turma voltam ao original (o currículo Cambridge fica como está).')) return; var cb = R.cambridge; R = clone(OFICIAIS); R.cambridge = cb; desenhar(); aviso(j, 'Regras oficiais repostas. Carregue em Guardar.', '#8a5a00'); return; }
      var cm = e.target.closest('[data-camb]'); if (cm) { if (cm.getAttribute('data-camb') === '1') { if (!confirm('Activar o sistema Cambridge nesta instituição?\n\nAs regras nacionais ficam guardadas e pode voltar a elas quando quiser.')) return; R.cambridge = Object.assign({}, R.cambridge || {}, {on: true, em: hoje().split('-').reverse().join('/'), por: quem()}); } else { if (!confirm('Voltar ao currículo nacional? As notas Cambridge já lançadas ficam guardadas.')) return; R.cambridge = Object.assign({}, R.cambridge || {}, {on: false}); } desenhar(); aviso(j, 'Carregue em Guardar para ficar.', '#8a5a00'); return; }
      if (e.target.closest('[data-gr]')) { if (gravar('siga_turmas', 'regras_v1', R)) { orig = JSON.stringify(R); aviso(j, '✔ Regras guardadas.'); } else aviso(j, 'Não foi possível guardar (modo só de consulta).', '#b3261e'); }
    });
    j.el.addEventListener('change', function(e){ var x = e.target, i = x.getAttribute('data-i'), f = x.getAttribute('data-f'), g = x.getAttribute('data-g');
      if (i != null && f) { var c = R.classes[+i]; if (f === 'disc') c.disc = x.value.split(',').map(function(s){ return s.trim(); }).filter(Boolean); else c[f] = x.value; }
      if (g === 'limite') R.limite = Math.max(5, Math.min(80, +x.value || 40)); else if (g) R[g] = x.value; });
    desenhar();
  };

  // ================================================================ turmas e disciplinas
  function T(){ var o = ler('siga_turmas', 'turmas_v1', null) || {}; o.turmas = o.turmas || []; return o; }
  function pag(){ try { return W.sigaContaLerPag ? W.sigaContaLerPag() : null; } catch (e) { return null; } }
  function alunos(){ return ((pag() || {}).records || []).filter(function(r){ return r && r.name && !/Saiu|Transferid/.test(r.status || ''); }); }
  function unidNome(s){ var o = pag() || {}, m = /^Escola (\d+)$/.exec(s || ''); return m && o.schoolNames && o.schoolNames[+m[1] - 1] ? o.schoolNames[+m[1] - 1] : (s || ''); }
  function classes(){ var s = {}; alunos().forEach(function(r){ if (r.classe && String(r.classe).trim()) s[String(r.classe).trim()] = 1; }); T().turmas.forEach(function(t){ s[t.classe] = 1; });
    return Object.keys(s).sort(function(a, b){ var na = numClasse(a), nb = numClasse(b); return (na && nb) ? na - nb : (na ? 1 : nb ? -1 : a.localeCompare(b, 'pt', {numeric: true})); }); }
  function digitos(t){ var d = String(t || '').replace(/\D/g, ''); return d.length > 9 ? d.slice(-9) : d; }
  function professores(o){ var s = {}; U.usuarios().forEach(function(u){ if (u.ativo !== false && /professor|educador|coordenacao/.test(u.funcao || '')) s[u.nome || u.utilizador] = 1; }); (o || T()).turmas.forEach(function(t){ if (t.prof) s[t.prof] = 1; (t.disc || []).forEach(function(d){ if (d.prof) s[d.prof] = 1; }); }); return Object.keys(s).filter(Boolean).sort(function(a, b){ return a.localeCompare(b, 'pt'); }); }
  function podeTurmas(){ return !U.soLeitura() && (U.admin() || U.pode('notas') || U.pode('diario')); }
  function novaTurma(classe, letra, unidade){ var rg = regraDe(classe); return {id: nid(), classe: classe, letra: letra, unidade: unidade || '', prof: '', director: '', turno: 'Manhã', alunos: [], disc: (rg ? rg.disc : []).map(function(d){ return {d: d, prof: '', tempos: ''}; })}; }
  function nomeT(t){ return t.classe + ' ' + t.letra; }
  var LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  W.sigaAbrirTurmas = function(){
    var O = T(), R = regras(), orig = JSON.stringify(O), ro = !podeTurmas(), cl = null, tu = null, sub = 'al', ab = 'tu', prop = null;
    var j = W.sigaJanela('sgTurmas', '🏫 Turmas e disciplinas', 'Ano lectivo ' + (W.sigaAnoLectivo ? W.sigaAnoLectivo() : '') + (R.cambridge && R.cambridge.on ? ' · currículo Cambridge' : ' · currículo nacional') + '. Regras em Configurações › Regras da educação nacional.', [['tu', '🏫 Turmas'], ['di', '📚 Disciplinas'], ['pr', '🧑‍🏫 Professores']]);
    j.cx.insertAdjacentHTML('beforeend', '<div class="rp"><span class="av"></span>' + (ro ? '' : '<button class="b p" data-gr>💾 Guardar</button>') + '</div>');
    j.el.__antesFechar = function(){ return JSON.stringify(O) === orig || confirm('Há alterações por guardar. Fechar sem guardar?'); };
    var AL = alunos(), PORID = {}; AL.forEach(function(r){ PORID[r.id] = r; });
    function daClasse(c){ return AL.filter(function(r){ return String(r.classe || '').trim() === c; }); }
    function turmasDe(c){ return O.turmas.filter(function(t){ return t.classe === c; }).sort(function(a, b){ return a.letra.localeCompare(b.letra); }); }
    function semTurma(c){ var em = {}; turmasDe(c).forEach(function(t){ t.alunos.forEach(function(id){ em[id] = 1; }); }); return daClasse(c).filter(function(r){ return !em[r.id]; }); }
    function dl(){ return '<datalist id="sgProfs">' + professores(O).map(function(p){ return '<option value="' + esc(p) + '">'; }).join('') + '</datalist>'; }
    function barra(n, lim){ var p = Math.min(100, Math.round(100 * n / (lim || 40))); return '<div style="height:7px;border-radius:4px;background:#e3e8ef;margin:8px 0"><div style="height:7px;border-radius:4px;width:' + p + '%;background:' + (p >= 100 ? '#c0392b' : '#1e9e5a') + '"></div></div>'; }
    function desenhar(){
      var h = (ro ? '<div class="ro">Só para ver: precisa do módulo Notas (ou Diário) ou de ser administrador para mudar turmas.</div>' : '') + dl();
      var cls = classes();
      if (ab === 'tu') {
        if (!cl && cls.length) cl = cls[0];
        h += '<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start"><div class="bl" style="flex:0 0 190px;margin:0"><h3>Classes</h3>' + (cls.length ? cls.map(function(c){ return '<button class="b" data-cl="' + esc(c) + '" style="display:block;width:100%;text-align:left;margin-top:6px' + (c === cl ? ';background:#5b2d9e;color:#fff;border-color:#5b2d9e' : '') + '">' + esc(c) + ' · ' + turmasDe(c).length + '</button>'; }).join('') : '<p class="d">Ainda não há alunos com classe na ficha.</p>') + '</div><div style="flex:1 1 420px;min-width:0">';
        if (prop) h += formarHtml();
        else if (tu) h += turmaHtml(tu);
        else if (cl) { var ts = turmasDe(cl), sem = semTurma(cl), rg = regraDe(cl, R);
          h += '<p class="d" style="font-size:13px"><b>' + esc(cl) + '</b> · ' + ts.length + (ts.length === 1 ? ' turma' : ' turmas') + ' · ' + daClasse(cl).length + ' alunos' + (rg ? ' · ' + (rg.regime === 'mono' ? 'monodocência' : 'professor por disciplina') : '') + '</p>' +
            (ro ? '' : '<div class="gr" style="margin-bottom:10px"><button class="b p" data-nova>+ Nova turma</button><button class="b g" data-formar>⚙ Formar turmas</button></div>') +
            '<div class="gr">' + ts.map(function(t){ return '<div class="bl" style="flex:1 1 230px;margin:0"><h3>' + esc(nomeT(t)) + '</h3><p class="d" style="margin:0">' + (rg && rg.regime === 'disc' ? 'Director(a) de turma: <b>' + esc(t.director || '—') + '</b>' : 'Professor(a) da turma: <b>' + esc(t.prof || '—') + '</b>') + (t.unidade ? ' · ' + esc(unidNome(t.unidade)) : '') + '</p>' + barra(t.alunos.length, R.limite) + '<p class="d">' + t.alunos.length + ' de ' + R.limite + ' alunos' + (t.alunos.length >= R.limite ? ' · <span class="chip ir">cheia</span>' : '') + '</p><button class="b p" data-abrir="' + t.id + '">Abrir turma</button></div>'; }).join('') + '</div>' +
            (sem.length ? '<p class="d" style="margin-top:10px">⚠ ' + sem.length + (sem.length === 1 ? ' aluno desta classe ainda não tem turma.' : ' alunos desta classe ainda não têm turma.') + (ro || !ts.length ? '' : ' <button class="b" data-livres>Pôr nas turmas com lugar</button>') + '</p>' : '') +
            '<p class="d" style="margin-top:12px">As turmas formam-se a partir da classe na ficha de cada aluno. «Formar turmas» propõe a divisão pelo limite por turma; nada fica criado até confirmar.</p>'; }
        h += '</div></div>';
      }
      if (ab === 'di') { h += '<div class="bl"><h3>Disciplinas por classe (das regras)</h3><table><tr><th>Classe</th><th>Regime</th><th>Disciplinas</th></tr>' + R.classes.map(function(x){ return '<tr><td><b>' + rotClasse(x) + '</b></td><td>' + (x.regime === 'mono' ? 'Monodocência' : 'Professor por disciplina') + '</td><td>' + esc(x.disc.join(', ')) + '</td></tr>'; }).join('') + '</table><p class="d" style="margin-top:8px">Para mudar, use Configurações › Regras da educação nacional. Cada turma pode acrescentar disciplinas.</p></div>'; }
      if (ab === 'pr') { var P = {}; O.turmas.forEach(function(t){ var rg = regraDe(t.classe, R); if (t.prof) (P[t.prof] = P[t.prof] || []).push(nomeT(t) + (rg && rg.regime === 'disc' ? '' : ' (todas)')); if (t.director) (P[t.director] = P[t.director] || []).push('Director(a) de ' + nomeT(t)); (t.disc || []).forEach(function(d){ if (d.prof) (P[d.prof] = P[d.prof] || []).push(nomeT(t) + ' · ' + d.d); }); });
        var ks = Object.keys(P).sort(function(a, b){ return a.localeCompare(b, 'pt'); });
        h += '<div class="bl"><h3>Professores e o que dão</h3>' + (ks.length ? '<table><tr><th>Professor(a)</th><th>Turmas e disciplinas</th></tr>' + ks.map(function(k){ return '<tr><td><b>' + esc(k) + '</b></td><td>' + P[k].map(function(x){ return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</td></tr>'; }).join('') + '</table>' : '<p class="d">Ainda não há professores escolhidos nas turmas.</p>') + '</div>'; }
      j.co.innerHTML = h;
    }
    function turmaHtml(id){
      var t = O.turmas.filter(function(x){ return x.id === id; })[0]; if (!t) { tu = null; return ''; } var rg = regraDe(t.classe, R), mono = !rg || rg.regime === 'mono', dis = ro ? ' disabled' : '';
      var h = '<p class="d"><a href="#" data-volta>← ' + esc(t.classe) + '</a> › <b>' + esc(nomeT(t)) + '</b></p><div class="bl"><h3>' + esc(nomeT(t)) + '</h3><p class="d">' + t.alunos.length + ' de ' + R.limite + ' alunos · ' + (mono ? 'monodocência' : 'professor por disciplina') + '</p><div class="gr">' +
        ['al', 'di', 'da'].map(function(k, i){ return '<button class="b' + (sub === k ? ' p' : '') + '" data-sub="' + k + '">' + ['👥 Alunos (' + t.alunos.length + ')', '📚 Disciplinas e professores (' + t.disc.length + ')', '⚙ Dados da turma'][i] + '</button>'; }).join('') + '</div></div>';
      if (sub === 'al') { var outras = turmasDe(t.classe).filter(function(x){ return x.id !== t.id; }), sem = semTurma(t.classe);
        h += '<div class="bl"><table><tr><th>Aluno</th><th>Sexo</th><th>' + (ro ? '' : 'Mudar de turma') + '</th></tr>' + t.alunos.map(function(aid){ var r = PORID[aid]; return '<tr><td>' + esc(r ? r.name : '(aluno saiu)') + '</td><td>' + esc(r && r.sexo || '') + '</td><td>' + (ro ? '' : '<select data-mv="' + esc(aid) + '"><option value="">—</option>' + outras.map(function(x){ return '<option value="' + x.id + '">' + esc(nomeT(x)) + '</option>'; }).join('') + '<option value="_sai">Tirar da turma</option></select>') + '</td></tr>'; }).join('') + '</table>' +
          (ro || !sem.length ? '' : '<div class="gr" style="margin-top:10px"><select data-junta><option value="">+ Juntar aluno desta classe sem turma…</option>' + sem.map(function(r){ return '<option value="' + esc(r.id) + '">' + esc(r.name) + '</option>'; }).join('') + '</select></div>') + '</div>'; }
      if (sub === 'di') {
        h += '<div class="bl">' + (mono ? '<label class="c" style="max-width:340px">Professor(a) da turma (dá todas as disciplinas)<input list="sgProfs" data-t="prof" value="' + esc(t.prof) + '"' + dis + '></label><p class="d" style="margin-top:8px">Excepção: escreva outro(a) professor(a) só na disciplina que for dada por outra pessoa (por exemplo Educação Física). Em branco = professor(a) da turma.</p>' : '') +
          '<table><tr><th>Disciplina</th><th>Professor(a)</th><th>Tempos por semana</th><th></th></tr>' + t.disc.map(function(d, i){ return '<tr><td><b>' + esc(d.d) + '</b></td><td>' + '<input list="sgProfs" data-di="' + i + '" data-f="prof" value="' + esc(d.prof) + '" placeholder="' + (mono ? esc(t.prof || 'professor(a) da turma') : 'escolher professor') + '"' + (!mono && !d.prof ? ' style="background:#fff4d6;border-color:#e3a21a"' : '') + dis + '></td><td><input type="number" min="0" max="20" style="width:80px" data-di="' + i + '" data-f="tempos" value="' + esc(d.tempos) + '"' + dis + '></td><td>' + (ro ? '' : '<button class="b del" data-tira="' + i + '">✕</button>') + '</td></tr>'; }).join('') + '</table>' +
          (ro ? '' : '<div class="gr" style="margin-top:10px"><input placeholder="Nova disciplina" data-novad style="max-width:240px"><button class="b" data-acrd>+ Acrescentar disciplina</button></div>') + '</div>'; }
      if (sub === 'da') h += '<div class="bl"><div class="gr"><label class="c">Letra<input data-t="letra" value="' + esc(t.letra) + '"' + dis + '></label><label class="c">Turno<select data-t="turno"' + dis + '>' + ['Manhã', 'Tarde', 'Noite'].map(function(x){ return '<option' + (t.turno === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>' + (mono ? '' : '<label class="c">Director(a) de turma<input list="sgProfs" data-t="director" value="' + esc(t.director) + '"' + dis + '></label>') + '<label class="c">Sala<input data-t="sala" value="' + esc(t.sala || '') + '"' + dis + '></label></div>' + (ro ? '' : '<p style="margin-top:12px"><button class="b del" data-apagar>Apagar esta turma</button> <span class="d">(os alunos ficam sem turma; não apaga nenhum aluno)</span></p>') + '</div>';
      return h;
    }
    // ---------- formar turmas (proposta; nada fica criado até confirmar)
    function propor(c){
      var al = daClasse(c), n = al.length; if (!n) return null; var lim = R.limite || 40, N = Math.max(1, Math.ceil(n / lim));
      var grupos = {}, lista = []; al.forEach(function(r){ var k = digitos(r.phone); k = k.length >= 7 ? 't' + k : 'a' + r.id; if (!grupos[k]) { grupos[k] = []; lista.push(grupos[k]); } grupos[k].push(r); });
      lista.sort(function(a, b){ return b.length - a.length; });
      var ts = []; for (var i = 0; i < N; i++) ts.push({letra: LETRAS[i], al: []});
      function sx(r){ return /^f/i.test(r.sexo || '') ? 'F' : /^m/i.test(r.sexo || '') ? 'M' : ''; }
      lista.forEach(function(g){ var f = g.filter(function(r){ return sx(r) === 'F'; }).length; ts.sort(function(a, b){ if (a.al.length !== b.al.length) return a.al.length - b.al.length; var fa = a.al.filter(function(r){ return sx(r) === 'F'; }).length, fb = b.al.filter(function(r){ return sx(r) === 'F'; }).length; return f > g.length / 2 ? fa - fb : fb - fa; }); ts[0].al = ts[0].al.concat(g); });
      ts.sort(function(a, b){ return a.letra.localeCompare(b.letra); });
      return {classe: c, n: n, lim: lim, ts: ts};
    }
    function formarHtml(){
      var p = prop, ex = turmasDe(p.classe).length;
      return '<div class="bl"><h3>Formar turmas da ' + esc(p.classe) + '</h3><p class="d">' + p.n + ' alunos com esta classe · limite por turma: ' + p.lim + ' (em Configurações › Regras)</p><span class="chip ir">Proposta do SIGA: ' + p.ts.length + (p.ts.length === 1 ? ' turma' : ' turmas') + '</span> <span class="d">Divide por igual, mantém os irmãos juntos (mesmo telefone do encarregado) e equilibra raparigas e rapazes.</span></div><div class="gr">' +
        p.ts.map(function(t){ var f = t.al.filter(function(r){ return /^f/i.test(r.sexo || ''); }).length, m = t.al.filter(function(r){ return /^m/i.test(r.sexo || ''); }).length; return '<div class="bl" style="flex:1 1 200px;margin:0"><h3>' + esc(p.classe + ' ' + t.letra) + '</h3><p class="d">' + t.al.length + ' alunos' + (f + m ? ' · ' + f + ' raparigas · ' + m + ' rapazes' : '') + '</p>' + barra(t.al.length, p.lim) + '<details><summary class="d">Ver alunos</summary><ul style="font-size:12.5px;margin:4px 0 0;padding-left:18px">' + t.al.map(function(r){ return '<li>' + esc(r.name) + '</li>'; }).join('') + '</ul></details></div>'; }).join('') +
        '</div><div class="bl" style="margin-top:12px"><p class="d">Nada fica criado até confirmar.' + (ex ? ' Esta classe já tem ' + ex + (ex === 1 ? ' turma' : ' turmas') + ': confirmar refaz a distribuição dos alunos (os professores e as disciplinas das turmas com a mesma letra ficam).' : '') + ' Depois, carregue em Guardar.</p><button class="b" data-cancf>Cancelar</button> <button class="b p" data-conff>✔ Confirmar</button></div>';
    }
    function confirmar(){
      var p = prop, velhas = turmasDe(p.classe), novas = [];
      p.ts.forEach(function(x){ var t = velhas.filter(function(v){ return v.letra === x.letra; })[0] || novaTurma(p.classe, x.letra); t.alunos = x.al.map(function(r){ return r.id; }); novas.push(t); });
      O.turmas = O.turmas.filter(function(t){ return t.classe !== p.classe; }).concat(novas); prop = null; aviso(j, 'Turmas formadas. Carregue em Guardar para ficarem.', '#8a5a00');
    }
    function turma(){ return O.turmas.filter(function(x){ return x.id === tu; })[0]; }
    j.el.addEventListener('click', function(e){
      var x = e.target.closest('[data-ab]'); if (x) { ab = x.getAttribute('data-ab'); [].forEach.call(j.el.querySelectorAll('.hd .ab button'), function(b){ b.classList.toggle('on', b === x); }); desenhar(); return; }
      x = e.target.closest('[data-cl]'); if (x) { cl = x.getAttribute('data-cl'); tu = null; prop = null; desenhar(); return; }
      x = e.target.closest('[data-abrir]'); if (x) { tu = x.getAttribute('data-abrir'); sub = 'al'; desenhar(); return; }
      if (e.target.closest('[data-volta]')) { e.preventDefault(); tu = null; desenhar(); return; }
      x = e.target.closest('[data-sub]'); if (x) { sub = x.getAttribute('data-sub'); desenhar(); return; }
      if (e.target.closest('[data-gr]')) { if (gravar('siga_turmas', 'turmas_v1', O)) { orig = JSON.stringify(O); aviso(j, '✔ Turmas guardadas.'); } else aviso(j, 'Não foi possível guardar (modo só de consulta).', '#b3261e'); return; }
      if (ro) return;
      if (e.target.closest('[data-nova]')) { var ls = turmasDe(cl).map(function(t){ return t.letra; }), L = LETRAS.split('').filter(function(l){ return ls.indexOf(l) < 0; })[0] || String(ls.length + 1); var t0 = novaTurma(cl, L); O.turmas.push(t0); tu = t0.id; sub = 'da'; desenhar(); return; }
      if (e.target.closest('[data-formar]')) { prop = propor(cl); if (!prop) { alert('Não há alunos com a classe «' + cl + '» nas fichas.'); } tu = null; desenhar(); return; }
      if (e.target.closest('[data-cancf]')) { prop = null; desenhar(); return; }
      if (e.target.closest('[data-conff]')) { confirmar(); desenhar(); return; }
      if (e.target.closest('[data-livres]')) { var ts = turmasDe(cl), n = 0; semTurma(cl).forEach(function(r){ ts.sort(function(a, b){ return a.alunos.length - b.alunos.length; }); if (ts[0].alunos.length < R.limite) { ts[0].alunos.push(r.id); n++; } }); aviso(j, n + ' alunos postos nas turmas com lugar. Carregue em Guardar.', '#8a5a00'); desenhar(); return; }
      var t = turma(); if (!t) return;
      x = e.target.closest('[data-tira]'); if (x) { t.disc.splice(+x.getAttribute('data-tira'), 1); desenhar(); return; }
      if (e.target.closest('[data-acrd]')) { var inp = j.el.querySelector('[data-novad]'), v = inp && inp.value.trim(); if (v) { t.disc.push({d: v, prof: '', tempos: ''}); desenhar(); } return; }
      if (e.target.closest('[data-apagar]')) { if (confirm('Apagar a turma ' + nomeT(t) + '? Os alunos ficam sem turma (nenhum aluno é apagado).')) { O.turmas = O.turmas.filter(function(z){ return z !== t; }); tu = null; desenhar(); } return; }
    });
    j.el.addEventListener('change', function(e){ var x = e.target, t = turma(); if (!t || ro) return;
      if (x.hasAttribute('data-t')) { t[x.getAttribute('data-t')] = x.value.trim(); if (x.getAttribute('data-t') === 'letra') desenhar(); return; }
      if (x.hasAttribute('data-di')) { t.disc[+x.getAttribute('data-di')][x.getAttribute('data-f')] = x.value.trim(); return; }
      if (x.hasAttribute('data-mv') && x.value) { var aid = x.getAttribute('data-mv'), id2 = x.value; t.alunos = t.alunos.filter(function(a){ return String(a) !== String(aid); }); if (id2 !== '_sai') O.turmas.forEach(function(z){ if (z.id === id2) z.alunos.push(isNaN(+aid) ? aid : +aid); }); desenhar(); return; }
      if (x.hasAttribute('data-junta') && x.value) { var v = x.value; t.alunos.push(isNaN(+v) ? v : +v); desenhar(); }
    });
    desenhar();
  };

  // ================================================================ avaliação de desempenho (RH)
  var CRIT_DEF = {
    periodicidade: 'Trimestral', escala: ['Insuficiente', 'Suficiente', 'Bom', 'Muito bom', 'Excelente'],
    grupos: [
      {id: 'ens', nome: 'Professores e educadores', criterios: [['Pontualidade e assiduidade', 15], ['Preparação das aulas e actividades', 20], ['Relação com as crianças', 20], ['Registos (chamada, notas, diário)', 15], ['Trabalho em equipa', 10], ['Comunicação com os encarregados', 10], ['Formação e iniciativa', 10]]},
      {id: 'adm', nome: 'Secretaria e administração', criterios: [['Pontualidade e assiduidade', 20], ['Qualidade e rigor do trabalho', 25], ['Atendimento às famílias', 20], ['Organização dos documentos', 15], ['Trabalho em equipa', 10], ['Iniciativa', 10]]},
      {id: 'apo', nome: 'Apoio (cozinha, limpeza, guarda, motorista)', criterios: [['Pontualidade e assiduidade', 25], ['Cumprimento das tarefas', 25], ['Higiene e segurança', 20], ['Cuidado com o material', 15], ['Relação com as pessoas', 15]]}
    ]};
  function AV(){ var o = ler('siga_avaliacao', 'avaliacao_v1', null) || {}; if (!o.cfg || !o.cfg.grupos) o.cfg = clone(CRIT_DEF); o.avals = o.avals || []; return o; }
  function podeAv(){ return !U.soLeitura() && (U.admin() || U.pode('rh')); }
  function grupoDe(cfg, id){ return cfg.grupos.filter(function(g){ return g.id === id; })[0] || cfg.grupos[0]; }
  function nota(a, cfg){ var g = grupoDe(cfg, a.grupo), s = 0, p = 0; (g ? g.criterios : []).forEach(function(c){ var v = +(a.notas || {})[c[0]]; if (v > 0) { s += v * c[1]; p += c[1]; } }); return p ? Math.round(s / p * 10) / 10 : 0; }
  function periodos(){ var a = String(new Date().getFullYear()); return ['1.º trimestre ' + a, '2.º trimestre ' + a, '3.º trimestre ' + a, 'Ano ' + a]; }
  function pessoas(o){ var s = {}; U.usuarios().forEach(function(u){ if (u.ativo !== false) s[u.nome || u.utilizador] = 1; }); o.avals.forEach(function(a){ s[a.pessoa] = 1; }); return Object.keys(s).filter(Boolean).sort(function(a, b){ return a.localeCompare(b, 'pt'); }); }

  W.sigaAbrirAvaliacao = function(){
    var O = AV(), orig = JSON.stringify(O), ro = !podeAv(), ab = 'li', ed = null, filtro = '';
    var j = W.sigaJanela('sgAval', '⭐ Avaliação de desempenho', 'Avaliação da equipa por critérios com peso, nota de 1 a 5. Os critérios mudam-se em Configurações › Critérios da avaliação de desempenho.', [['li', '📋 Avaliações'], ['re', '📈 Relatório']]);
    j.cx.insertAdjacentHTML('beforeend', '<div class="rp"><span class="av"></span>' + (ro ? '' : '<button class="b p" data-gr>💾 Guardar</button>') + '</div>');
    j.el.__antesFechar = function(){ return JSON.stringify(O) === orig || confirm('Há alterações por guardar. Fechar sem guardar?'); };
    var cfg = O.cfg, esc5 = cfg.escala;
    function desenhar(){
      var h = (ro ? '<div class="ro">Só para ver: precisa do módulo Recursos Humanos ou de ser administrador.</div>' : '') + '<datalist id="sgPess">' + pessoas(O).map(function(p){ return '<option value="' + esc(p) + '">'; }).join('') + '</datalist>';
      if (ed) { var a = ed, g = grupoDe(cfg, a.grupo), dis = ro ? ' disabled' : '';
        h += '<p class="d"><a href="#" data-volta>← Avaliações</a></p><div class="bl"><div class="gr"><label class="c">Pessoa<input list="sgPess" data-a="pessoa" value="' + esc(a.pessoa) + '"' + dis + '></label><label class="c">Grupo de funções<select data-a="grupo"' + dis + '>' + cfg.grupos.map(function(x){ return '<option value="' + x.id + '"' + (x.id === a.grupo ? ' selected' : '') + '>' + esc(x.nome) + '</option>'; }).join('') + '</select></label><label class="c">Período<input list="sgPer" data-a="periodo" value="' + esc(a.periodo) + '"' + dis + '><datalist id="sgPer">' + periodos().map(function(p){ return '<option value="' + p + '">'; }).join('') + '</datalist></label><label class="c">Avaliador(a)<input data-a="avaliador" value="' + esc(a.avaliador) + '"' + dis + '></label></div></div>' +
          '<div class="bl"><h3>Critérios</h3><table><tr><th>Critério</th><th>Peso</th><th>Nota (1 a 5)</th></tr>' + g.criterios.map(function(c){ var v = +(a.notas || {})[c[0]] || 0; return '<tr><td>' + esc(c[0]) + '</td><td>' + c[1] + '%</td><td>' + [1, 2, 3, 4, 5].map(function(n){ return '<button class="b' + (v === n ? ' p' : '') + '" data-nt="' + esc(c[0]) + '" data-v="' + n + '" title="' + esc(esc5[n - 1] || '') + '"' + dis + '>' + n + '</button> '; }).join('') + '</td></tr>'; }).join('') + '</table>' +
          '<p style="font-size:15px;margin:10px 0 0">Nota final: <b>' + (nota(a, cfg) || '—') + '</b> ' + (nota(a, cfg) ? '<span class="chip">' + esc(esc5[Math.min(4, Math.max(0, Math.round(nota(a, cfg)) - 1))] || '') + '</span>' : '') + '</p></div>' +
          '<div class="bl"><div class="gr"><label class="c">Pontos fortes<textarea rows="3" data-a="fortes"' + dis + '>' + esc(a.fortes || '') + '</textarea></label><label class="c">A melhorar<textarea rows="3" data-a="melhorar"' + dis + '>' + esc(a.melhorar || '') + '</textarea></label><label class="c">Metas para o próximo período<textarea rows="3" data-a="metas"' + dis + '>' + esc(a.metas || '') + '</textarea></label></div>' +
          '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13px"><input type="checkbox" data-a="conhecimento"' + (a.conhecimento ? ' checked' : '') + dis + '> A pessoa avaliada tomou conhecimento</label><p style="margin-top:10px"><button class="b" data-imp>🖨 Imprimir</button> ' + (ro ? '' : '<button class="b del" data-apg>Apagar avaliação</button>') + '</p></div>';
      } else if (ab === 'li') {
        var l = O.avals.filter(function(a){ return !filtro || a.periodo === filtro; });
        h += '<div class="gr" style="margin-bottom:10px">' + (ro ? '' : '<button class="b p" data-nova>+ Nova avaliação</button>') + '<select data-filtro><option value="">Todos os períodos</option>' + Object.keys(O.avals.reduce(function(s, a){ s[a.periodo] = 1; return s; }, {})).map(function(p){ return '<option' + (p === filtro ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select></div>' +
          (l.length ? '<table><tr><th>Pessoa</th><th>Grupo</th><th>Período</th><th>Nota final</th><th>Tomou conhecimento</th><th></th></tr>' + l.map(function(a){ var n = nota(a, cfg); return '<tr><td><b>' + esc(a.pessoa) + '</b></td><td>' + esc(grupoDe(cfg, a.grupo).nome) + '</td><td>' + esc(a.periodo) + '</td><td>' + (n ? n + ' · ' + esc(esc5[Math.min(4, Math.max(0, Math.round(n) - 1))] || '') : '—') + '</td><td>' + (a.conhecimento ? '✔' : '') + '</td><td><button class="b" data-ed="' + a.id + '">Abrir</button></td></tr>'; }).join('') + '</table>' : '<p class="d">Ainda não há avaliações.</p>');
      } else {
        var P = {}; O.avals.forEach(function(a){ var n = nota(a, cfg); if (!n) return; (P[a.pessoa] = P[a.pessoa] || {}); P[a.pessoa][a.periodo] = n; });
        var pers = Object.keys(O.avals.reduce(function(s, a){ s[a.periodo] = 1; return s; }, {}));
        var C = {}; O.avals.forEach(function(a){ Object.keys(a.notas || {}).forEach(function(k){ var v = +a.notas[k]; if (v > 0) { C[k] = C[k] || [0, 0]; C[k][0] += v; C[k][1]++; } }); });
        h += '<div class="bl"><h3>Nota final por pessoa e período</h3>' + (Object.keys(P).length ? '<table><tr><th>Pessoa</th>' + pers.map(function(p){ return '<th>' + esc(p) + '</th>'; }).join('') + '</tr>' + Object.keys(P).sort().map(function(k){ return '<tr><td><b>' + esc(k) + '</b></td>' + pers.map(function(p){ return '<td>' + (P[k][p] || '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' : '<p class="d">Sem avaliações com notas.</p>') + '</div>' +
          '<div class="bl"><h3>Média por critério</h3>' + (Object.keys(C).length ? '<table>' + Object.keys(C).map(function(k){ var m = Math.round(C[k][0] / C[k][1] * 10) / 10; return '<tr><td>' + esc(k) + '</td><td style="width:50%"><div style="height:9px;border-radius:5px;background:#e3e8ef"><div style="height:9px;border-radius:5px;width:' + (m * 20) + '%;background:' + (m < 3 ? '#e3a21a' : '#1e9e5a') + '"></div></div></td><td>' + m + '</td></tr>'; }).join('') + '</table><p class="d" style="margin-top:6px">Critérios com média abaixo de 3 são bons temas para a Capacitação contínua.</p>' : '<p class="d">—</p>') + '</div>';
      }
      j.co.innerHTML = h;
    }
    function imprimir(a){ var g = grupoDe(cfg, a.grupo), n = nota(a, cfg), w = W.open('', '_blank'); if (!w) { alert('Não foi possível abrir a janela de impressão.'); return; }
      w.document.write('<html><he' + 'ad><meta charset="utf-8"><title>Avaliação de desempenho</title><style>body{font-family:Arial,sans-serif;margin:28px;color:#1f2d5c}td,th{border:1px solid #ccd;padding:6px;text-align:left}table{border-collapse:collapse;width:100%}h1{font-size:20px}</style><\/head><body><h1>Avaliação de desempenho</h1><p><b>' + esc(a.pessoa) + '</b> · ' + esc(g.nome) + ' · ' + esc(a.periodo) + '<br>Avaliador(a): ' + esc(a.avaliador || '') + ' · ' + esc(a.data || '') + '</p><table><tr><th>Critério</th><th>Peso</th><th>Nota</th></tr>' + g.criterios.map(function(c){ return '<tr><td>' + esc(c[0]) + '</td><td>' + c[1] + '%</td><td>' + ((a.notas || {})[c[0]] || '') + '</td></tr>'; }).join('') + '</table><p><b>Nota final: ' + (n || '—') + '</b></p><p><b>Pontos fortes:</b> ' + esc(a.fortes || '') + '</p><p><b>A melhorar:</b> ' + esc(a.melhorar || '') + '</p><p><b>Metas:</b> ' + esc(a.metas || '') + '</p><br><p>Assinatura do(a) avaliador(a): ____________________ &nbsp; Assinatura do(a) avaliado(a): ____________________</p><\/body><\/html>');
      w.document.close(); setTimeout(function(){ try { w.print(); } catch (e) {} }, 300); }
    j.el.addEventListener('click', function(e){
      var x = e.target.closest('[data-ab]'); if (x) { ab = x.getAttribute('data-ab'); ed = null; [].forEach.call(j.el.querySelectorAll('.hd .ab button'), function(b){ b.classList.toggle('on', b === x); }); desenhar(); return; }
      if (e.target.closest('[data-volta]')) { e.preventDefault(); ed = null; desenhar(); return; }
      x = e.target.closest('[data-ed]'); if (x) { ed = O.avals.filter(function(a){ return a.id === x.getAttribute('data-ed'); })[0]; desenhar(); return; }
      if (e.target.closest('[data-imp]') && ed) { imprimir(ed); return; }
      if (e.target.closest('[data-gr]')) { var falta = O.avals.filter(function(a){ return !String(a.pessoa || '').trim(); }).length; if (falta) { aviso(j, 'Escreva o nome da pessoa em todas as avaliações.', '#b3261e'); return; } if (gravar('siga_avaliacao', 'avaliacao_v1', O)) { orig = JSON.stringify(O); aviso(j, '✔ Avaliações guardadas.'); } else aviso(j, 'Não foi possível guardar (modo só de consulta).', '#b3261e'); return; }
      if (ro) return;
      if (e.target.closest('[data-nova]')) { ed = {id: nid(), pessoa: '', grupo: cfg.grupos[0].id, periodo: periodos()[Math.min(2, Math.floor(new Date().getMonth() / 4))], avaliador: quem(), data: hoje(), notas: {}}; O.avals.unshift(ed); desenhar(); return; }
      x = e.target.closest('[data-nt]'); if (x && ed) { ed.notas = ed.notas || {}; ed.notas[x.getAttribute('data-nt')] = +x.getAttribute('data-v'); desenhar(); return; }
      if (e.target.closest('[data-apg]') && ed) { if (confirm('Apagar esta avaliação?')) { O.avals = O.avals.filter(function(a){ return a !== ed; }); ed = null; desenhar(); } }
    });
    j.el.addEventListener('change', function(e){ var x = e.target;
      if (x.hasAttribute('data-filtro')) { filtro = x.value; desenhar(); return; }
      if (!ed || ro || !x.hasAttribute('data-a')) return; var k = x.getAttribute('data-a'); ed[k] = x.type === 'checkbox' ? x.checked : x.value; if (k === 'grupo') desenhar(); });
    desenhar();
  };

  W.sigaAbrirCriterios = function(){
    var O = AV(), C = clone(O.cfg), orig = JSON.stringify(C), ro = !U.admin() || U.soLeitura(), gi = 0;
    var j = W.sigaJanela('sgCrit', '⭐ Critérios da avaliação de desempenho', 'Critérios por grupo de funções, com peso. Os pesos de cada grupo devem somar 100%.');
    j.cx.insertAdjacentHTML('beforeend', '<div class="rp"><span class="av"></span>' + (ro ? '' : '<button class="b" data-repor>↺ Repor sugestão do SIGA</button><button class="b p" data-gr>💾 Guardar</button>') + '</div>');
    j.el.__antesFechar = function(){ return JSON.stringify(C) === orig || confirm('Há alterações por guardar. Fechar sem guardar?'); };
    function soma(g){ return g.criterios.reduce(function(s, c){ return s + (+c[1] || 0); }, 0); }
    function desenhar(){ var g = C.grupos[gi], dis = ro ? ' disabled' : '';
      j.co.innerHTML = (ro ? '<div class="ro">Só o administrador pode mudar os critérios.</div>' : '') + '<div class="bl"><div class="gr"><label class="c">Periodicidade<select data-p' + dis + '>' + ['Trimestral', 'Semestral', 'Anual'].map(function(x){ return '<option' + (C.periodicidade === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label><label class="c" style="flex:2 1 300px">Nomes da escala (1 a 5, separados por vírgulas)<input data-esc value="' + esc(C.escala.join(', ')) + '"' + dis + '></label></div></div>' +
        '<div class="gr" style="margin-bottom:10px">' + C.grupos.map(function(x, i){ return '<button class="b' + (i === gi ? ' p' : '') + '" data-g="' + i + '">' + esc(x.nome) + '</button>'; }).join('') + '</div>' +
        '<div class="bl"><label class="c" style="max-width:420px">Nome do grupo<input data-gn value="' + esc(g.nome) + '"' + dis + '></label><table style="margin-top:10px"><tr><th>Critério</th><th>Peso (%)</th><th></th></tr>' + g.criterios.map(function(c, i){ return '<tr><td><input data-ci="' + i + '" data-k="0" value="' + esc(c[0]) + '" style="width:100%"' + dis + '></td><td><input type="number" min="0" max="100" data-ci="' + i + '" data-k="1" value="' + c[1] + '" style="width:90px"' + dis + '></td><td>' + (ro ? '' : '<button class="b del" data-tc="' + i + '">✕</button>') + '</td></tr>'; }).join('') + '</table><p class="d" style="margin-top:8px;color:' + (soma(g) === 100 ? '#1e7a45' : '#b3261e') + '">Soma dos pesos: ' + soma(g) + '%</p>' + (ro ? '' : '<button class="b" data-nc>+ Acrescentar critério</button>') + '</div>'; }
    j.el.addEventListener('click', function(e){ var x = e.target.closest('[data-g]'); if (x) { gi = +x.getAttribute('data-g'); desenhar(); return; } if (ro) return;
      if (e.target.closest('[data-nc]')) { C.grupos[gi].criterios.push(['Novo critério', 0]); desenhar(); return; }
      x = e.target.closest('[data-tc]'); if (x) { C.grupos[gi].criterios.splice(+x.getAttribute('data-tc'), 1); desenhar(); return; }
      if (e.target.closest('[data-repor]')) { if (confirm('Repor os critérios sugeridos pelo SIGA?')) { C = clone(CRIT_DEF); gi = 0; desenhar(); } return; }
      if (e.target.closest('[data-gr]')) { var mal = C.grupos.filter(function(g){ return soma(g) !== 100; }); if (mal.length) { aviso(j, 'Os pesos de «' + mal[0].nome + '» somam ' + soma(mal[0]) + '%; têm de somar 100%.', '#b3261e'); return; } var A = AV(); A.cfg = C; if (gravar('siga_avaliacao', 'avaliacao_v1', A)) { orig = JSON.stringify(C); aviso(j, '✔ Critérios guardados.'); } else aviso(j, 'Não foi possível guardar (modo só de consulta).', '#b3261e'); } });
    j.el.addEventListener('change', function(e){ var x = e.target; if (ro) return; var g = C.grupos[gi];
      if (x.hasAttribute('data-p')) C.periodicidade = x.value; else if (x.hasAttribute('data-esc')) { var l = x.value.split(',').map(function(s){ return s.trim(); }).filter(Boolean); if (l.length === 5) C.escala = l; else { aviso(j, 'A escala precisa de 5 nomes.', '#b3261e'); } }
      else if (x.hasAttribute('data-gn')) { g.nome = x.value.trim() || g.nome; desenhar(); } else if (x.hasAttribute('data-ci')) { var c = g.criterios[+x.getAttribute('data-ci')]; if (x.getAttribute('data-k') === '1') c[1] = Math.max(0, +x.value || 0); else c[0] = x.value.trim(); desenhar(); } });
    desenhar();
  };

  // ================================================================ onde aparecem
  W.__sigaEsp.turmas = function(M){ return (M.notas || M.provas || M.horarios) ? {i: '🏫', t: 'Turmas e disciplinas', f: function(){ W.sigaAbrirTurmas(); }} : null; };
  W.__sigaEsp.avaliacao = function(M){ return (M.rh || M.fichas_vol || U.admin()) ? {i: '⭐', t: 'Avaliação de desempenho', f: function(){ W.sigaAbrirAvaliacao(); }} : null; };
  W.sigaItensCfg = function(){ if (!U.admin()) return []; return [{i: '📘', t: 'Regras da educação nacional', f: function(){ W.sigaAbrirRegras(); }}, {i: '⭐', t: 'Critérios da avaliação de desempenho', f: function(){ W.sigaAbrirCriterios(); }}]; };
  W.sigaCartaoArea({cls: 'sg-turmas', area: /^(Professor|Teacher|Profesor)$/, ic: '🏫', icn: 'users', t: 'Turmas e disciplinas', d: 'Turmas, professores e disciplinas', mostra: function(){ return U.pode('notas') || U.pode('provas') || U.pode('horarios'); }, f: function(){ W.sigaAbrirTurmas(); }});
  W.sigaCartaoArea({cls: 'sg-aval', area: /^(RH|HR|RR\. ?HH\.)$/, ic: '⭐', icn: 'clipboard-check', t: 'Avaliação de desempenho', d: 'Avaliar a equipa por critérios', mostra: function(){ return U.admin() || U.pode('rh'); }, f: function(){ W.sigaAbrirAvaliacao(); }});
  W.sigaCartaoArea({cls: 'sg-regras', area: /^(Configurações|Settings|Configuración)$/, ic: '📘', icn: 'book-marked', t: 'Regras da educação nacional', d: 'Regime por classe, disciplinas, limite por turma e Cambridge', mostra: U.admin, f: function(){ W.sigaAbrirRegras(); }});
  W.sigaCartaoArea({cls: 'sg-crit', area: /^(Configurações|Settings|Configuración)$/, ic: '⭐', icn: 'clipboard-check', t: 'Critérios da avaliação de desempenho', d: 'Critérios por grupo de funções e pesos', mostra: U.admin, f: function(){ W.sigaAbrirCriterios(); }});
})(window);
