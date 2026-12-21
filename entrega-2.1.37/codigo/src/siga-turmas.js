/* SIGA 2.1.36 (teste) — Professor › Turmas e disciplinas, Configurações › Regras da educação nacional
   (com o sistema Cambridge desligado por defeito) e RH › Avaliação de desempenho (critérios em Configurações).
   2.1.36: as turmas são as MESMAS do módulo Notas e Boletins (liveData.notas, notas_escola_v1): uma só lista.
   As regras (disciplinas por classe, exames da 6.ª, bilingue, comportamento, reprovações) contam no Notas e Boletins.
   As turmas da 2.1.34/2.1.35 (liveData.siga_turmas.turmas_v1, liveData.siga_cambridge) passam uma vez para o Notas
   sem apagar nada (as chaves antigas ficam). W.sigaEnsino diz que turmas e disciplinas cada professor vê. */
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
  var DISC_P4 = ['Português', 'Matemática', 'Ciências Sociais', 'Ciências Naturais', 'Educação Física'];
  var DISC_P2 = ['Português', 'Matemática', 'Ciências Sociais', 'Ciências Naturais', 'Educação Visual e Ofícios', 'Educação Física'];
  var DISC_S1 = ['Português', 'Inglês', 'Matemática', 'Biologia', 'Química', 'Física', 'História', 'Geografia', 'Educação Física', 'Educação Visual', 'TIC'];
  var DISC_S2 = DISC_S1.slice();   // 2.1.36: igual às disciplinas padrão do Notas e Boletins (a escola acrescenta Filosofia, etc.)
  var OFICIAIS = {
    limite: 40,
    classes: [
      {de: 1, ate: 2, nivel: 'Primário · 1.º ciclo', regime: 'mono', disc: DISC_P1, fim: 'Transição'},
      {de: 3, ate: 3, nivel: 'Primário · 1.º ciclo', regime: 'mono', disc: DISC_P1, fim: 'Avaliação final (AF)'},
      {de: 4, ate: 4, nivel: 'Primário · 2.º ciclo', regime: 'mono', disc: DISC_P4, fim: 'Transição'},
      {de: 5, ate: 5, nivel: 'Primário · 2.º ciclo', regime: 'mono', disc: DISC_P2, fim: 'Transição'},
      {de: 6, ate: 6, nivel: 'Primário · 2.º ciclo', regime: 'mono', disc: DISC_P2, fim: 'Exame (disciplinas em Avaliação)'},
      {de: 7, ate: 8, nivel: 'Secundário · 1.º ciclo', regime: 'disc', disc: DISC_S1, fim: 'Transição'},
      {de: 9, ate: 9, nivel: 'Secundário · 1.º ciclo', regime: 'disc', disc: DISC_S1, fim: 'Exame'},
      {de: 10, ate: 11, nivel: 'Secundário · 2.º ciclo', regime: 'disc', disc: DISC_S2, fim: 'Transição'},
      {de: 12, ate: 12, nivel: 'Secundário · 2.º ciclo', regime: 'disc', disc: DISC_S2, fim: 'Exame'}
    ],
    avaliacao: 'Notas de 0 a 20, positiva a partir de 10 · pelo menos 2 ACS e 1 AT por trimestre · sem dispensa nas classes de exame · no Primário, a Educação Física é qualitativa e não entra na média · transição e admissão a exame calculadas sozinhas, como o SIGA já faz hoje.',
    cambridge: {on: false},
    exames6: ['pt', 'mat'],                          // PCEP 2020; em 2024 houve também CN e CS (marcar em Avaliação)
    bilingue: {on: false, lingua: 'Língua Moçambicana'},
    ret: {ep: 1, esg1: 2, esg2: 1},                  // reprovações permitidas por ciclo (PCEP 2020 art. 28; DM 7/2019)
    comp: {E: 0, MB: 1, B: 2, S: 10}                 // faltas injustificadas máximas para cada comportamento (PCEP 2020 art. 49)
  };
  var EX6 = {pt: ['Português', /portugu[eê]s/i], mat: ['Matemática', /matem[aá]tica/i], cn: ['Ciências Naturais', /ci[eê]ncias\s+naturais/i], cs: ['Ciências Sociais', /ci[eê]ncias\s+sociais/i]};
  var CAMBRIDGE = [['Stage 1–6', 'Cambridge Primary', 'Professor da turma', 'Checkpoint no Stage 6 (0–50)'], ['Stage 7–9', 'Cambridge Lower Secondary', 'Professor por disciplina', 'Checkpoint no Stage 9 (0–50)'], ['Year 10–11', 'Cambridge Upper Secondary · IGCSE', 'Professor por disciplina', 'IGCSE A* a G'], ['Year 12–13', 'Cambridge Advanced · AS & A Level', 'Professor por disciplina', 'AS a–e · A Level A*–E']];
  function regras(){ var r0 = ler('siga_turmas', 'regras_v1', null), r = r0; if (!r || !r.classes) { r = clone(OFICIAIS); r.cambridge = (r0 && r0.cambridge) || {on: false}; } r.cambridge = r.cambridge || {on: false}; if (!(r.limite > 0)) r.limite = 40;
    ['exames6', 'bilingue', 'ret', 'comp'].forEach(function(k){ if (r[k] === undefined) r[k] = clone(OFICIAIS[k]); });
    // 2.1.36: a linha «4.ª – 5.ª» das regras da 2.1.34 tinha EVO na 4.ª; a EVO começa na 5.ª
    for (var i = 0; i < r.classes.length; i++) { var x = r.classes[i]; if (x.de === 4 && x.ate === 5) { var a = clone(x), b = clone(x); a.ate = 4; a.disc = a.disc.filter(function(d){ return !/visual/i.test(d) || !/of[ií]cios/i.test(d); }); b.de = 5; r.classes.splice(i, 1, a, b); break; } }
    return r; }
  W.sigaRegrasEducacao = regras;
  function canonClasse(c){ c = String(c == null ? '' : c).trim(); var n = numClasse(c); return (n >= 1 && n <= 12 && /classe|ª|º|^\d{1,2}$/i.test(c)) ? n + '.ª Classe' : c; }

  // ================================================================ dados do Notas e Boletins (uma só lista de turmas)
  var NBK = 'notas_escola_v1';
  function NBnovo(){ return {ano: new Date().getFullYear(), aprov: 10, formula: 'sne2018', escola: 'pub', coef: true, nacs: 2, director: '', turmas: [], notas: {}, faltas: {}, obs: {}, seq: 1}; }
  function NB(){ var d = ler('notas', NBK, null); if (!d || typeof d !== 'object') d = NBnovo(); var b = NBnovo(); Object.keys(b).forEach(function(k){ if (d[k] === undefined) d[k] = b[k]; }); d.turmas = d.turmas || []; d.turmas.forEach(function(t){ t.discs = t.discs || []; t.ests = t.ests || []; }); return d; }
  function gravarNB(d){ if (!gravar('notas', NBK, d)) return false; try { if (ev('typeof moduloAtual !== "undefined" ? moduloAtual : ""') === 'notas') ev('loadModule("notas")'); } catch (e) {} return true; }
  W.sigaNotasDados = {ler: NB, gravar: gravarNB};
  function nrm(x){ return norm(String(x == null ? '' : x)).replace(/\s+/g, ' '); }
  function eu(nome){ var s = U.sess(), n = nrm(nome); return !!(s && n && (n === nrm(s.nome) || n === nrm(s.utilizador))); }
  function eConta(nome){ var n = nrm(nome); return !!n && U.usuarios().some(function(u){ return u.ativo !== false && (n === nrm(u.nome) || n === nrm(u.utilizador)); }); }
  function podeAprovarNB(d){ var s = U.sess(); if (!s || s.papel === 'admin') return true; var l = String((d && d.aprovadores) || '').split(',').map(nrm).filter(Boolean); return l.indexOf(nrm(s.nome)) >= 0 || l.indexOf(nrm(s.utilizador)) >= 0; }
  function gestor(d){ if (U.admin()) return true; var me = U.usuarios().filter(function(u){ return eu(u.nome) || eu(u.utilizador); })[0]; if (me && /coordenacao|direc/i.test(me.funcao || '')) return true; return podeAprovarNB(d); }
  function atribuida(t){ return eConta(t.prof) || (t.discs || []).some(function(x){ return eConta(x.prof); }); }
  function monoT(t){ if (t.tipo === 'qual') return true; var rg = regraDe(t.classe), n = numClasse(t.classe); return rg ? rg.regime === 'mono' : (n >= 1 && n <= 6); }
  var E = W.sigaEnsino = {
    gestor: gestor, podeAprovar: podeAprovarNB, eu: eu,
    atribuidas: function(d){ return (d.turmas || []).some(atribuida); },
    turma: function(d, t){ return gestor(d) || !atribuida(t) || eu(t.prof) || (t.discs || []).some(function(x){ return eu(x.prof); }); },
    disc: function(d, t, x){ if (gestor(d) || !atribuida(t) || eu(x.prof)) return true; if (eConta(x.prof)) return false; return eu(t.prof) && (monoT(t) || !(t.discs || []).some(function(z){ return eConta(z.prof); })); },
    geral: function(d, t){ return gestor(d) || !atribuida(t) || eu(t.prof); },
    editar: function(d){ return gestor(d) || !E.atribuidas(d); },
    discsPadrao: function(classe){ var R = regras(), rg = regraDe(classe, R); if (!rg || !rg.disc || !rg.disc.length) return null; var l = rg.disc.slice(), n = numClasse(classe), b = R.bilingue || {};
      if (b.on && n >= 1 && n <= 6) { var ln = String(b.lingua || '').trim() || 'Língua Moçambicana'; if (!l.some(function(x){ return nrm(x) === nrm(ln); })) l.splice(Math.min(1, l.length), 0, ln); }
      return l; },
    exame6: function(nome){ var R = regras(), l = R.exames6; if (!Array.isArray(l)) return null; return l.some(function(k){ return EX6[k] ? EX6[k][1].test(nome || '') : nrm(k) === nrm(nome); }); },
    exames6Txt: function(){ var l = (regras().exames6 || []).map(function(k){ return EX6[k] ? EX6[k][0] : k; }); return l.length ? (l.length === 1 ? l[0] : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]) : 'nenhuma disciplina'; },
    comportamento: function(n){ var c = regras().comp || OFICIAIS.comp; return n <= c.E ? 'E' : n <= c.MB ? 'MB' : n <= c.B ? 'B' : n <= c.S ? 'S' : 'NS'; },
    limiteRet: function(n){ var r = regras().ret || OFICIAIS.ret; return n >= 1 && n <= 6 ? +r.ep : n >= 7 && n <= 9 ? +r.esg1 : n >= 10 ? +r.esg2 : 0; },
    professores: function(d){ var s = {}; U.usuarios().forEach(function(u){ if (u.ativo !== false && /professor|educador|coordenacao/.test(u.funcao || '')) s[u.nome || u.utilizador] = 1; }); ((d && d.turmas) || []).forEach(function(t){ if (t.prof) s[t.prof] = 1; (t.discs || []).forEach(function(x){ if (x.prof) s[x.prof] = 1; }); }); return Object.keys(s).filter(Boolean).sort(function(a, b){ return a.localeCompare(b, 'pt'); }); },
    registo: function(e){ var l = alunosTodos(), k = e && e.rid != null ? String(e.rid) : ''; for (var i = 0; i < l.length; i++) if (k && String(l[i].id) === k) return l[i]; var n = nrm(e && e.nome); for (i = 0; i < l.length; i++) if (n && nrm(l[i].name) === n) return l[i]; return null; }
  };
  function numClasse(c){ var m = /(\d{1,2})/.exec(String(c || '')); var n = m ? +m[1] : 0; return /ano|mes|mês/i.test(String(c || '')) && !/classe/i.test(String(c || '')) ? 0 : n; }
  function regraDe(c, R){ var n = numClasse(c); R = R || regras(); for (var i = 0; i < R.classes.length; i++) if (n >= R.classes[i].de && n <= R.classes[i].ate) return R.classes[i]; return null; }
  function rotClasse(x){ return x.de === x.ate ? x.de + '.ª' : x.de + '.ª – ' + x.ate + '.ª'; }
  function podeRegras(){ return U.admin() && !U.soLeitura(); }

  W.sigaAbrirRegras = function(){
    var R = regras(), NC = (function(){ var d = NB(); return {formula: d.formula || 'sne2018', escola: d.escola || 'pub', nacs: +d.nacs || 2, coef: d.coef !== false, aprov: d.aprov == null ? 10 : +d.aprov}; })(), orig = JSON.stringify([R, NC]), j = W.sigaJanela('sgRegras', '⚙️ Regras da educação nacional', 'Vêm já com as regras oficiais. A escola pode mudar uma classe, e «Repor regras oficiais» volta ao original.', [['cl', '📚 Por classe'], ['av', '📝 Avaliação'], ['tu', '🏫 Turmas'], ['cu', '🎓 Currículo']]);
    var ab = 'cl', ro = !podeRegras();
    j.cx.insertAdjacentHTML('beforeend', '<div class="rp"><span class="av"></span>' + (ro ? '' : '<button class="b" data-repor>↺ Repor regras oficiais</button><button class="b p" data-gr>💾 Guardar</button>') + '</div>');
    j.el.__antesFechar = function(){ return JSON.stringify([R, NC]) === orig || confirm('Há alterações por guardar. Fechar sem guardar?'); };
    function sl(k, ops, v){ return '<select data-nc="' + k + '"' + (ro ? ' disabled' : '') + '>' + ops.map(function(o){ return '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
    function nb(k, v, mn, mx){ return '<input type="number" min="' + mn + '" max="' + mx + '" data-nn="' + k + '" value="' + v + '" style="width:80px"' + (ro ? ' disabled' : '') + '>'; }
    function desenhar(){
      var h = ro ? '<div class="ro">Só o administrador pode mudar estas regras.</div>' : '';
      if (ab === 'cl') h += '<div class="bl"><h3>Regras por classe</h3><p class="d">Regime de docência: na monodocência um(a) professor(a) dá todas as disciplinas da turma (pode haver excepções, por exemplo Educação Física). As disciplinas separam-se por vírgulas e são as que o Notas e Boletins põe numa turma nova («Disciplinas padrão»).</p>' +
        '<p style="margin:8px 0"><label style="display:inline-flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" data-bil' + (R.bilingue && R.bilingue.on ? ' checked' : '') + (ro ? ' disabled' : '') + '> Ensino bilingue (1.ª a 6.ª classe): juntar a língua moçambicana às disciplinas</label> <input data-bill value="' + esc((R.bilingue && R.bilingue.lingua) || 'Língua Moçambicana') + '" placeholder="Ex.: Changana, Emakhuwa, Sena" style="min-width:220px"' + (ro || !(R.bilingue && R.bilingue.on) ? ' disabled' : '') + '></p><p class="d" style="margin:0 0 8px">O plano curricular do Ensino Primário (PCEP, 2020) prevê, na modalidade bilingue, uma língua moçambicana da 1.ª à 6.ª classe. Escreva o nome da língua que a escola ensina.</p><table><tr><th>Classe</th><th>Nível e ciclo</th><th>Regime de docência</th><th>Disciplinas</th><th>Fim do ano</th></tr>' +
        R.classes.map(function(x, i){ return '<tr><td><b>' + rotClasse(x) + '</b></td><td>' + esc(x.nivel) + '</td><td><select data-i="' + i + '" data-f="regime"' + (ro ? ' disabled' : '') + '><option value="mono"' + (x.regime === 'mono' ? ' selected' : '') + '>Monodocência</option><option value="disc"' + (x.regime === 'disc' ? ' selected' : '') + '>Professor por disciplina</option></select></td>' +
          '<td><textarea data-i="' + i + '" data-f="disc" rows="3" style="width:100%;min-width:300px"' + (ro ? ' disabled' : '') + '>' + esc(x.disc.join(', ')) + '</textarea></td><td><input data-i="' + i + '" data-f="fim" value="' + esc(x.fim) + '"' + (ro ? ' disabled' : '') + '></td></tr>'; }).join('') + '</table></div>';
      if (ab === 'av') { var ex = R.exames6 || [], cp = R.comp || OFICIAIS.comp, rt = R.ret || OFICIAIS.ret;
        h += '<div class="bl"><h3>Cálculo das notas</h3><p class="d">São as mesmas regras do separador ⚙️ Regras do Notas e Boletins: o que mudar aqui conta logo nas médias, nos exames e na situação final.</p><div class="gr">' +
          '<label class="c">Média trimestral (MT)' + sl('formula', [['sne2018', 'SNE oficial (Lei 18/2018), automática por nível'], ['sne', 'Antiga: MT = (2 × MACS + AT) ÷ 3'], ['media', 'Média simples']], NC.formula) + '</label>' +
          '<label class="c">Tipo de escola (nota final com exame)' + sl('escola', [['pub', 'Pública ou comunitária'], ['par', 'Privada com paralelismo pedagógico'], ['priv', 'Privada sem paralelismo pedagógico']], NC.escola) + '</label>' +
          '<label class="c">ACS por trimestre' + sl('nacs', [[1, '1'], [2, '2'], [3, '3'], [4, '4']], NC.nacs) + '</label>' +
          '<label class="c">Primário: coeficiente de atitudes (0 a 2)' + sl('coef', [['1', 'Usar'], ['0', 'Não usar']], NC.coef ? '1' : '0') + '</label>' +
          '<label class="c">Positiva a partir de (0–20)' + nb('aprov', NC.aprov, 0, 20) + '</label></div><p class="d" style="margin-top:8px">MACS = média das avaliações contínuas sistemáticas · AT = avaliação trimestral (antes chamada ACP). Primário: MT = (MACS + AT) ÷ 2 (PCEP 2020, Anexo 1). Secundário: MT = (2 × MACS + AT) ÷ 3 (DM n.º 7/2019).</p></div>' +
          '<div class="bl"><h3>Exames da 6.ª classe</h3><p class="d">O PCEP de 2020 prevê exame de Português e Matemática. Em 2024 os exames da 6.ª foram também de Ciências Naturais e Ciências Sociais (jornal Notícias, 2024). Marque as disciplinas que o MEC anunciar para o ano lectivo.</p>' +
          ['pt', 'mat', 'cn', 'cs'].map(function(k){ return '<label style="display:inline-flex;gap:6px;align-items:center;margin:4px 16px 4px 0;font-size:13px"><input type="checkbox" data-ex6="' + k + '"' + (ex.indexOf(k) >= 0 ? ' checked' : '') + (ro ? ' disabled' : '') + '> ' + EX6[k][0] + '</label>'; }).join('') + '<p class="d" style="margin-top:6px">Numa turma, o botão 📝 de cada disciplina continua a poder mudar isto só para essa turma.</p></div>' +
          '<div class="bl"><h3>Comportamento pelas faltas injustificadas</h3><p class="d">Conta as faltas injustificadas do ano (lançadas em Notas e Boletins › Lançar › «Faltas e observações»). Valores do Ensino Primário (PCEP 2020, art. 49). O SIGA soma as faltas injustificadas dos três trimestres; se a escola contar por trimestre, ou para o Secundário (não encontrámos tabela oficial), confirme o critério e mude aqui.</p><table><tr><th>Comportamento</th><th>Até (faltas injustificadas)</th></tr>' +
          [['E', 'Excelente'], ['MB', 'Muito Bom'], ['B', 'Bom'], ['S', 'Satisfatório']].map(function(c){ return '<tr><td><b>' + c[0] + '</b> · ' + c[1] + '</td><td>' + nb('comp.' + c[0], cp[c[0]], 0, 99) + '</td></tr>'; }).join('') + '<tr><td><b>NS</b> · Não Satisfatório</td><td>mais do que o limite de S</td></tr></table></div>' +
          '<div class="bl"><h3>Limite de reprovações</h3><p class="d">Quantas vezes um aluno pode reprovar no mesmo ciclo. Primário: uma por ciclo (PCEP 2020, art. 28). Secundário: duas no 1.º ciclo e uma no 2.º (DM n.º 7/2019, feito para a estrutura antiga; confirme). Quando um aluno chega ao limite, o boletim e a pauta avisam.</p><div class="gr"><label class="c" style="max-width:200px">Primário, por ciclo' + nb('ret.ep', rt.ep, 0, 9) + '</label><label class="c" style="max-width:200px">Secundário, 1.º ciclo' + nb('ret.esg1', rt.esg1, 0, 9) + '</label><label class="c" style="max-width:200px">Secundário, 2.º ciclo' + nb('ret.esg2', rt.esg2, 0, 9) + '</label></div></div>' +
          '<div class="bl"><h3>Notas da escola</h3><p class="d">Texto de referência, só para consulta.</p><textarea data-g="avaliacao" rows="4" style="width:100%"' + (ro ? ' disabled' : '') + '>' + esc(R.avaliacao) + '</textarea></div>'; }
      if (ab === 'tu') h += '<div class="bl"><h3>Turmas</h3><p class="d">Número máximo de alunos por turma, usado em «Formar turmas».</p><label class="c" style="max-width:220px">Limite por turma<input type="number" min="5" max="80" data-g="limite" value="' + R.limite + '"' + (ro ? ' disabled' : '') + '></label></div>';
      if (ab === 'cu') { var c = R.cambridge || {};
        h += '<div class="bl"><p class="d" style="margin:0">Currículo oficial desta instituição</p><h3 style="font-size:20px;margin:4px 0">' + (c.on ? '🎓 Cambridge International' : '🇲🇿 Currículo nacional (MEC)') + '</h3>' +
          (c.on ? '<p class="d">Activado por ' + esc(c.por || '') + ' a ' + esc(c.em || '') + '. As regras nacionais ficam guardadas para quando voltar.</p>' + (ro ? '' : '<button class="b" data-camb="0">↩ Voltar ao currículo nacional</button>')
            : '<p class="d">O sistema Cambridge está desligado. Só se liga se a escola seguir o currículo Cambridge.</p>' + (ro ? '' : '<button class="b g" data-camb="1">🎓 Activar sistema Cambridge</button>')) + '</div>';
        if (c.on) h += '<div class="bl"><h3>Estágios Cambridge</h3><table><tr><th>Anos</th><th>Estágio</th><th>Regime de docência</th><th>Avaliação externa</th></tr>' + CAMBRIDGE.map(function(x){ return '<tr><td><b>' + x[0] + '</b></td><td>' + x[1] + '</td><td>' + x[2] + '</td><td>' + x[3] + '</td></tr>'; }).join('') + '</table><p class="d" style="margin-top:8px">Notas internas em percentagem (0 a 100) com letra A* a E; 3 terms. ' + (W.sigaAbrirNotasCamb ? 'As notas Cambridge lançam-se em Professor › Notas Cambridge; os cortes das letras e as turmas de excepção estão em Configurações › Notas Cambridge. As notas nacionais (0 a 20) ficam como estão.' : 'Nesta versão de teste, o Cambridge fica registado e as turmas mostram-no; o lançamento de notas continua igual.') + '</p></div>'; }
      j.co.innerHTML = h;
    }
    j.el.addEventListener('click', function(e){
      var t = e.target.closest('[data-ab]'); if (t) { ab = t.getAttribute('data-ab'); [].forEach.call(j.el.querySelectorAll('.ab button'), function(b){ b.classList.toggle('on', b === t); }); desenhar(); return; }
      if (e.target.closest('[data-repor]')) { if (!confirm('Repor as regras oficiais? As mudanças feitas pela escola nas classes, na avaliação e no limite por turma voltam ao original (o currículo Cambridge fica como está).')) return; var cb = R.cambridge; R = clone(OFICIAIS); R.cambridge = cb; NC = {formula: 'sne2018', escola: NC.escola, nacs: 2, coef: true, aprov: 10}; desenhar(); aviso(j, 'Regras oficiais repostas. Carregue em Guardar.', '#8a5a00'); return; }
      var cm = e.target.closest('[data-camb]'); if (cm) { if (cm.getAttribute('data-camb') === '1') { if (!confirm('Activar o sistema Cambridge nesta instituição?\n\nAs regras nacionais ficam guardadas e pode voltar a elas quando quiser.')) return; R.cambridge = Object.assign({}, R.cambridge || {}, {on: true, em: hoje().split('-').reverse().join('/'), por: quem()}); } else { if (!confirm('Voltar ao currículo nacional? As notas Cambridge já lançadas ficam guardadas.')) return; R.cambridge = Object.assign({}, R.cambridge || {}, {on: false}); } desenhar(); aviso(j, 'Carregue em Guardar para ficar.', '#8a5a00'); return; }
      if (e.target.closest('[data-gr]')) { if (ro) return; var ok = gravar('siga_turmas', 'regras_v1', R);
        if (ok) { var d = NB(), m = false; ['formula', 'escola', 'nacs', 'coef', 'aprov'].forEach(function(k){ var v = k === 'coef' ? (d.coef !== false) : d[k]; if (String(v) !== String(NC[k])) { d[k] = NC[k]; m = true; } }); if (m) ok = gravarNB(d); else { try { if (ev('typeof moduloAtual !== "undefined" ? moduloAtual : ""') === 'notas') ev('loadModule("notas")'); } catch (e2) {} } }
        if (ok) { orig = JSON.stringify([R, NC]); aviso(j, '✔ Regras guardadas. Já contam no Notas e Boletins.'); } else aviso(j, 'Não foi possível guardar (modo só de consulta).', '#b3261e'); }
    });
    j.el.addEventListener('change', function(e){ var x = e.target, i = x.getAttribute('data-i'), f = x.getAttribute('data-f'), g = x.getAttribute('data-g');
      if (i != null && f) { var c = R.classes[+i]; if (f === 'disc') c.disc = x.value.split(',').map(function(s){ return s.trim(); }).filter(Boolean); else c[f] = x.value; }
      if (g === 'limite') R.limite = Math.max(5, Math.min(80, +x.value || 40)); else if (g) R[g] = x.value;
      var k = x.getAttribute('data-nc'); if (k) { NC[k] = k === 'nacs' ? +x.value : k === 'coef' ? x.value === '1' : x.value; }
      k = x.getAttribute('data-nn'); if (k) { var v = Math.max(+x.min, Math.min(+x.max, +x.value || 0)); if (k === 'aprov') NC.aprov = v; else { var pp = k.split('.'); R[pp[0]] = R[pp[0]] || {}; R[pp[0]][pp[1]] = v; } }
      k = x.getAttribute('data-ex6'); if (k) { R.exames6 = (R.exames6 || []).filter(function(z){ return z !== k; }); if (x.checked) R.exames6.push(k); R.exames6.sort(function(a, b){ return ['pt', 'mat', 'cn', 'cs'].indexOf(a) - ['pt', 'mat', 'cn', 'cs'].indexOf(b); }); }
      if (x.hasAttribute('data-bil')) { R.bilingue = R.bilingue || {}; R.bilingue.on = x.checked; desenhar(); }
      if (x.hasAttribute('data-bill')) { R.bilingue = R.bilingue || {}; R.bilingue.lingua = x.value.trim() || 'Língua Moçambicana'; } });
    desenhar();
  };

  // ================================================================ turmas e disciplinas
  // 2.1.36: a vista desta janela é feita a partir das turmas do Notas e Boletins e grava-se lá (gravarTurmas)
  function vid(e){ return e.rid != null && e.rid !== '' ? e.rid : 'n:' + e.id; }
  function T(){ var d = NB(); return {turmas: d.turmas.map(function(t){ return {id: t.id, classe: t.classe, letra: t.letra || '', unidade: t.unid || '', prof: t.prof || '', director: t.prof || '', turno: t.turno || 'Manhã', sala: t.sala || '', tipo: t.tipo || 'num',
    alunos: t.ests.map(vid), disc: t.discs.map(function(x){ return {id: x.id, d: x.nome, prof: x.prof || '', tempos: x.tempos || ''}; })}; })}; }
  function pseudo(){ var m = {}; NB().turmas.forEach(function(t){ t.ests.forEach(function(e){ if (e.rid == null || e.rid === '') m['n:' + e.id] = {id: 'n:' + e.id, name: e.nome, sexo: e.sexo || ''}; }); }); return m; }
  function estNovo(r, a){ return {id: nid(), nome: r.name || String(a), rid: a, enc: r.encarregado || '', tel: String(r.phone || '').replace(/\D/g, '')}; }
  function gravarTurmas(O){
    var d = NB(), velhas = {}, ests = {}, porRid = {}, R = regras(), PR = {};
    d.turmas.forEach(function(t){ velhas[t.id] = t; t.ests.forEach(function(e){ ests[e.id] = e; if (e.rid != null && e.rid !== '') (porRid[String(e.rid)] = porRid[String(e.rid)] || []).push({t: t.id, e: e}); }); });
    alunosTodos().forEach(function(r){ PR[String(r.id)] = r; });
    d.turmas = O.turmas.map(function(v){
      var t = velhas[v.id] ? JSON.parse(JSON.stringify(velhas[v.id])) : {id: v.id, tipo: /pr[eé]-?escolar|inicia/i.test(v.classe) ? 'qual' : 'num', discs: [], ests: []};
      var rg = regraDe(v.classe, R), mono = rg ? rg.regime === 'mono' : t.tipo === 'qual' || (numClasse(v.classe) >= 1 && numClasse(v.classe) <= 6), dv = {};
      t.classe = v.classe; t.letra = v.letra || ''; t.unid = unidNome(v.unidade) || t.unid || ''; t.prof = (mono ? v.prof : v.director) || '';
      ['turno', 'sala'].forEach(function(k){ if (v[k]) t[k] = v[k]; else delete t[k]; });
      (t.discs || []).forEach(function(x){ dv[x.id] = x; });
      t.discs = v.disc.map(function(x){ var o = x.id && dv[x.id] ? dv[x.id] : {id: x.id || nid()}; o.nome = x.d; if (x.prof) o.prof = x.prof; else delete o.prof; if (x.tempos) o.tempos = x.tempos; else delete o.tempos; return o; });
      t.ests = v.alunos.map(function(a){ var k = String(a); if (k.indexOf('n:') === 0) return ests[k.slice(2)] || null;
        var c = porRid[k] || [], m = c.filter(function(z){ return z.t === v.id; })[0] || c[0]; return m ? m.e : estNovo(PR[k] || {}, a); }).filter(Boolean);
      var vistos = {}; t.ests = t.ests.filter(function(e){ if (vistos[e.id]) return false; vistos[e.id] = 1; return true; });
      t.ests.sort(function(a, b){ return String(a.nome).localeCompare(String(b.nome), 'pt'); });
      return t; });
    return gravarNB(d);
  }
  function pag(){ try { return W.sigaContaLerPag ? W.sigaContaLerPag() : null; } catch (e) { return null; } }
  function alunosTodos(){ return ((pag() || {}).records || []).filter(function(r){ return r && r.name; }); }
  function alunos(){ return alunosTodos().filter(function(r){ return !/Saiu|Transferid/.test(r.status || ''); }); }
  function unidNome(s){ var o = pag() || {}, m = /^Escola (\d+)$/.exec(s || ''); return m && o.schoolNames && o.schoolNames[+m[1] - 1] ? o.schoolNames[+m[1] - 1] : (s || ''); }
  function classes(){ var s = {}; alunos().forEach(function(r){ if (r.classe && String(r.classe).trim()) s[canonClasse(r.classe)] = 1; }); NB().turmas.forEach(function(t){ if (t.tipo !== 'qual' || t.classe) s[t.classe] = 1; });
    return Object.keys(s).sort(function(a, b){ var na = numClasse(a), nb = numClasse(b); return (na && nb) ? na - nb : (na ? 1 : nb ? -1 : a.localeCompare(b, 'pt', {numeric: true})); }); }
  function digitos(t){ var d = String(t || '').replace(/\D/g, ''); return d.length > 9 ? d.slice(-9) : d; }
  function professores(o){ var s = {}; E.professores(NB()).concat(professoresV(o)).forEach(function(x){ s[x] = 1; }); return Object.keys(s).sort(function(a, b){ return a.localeCompare(b, 'pt'); }); }
  function professoresV(o){ var s = {}; U.usuarios().forEach(function(u){ if (u.ativo !== false && /professor|educador|coordenacao/.test(u.funcao || '')) s[u.nome || u.utilizador] = 1; }); (o || T()).turmas.forEach(function(t){ if (t.prof) s[t.prof] = 1; (t.disc || []).forEach(function(d){ if (d.prof) s[d.prof] = 1; }); }); return Object.keys(s).filter(Boolean).sort(function(a, b){ return a.localeCompare(b, 'pt'); }); }
  function podeTurmas(){ return !U.soLeitura() && (U.admin() || U.pode('notas') || U.pode('diario')) && E.editar(NB()); }
  function novaTurma(classe, letra, unidade){ var rg = regraDe(classe); return {id: nid(), classe: classe, letra: letra, unidade: unidade || '', prof: '', director: '', turno: 'Manhã', alunos: [], disc: (E.discsPadrao(classe) || (rg ? rg.disc : [])).map(function(d){ return {d: d, prof: '', tempos: ''}; })}; }
  function nomeT(t){ return t.classe + ' ' + t.letra; }
  var LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  W.sigaAbrirTurmas = function(){
    var O = T(), R = regras(), orig = JSON.stringify(O), ro = !podeTurmas(), cl = null, tu = null, sub = 'al', ab = 'tu', prop = null, ND = NB(), NBT = {};
    ND.turmas.forEach(function(t){ NBT[t.id] = t; });
    function vis(t){ return !ro || !NBT[t.id] || E.turma(ND, NBT[t.id]); }
    var j = W.sigaJanela('sgTurmas', '🏫 Turmas e disciplinas', 'Ano lectivo ' + (W.sigaAnoLectivo ? W.sigaAnoLectivo() : '') + (R.cambridge && R.cambridge.on ? ' · currículo Cambridge' : ' · currículo nacional') + '. São as mesmas turmas do Notas e Boletins. Regras em Configurações › Regras da educação nacional.', [['tu', '🏫 Turmas'], ['di', '📚 Disciplinas'], ['pr', '🧑‍🏫 Professores']]);
    j.cx.insertAdjacentHTML('beforeend', '<div class="rp"><span class="av"></span>' + (ro ? '' : '<button class="b p" data-gr>💾 Guardar</button>') + '</div>');
    j.el.__antesFechar = function(){ return JSON.stringify(O) === orig || confirm('Há alterações por guardar. Fechar sem guardar?'); };
    var AL = alunos(), PORID = {}, PS = pseudo(); AL.forEach(function(r){ PORID[r.id] = r; }); Object.keys(PS).forEach(function(k){ PORID[k] = PS[k]; });
    function daClasse(c){ return AL.filter(function(r){ return canonClasse(r.classe) === c; }); }
    function turmasDe(c){ return O.turmas.filter(function(t){ return t.classe === c && vis(t); }).sort(function(a, b){ return a.letra.localeCompare(b.letra); }); }
    function semTurma(c){ var em = {}; turmasDe(c).forEach(function(t){ t.alunos.forEach(function(id){ em[id] = 1; }); }); return daClasse(c).filter(function(r){ return !em[r.id]; }); }
    function dl(){ return '<datalist id="sgProfs">' + professores(O).map(function(p){ return '<option value="' + esc(p) + '">'; }).join('') + '</datalist>'; }
    function barra(n, lim){ var p = Math.min(100, Math.round(100 * n / (lim || 40))); return '<div style="height:7px;border-radius:4px;background:#e3e8ef;margin:8px 0"><div style="height:7px;border-radius:4px;width:' + p + '%;background:' + (p >= 100 ? '#c0392b' : '#1e9e5a') + '"></div></div>'; }
    function desenhar(){
      var h = (ro ? '<div class="ro">Só para ver: as turmas e os professores são escolhidos pela Direcção ou Coordenação (ou por quem tem o módulo Notas, enquanto nenhum professor estiver atribuído).</div>' : '') + dl();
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
      var pos = {}; novas.forEach(function(t){ t.alunos.forEach(function(a){ pos[String(a)] = 1; }); });
      var resto = velhas.filter(function(v){ return novas.indexOf(v) < 0; }); resto.forEach(function(v){ v.alunos = v.alunos.filter(function(a){ return !pos[String(a)]; }); });   // 2.1.36: turmas a mais ficam (podem ter notas)
      O.turmas = O.turmas.filter(function(t){ return t.classe !== p.classe; }).concat(novas, resto); prop = null; aviso(j, 'Turmas formadas. Carregue em Guardar para ficarem.', '#8a5a00');
    }
    function turma(){ return O.turmas.filter(function(x){ return x.id === tu; })[0]; }
    j.el.addEventListener('click', function(e){
      var x = e.target.closest('[data-ab]'); if (x) { ab = x.getAttribute('data-ab'); [].forEach.call(j.el.querySelectorAll('.hd .ab button'), function(b){ b.classList.toggle('on', b === x); }); desenhar(); return; }
      x = e.target.closest('[data-cl]'); if (x) { cl = x.getAttribute('data-cl'); tu = null; prop = null; desenhar(); return; }
      x = e.target.closest('[data-abrir]'); if (x) { tu = x.getAttribute('data-abrir'); sub = 'al'; desenhar(); return; }
      if (e.target.closest('[data-volta]')) { e.preventDefault(); tu = null; desenhar(); return; }
      x = e.target.closest('[data-sub]'); if (x) { sub = x.getAttribute('data-sub'); desenhar(); return; }
      if (e.target.closest('[data-gr]')) { if (!ro && gravarTurmas(O)) { O = T(); orig = JSON.stringify(O); ND = NB(); NBT = {}; ND.turmas.forEach(function(t){ NBT[t.id] = t; }); PS = pseudo(); Object.keys(PS).forEach(function(k){ PORID[k] = PS[k]; }); aviso(j, '✔ Turmas guardadas no Notas e Boletins.'); desenhar(); } else aviso(j, 'Não foi possível guardar (modo só de consulta).', '#b3261e'); return; }
      if (ro) return;
      if (e.target.closest('[data-nova]')) { var ls = turmasDe(cl).map(function(t){ return t.letra; }), L = LETRAS.split('').filter(function(l){ return ls.indexOf(l) < 0; })[0] || String(ls.length + 1); var t0 = novaTurma(cl, L); O.turmas.push(t0); tu = t0.id; sub = 'da'; desenhar(); return; }
      if (e.target.closest('[data-formar]')) { prop = propor(cl); if (!prop) { alert('Não há alunos com a classe «' + cl + '» nas fichas.'); } tu = null; desenhar(); return; }
      if (e.target.closest('[data-cancf]')) { prop = null; desenhar(); return; }
      if (e.target.closest('[data-conff]')) { confirmar(); desenhar(); return; }
      if (e.target.closest('[data-livres]')) { var ts = turmasDe(cl), n = 0; semTurma(cl).forEach(function(r){ ts.sort(function(a, b){ return a.alunos.length - b.alunos.length; }); if (ts[0].alunos.length < R.limite) { ts[0].alunos.push(r.id); n++; } }); aviso(j, n + ' alunos postos nas turmas com lugar. Carregue em Guardar.', '#8a5a00'); desenhar(); return; }
      var t = turma(); if (!t) return;
      x = e.target.closest('[data-tira]'); if (x) { t.disc.splice(+x.getAttribute('data-tira'), 1); desenhar(); return; }
      if (e.target.closest('[data-acrd]')) { var inp = j.el.querySelector('[data-novad]'), v = inp && inp.value.trim(); if (v) { t.disc.push({d: v, prof: '', tempos: ''}); desenhar(); } return; }
      if (e.target.closest('[data-apagar]')) { var nn = ND.notas && ND.notas[t.id]; if (nn && Object.keys(nn).length) { alert('A turma ' + nomeT(t) + ' já tem notas lançadas. Para não as perder, apague-a no Notas e Boletins (separador Turmas), que pede confirmação e apaga as notas com ela.'); return; } if (confirm('Apagar a turma ' + nomeT(t) + '? Os alunos ficam sem turma (nenhum aluno é apagado).')) { O.turmas = O.turmas.filter(function(z){ return z !== t; }); tu = null; desenhar(); } return; }
    });
    j.el.addEventListener('change', function(e){ var x = e.target, t = turma(); if (!t || ro) return;
      if (x.hasAttribute('data-t')) { t[x.getAttribute('data-t')] = x.value.trim(); if (x.getAttribute('data-t') === 'letra') desenhar(); return; }
      if (x.hasAttribute('data-di')) { t.disc[+x.getAttribute('data-di')][x.getAttribute('data-f')] = x.value.trim(); return; }
      if (x.hasAttribute('data-mv') && x.value) { var aid = x.getAttribute('data-mv'), id2 = x.value; t.alunos = t.alunos.filter(function(a){ return String(a) !== String(aid); }); if (id2 !== '_sai') O.turmas.forEach(function(z){ if (z.id === id2) z.alunos.push(isNaN(+aid) ? aid : +aid); }); desenhar(); return; }
      if (x.hasAttribute('data-junta') && x.value) { var v = x.value; t.alunos.push(isNaN(+v) ? v : +v); desenhar(); }
    });
    desenhar();
  };

  // ================================================================ 2.1.36: passar as turmas da 2.1.34/2.1.35 para o Notas e Boletins (uma vez)
  function migrar(){
    var l = U.LD(); if (!l || U.soLeitura()) return;
    var st = l.siga_turmas && l.siga_turmas.keys; if (st && st.migrado_236) return;
    var ot = ler('siga_turmas', 'turmas_v1', null), cn = ler('siga_cambridge', 'notas_v1', null), cc = ler('siga_cambridge', 'config_v1', null);
    var tem = (ot && ot.turmas && ot.turmas.length) || (cn && cn.t && Object.keys(cn.t).length) || cc;
    if (!tem) return;   // nada da 2.1.34/2.1.35: não escreve nada
    var d = NB(), R = regras(), camOn = !!(R.cambridge && R.cambridge.on), exc = (cc && cc.excecoes) || [], idm = {}, PR = {}, n = 0;
    alunosTodos().forEach(function(r){ PR[String(r.id)] = r; });
    function est(t, a){ var k = String(a), e = t.ests.filter(function(x){ return String(x.rid) === k; })[0]; if (e) return e; var r = PR[k]; if (!r) return null; var nm = nrm(r.name);
      e = t.ests.filter(function(x){ return (x.rid == null || x.rid === '') && nrm(x.nome) === nm; })[0]; if (e) { e.rid = r.id; return e; } e = estNovo(r, r.id); t.ests.push(e); return e; }
    function disc(t, nome, prof){ var k = nrm(nome), x = t.discs.filter(function(z){ return nrm(z.nome) === k; })[0]; if (!x) { x = {id: nid(), nome: nome}; t.discs.push(x); } if (prof && !x.prof) x.prof = prof; return x; }
    function no(o, ks){ ks.forEach(function(k){ o = o[k] = o[k] || {}; }); return o; }
    ((ot && ot.turmas) || []).forEach(function(o){ var c = canonClasse(o.classe), L = nrm(o.letra);
      var t = d.turmas.filter(function(z){ return canonClasse(z.classe) === c && nrm(z.letra) === L; })[0];
      if (!t) { t = {id: o.id, classe: c, letra: o.letra || '', unid: unidNome(o.unidade) || '', tipo: camOn && exc.indexOf(o.id) < 0 ? 'cam' : (/pr[eé]-?escolar|inicia/i.test(c) ? 'qual' : 'num'), prof: '', discs: [], ests: []}; d.turmas.push(t); n++; }
      if (!t.prof) t.prof = o.prof || o.director || '';
      if (o.turno && !t.turno) t.turno = o.turno; if (o.sala && !t.sala) t.sala = o.sala;
      (o.disc || []).forEach(function(x){ var dd = disc(t, x.d, x.prof); if (x.tempos && !dd.tempos) dd.tempos = x.tempos; });
      (o.alunos || []).forEach(function(a){ est(t, a); });
      t.ests.sort(function(a, b){ return String(a.nome).localeCompare(String(b.nome), 'pt'); });
      idm[o.id] = t; });
    if (cn && cn.t) Object.keys(cn.t).forEach(function(tid){ var t = idm[tid]; if (!t) return; var byD = cn.t[tid];
      Object.keys(byD).forEach(function(dn){ var dd = disc(t, dn); Object.keys(byD[dn]).forEach(function(term){ var cel = byD[dn][term] || {};
        Object.keys(cel).forEach(function(a){ var e = est(t, isNaN(+a) ? a : +a), v = cel[a] || {}; if (!e) return;
          if (v.cw !== undefined || v.tt !== undefined) { var r = no(d.notas, [t.id, dd.id, term, e.id]); if (v.cw !== undefined && r.a1 === undefined) r.a1 = v.cw; if (v.tt !== undefined && r.acp === undefined) r.acp = v.tt; }
          if (v.ck !== undefined && v.ck !== '') { var c1 = no(d, ['ckp', t.id, dd.id]); if (c1[e.id] === undefined) c1[e.id] = v.ck; }
          if (v.of) { var c2 = no(d, ['camOf', t.id, dd.id]); if (c2[e.id] === undefined) c2[e.id] = v.of; } }); }); }); });
    if (cc) { if (d.camPeso == null && cc.pesoCW != null) d.camPeso = cc.pesoCW; if (!d.camLim && cc.letras) d.camLim = cc.letras.map(function(x){ return x[1]; }).join(','); if (!d.ckBandas && cc.bandas) d.ckBandas = cc.bandas; if (!d.ckClasses && cc.checkpoint) d.ckClasses = cc.checkpoint; }
    if (gravarNB(d)) { l.siga_turmas = l.siga_turmas || {}; l.siga_turmas.keys = l.siga_turmas.keys || {}; l.siga_turmas.keys.migrado_236 = new Date().toISOString().slice(0, 16) + ' · ' + n + ' turma(s) novas'; marcar(); }
  }
  W.__sigaMigrar236 = migrar;   // usado nos testes
  setInterval(function(){ try { migrar(); } catch (e) {} }, 3000);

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
