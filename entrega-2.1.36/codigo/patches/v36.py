# SIGA 2.1.36 — Notas e Boletins: professores, regras da escola, exames da 6.ª, AT, comportamento, 2.ª chamada, documentos.
import os
_SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
HELP = open(os.path.join(_SRC, 'notas36.js'), encoding='utf8').read()
P36 = {'notas': [
  # --- marcação (HTML)
  ('<div class="linha"><button class="btn" id="novaTurma">＋ Nova turma</button></div>',
   '<div class="linha"><button class="btn" id="novaTurma">＋ Nova turma</button><span id="formarWrap" style="display:none"><button class="btn" id="formarTurmas">🧩 Formar turmas e escolher professores</button></span></div>\n    <p class="dica" id="avTurmas"></p>', 1),
  ('<option value="E">Exame / Avaliação final</option></select>',
   '<option value="E">Exame / Avaliação final</option><option value="E2">Exame — 2.ª chamada</option></select>', 1),
  ('<button class="btn verde" id="whatsBol">📲 Enviar ao encarregado</button>\n      </div>',
   '<button class="btn verde" id="whatsBol">📲 Enviar ao encarregado</button>\n      </div>\n      <div class="linha" style="margin-top:6px"><div class="campo" style="flex:0 1 190px"><label>Reprovações anteriores no ciclo</label><input id="bRet" type="number" min="0" max="9" placeholder="0"></div><button class="btn" id="docTermos">📘 Termos (livro de termos de frequência e de exame da turma)</button><button class="btn" id="docDecl">📄 Declaração de notas (ou certificado, se concluiu o ciclo)</button><button class="btn" id="docFicha">🗂️ Ficha-cadastro do aluno</button></div>', 1),
  ('<div class="chips" id="tDiscs" style="margin:6px 0"></div>', '<div class="chips" id="tDiscs" style="margin:6px 0"></div>\n  <div id="tProfs"></div>', 1),
  ('<label>Director(a) de turma / educador(a)</label>', '<label>Professor(a) da turma / director(a) de turma / educador(a)</label>', 1),
  ('<option value="sne">Antiga: MT = (2 × MACS + ACP) ÷ 3 em todas as classes</option>', '<option value="sne">Antiga: MT = (2 × MACS + AT) ÷ 3 em todas as classes</option>', 1),
  ('ACP = Avaliação Contínua Parcial.', 'AT = Avaliação Trimestral (nas regras antigas chamava-se ACP).', 1),
  # --- disciplinas padrão vêm das regras da escola (Configurações › Regras da educação nacional)
  ("  function padraoDiscs(classe, tipo){\n",
   "  function padraoDiscs(classe, tipo){\n    if (tipo !== 'qual' && classe !== 'Pré-escolar' && classe !== 'Iniciação') { try { var rl = parent.sigaEnsino && parent.sigaEnsino.discsPadrao(classe); if (rl && rl.length) return rl; } catch(e) {} }\n", 1),
  ("notas: {}, faltas: {}, obs: {}, seq: 1}", "notas: {}, faltas: {}, finj: {}, obs: {}, ret: {}, seq: 1}", 1),
  # --- exames da 6.ª configuráveis; 2.ª chamada
  ("if (d.exame !== undefined) return !!d.exame; var n = nClasse(t); return n <= 6 ?",
   "if (d.exame !== undefined) return !!d.exame; var n = nClasse(t); if (n === 6) { var x6 = exame6(d); if (x6 !== null) return x6; } return n <= 6 ?", 1),
  ("function notaExame(tid, did, sid){ var r = reg(tid, did, 'E', sid); return r ? num(r.e) : null; }",
   "function notaExame(tid, did, sid){ var r = reg(tid, did, 'E', sid), v = r ? num(r.e) : null; if (v === null) { var r2 = reg(tid, did, 'E2', sid); v = r2 ? num(r2.e) : null; } return v; }", 1),
  ("    } else if (tri === 'E') {\n", "    } else if (tri === 'E' || tri === 'E2') {\n", 1),
  ("var r = reg(t.id, did, 'E', s.id) || {}, f = mfd(t.id, did, s.id)", "var r = reg(t.id, did, tri, s.id) || {}, f = mfd(t.id, did, s.id)", 1),
  ("      $('lDica').textContent = nomeExame(t) + ' de 0 a 20. ' + regraNF(t);",
   "      $('lDica').textContent = (tri === 'E2' ? '2.ª chamada: só para quem faltou à 1.ª chamada. Se o aluno tiver nota na 1.ª chamada, conta essa. ' : '') + nomeExame(t) + ' de 0 a 20. ' + regraNF(t);", 1),
  ("(tri === 'E' ? 'os exames' :", "(tri === 'E' ? 'os exames' : tri === 'E2' ? 'os exames da 2.ª chamada' :", 1),
  ("(tri === 'E' ? 'dos exames' :", "(tri === 'E' ? 'dos exames' : tri === 'E2' ? 'dos exames da 2.ª chamada' :", 1),
  ("Na 6.ª há exame de Português e Matemática; aprova", "Na 6.ª há exame de ' + esc(exames6Txt()) + '; aprova", 1),
  ("'<span style=\"color:#8a5a00\">Confirme sempre",
   "(function(){ try { return parent.sigaAbrirRegras ? '• As disciplinas de cada classe, os exames da 6.ª, o ensino bilingue, o comportamento e o limite de reprovações mudam-se em <b>Configurações › Regras da educação nacional</b>.<br>' : ''; } catch(e) { return ''; } })() + '<span style=\"color:#8a5a00\">Confirme sempre", 1),
  # --- AT em vez de ACP nos ecrãs
  ("(sneN ? regraMT(t) : D.formula === 'sne' ? 'MT = (2 × MACS + ACP) ÷ 3.'", "(CT && CT.tipo === 'cam' && D.camPeso != null && D.camPeso !== '' ? 'MT = ' + D.camPeso + '% ACS (classwork) + ' + (100 - D.camPeso) + '% AT (term test).' : sneN ? regraMT(t) : D.formula === 'sne' ? 'MT = (2 × MACS + AT) ÷ 3.'", 1),
  ("'<th>' + (sneN ? 'AT' : 'ACP') + '</th><th>MT</th>'", "'<th>AT</th><th>MT</th>'", 1),
  ("(SNE() ? 'AT' : 'ACP')", "'AT'", 1),
  # --- Cambridge: peso da classwork, letras até G
  ("    var macs = media(acs), acp = num(r.acp);\n",
   "    var macs = media(acs), acp = num(r.acp), tc = CTX(tid);\n    if (tc && tc.tipo === 'cam' && D.camPeso != null && D.camPeso !== '') { var pw = Math.max(0, Math.min(100, +D.camPeso)); if (macs === null && acp === null) return null; if (macs === null) return acp; if (acp === null) return macs; return (pw * macs + (100 - pw) * acp) / 100; }\n", 1),
  ("String(D.camLim || '90,80,70,60,50,40').split(',').map(Number), g = ['A*','A','B','C','D','E'];",
   "String(D.camLim || '90,80,70,60,50,40').split(',').filter(function(x){ return x.trim() !== ''; }).map(Number), g = ['A*','A','B','C','D','E','F','G'];", 1),
  # --- reprovações: aviso na situação final
  ("if (per === 'F') return sitSNE(t, sid);", "if (per === 'F') { var sx = sitSNE(t, sid); return sx + retAviso(t, sid, sx); }", 1),
  # --- faltas injustificadas e comportamento
  ("<th>Faltas</th><th style=\"width:60%\">Observação</th>", "<th>Faltas</th><th title=\"Das faltas, quantas não foram justificadas (dão o comportamento)\">Injustificadas</th><th style=\"width:55%\">Observação</th>", 1),
  ("data-c=\"f\" inputmode=\"numeric\" value=\"' + esc(faltasDe(t.id, tri, s.id)) + '\"></td>' +",
   "data-c=\"f\" inputmode=\"numeric\" value=\"' + esc(faltasDe(t.id, tri, s.id)) + '\"></td><td><input data-s=\"' + s.id + '\" data-c=\"fi\" inputmode=\"numeric\" value=\"' + esc(finjDe(t.id, tri, s.id)) + '\"></td>' +", 1),
  ("$('lDica').textContent = 'Faltas do trimestre e observação que aparece no boletim.';",
   "$('lDica').textContent = 'Faltas do trimestre, quantas não foram justificadas (dão o comportamento) e observação que aparece no boletim.';", 1),
  ("var alvo = c === 'f' ? D.faltas : D.obs;", "var alvo = c === 'f' ? D.faltas : c === 'fi' ? (D.finj = D.finj || {}) : D.obs;", 1),
  ("alvo[t.id][tri][sid] = c === 'f' ? (parseInt(v, 10) || 0) : v;", "alvo[t.id][tri][sid] = (c === 'f' || c === 'fi') ? (parseInt(v, 10) || 0) : v;", 1),
  ("'</div><div><b>Faltas (1.º/2.º/3.º T):</b> ' + falt.join(' / ') + '</div></div>'", "'</div><div><b>Faltas (1.º/2.º/3.º T):</b> ' + falt.join(' / ') + '</div>' + compHtml(t, s) + '</div>'", 1),
  # --- cada professor vê e lança só o que é seu
  ("'<option value=\"\">(crie uma turma primeiro)</option>';", "(D.turmas.length ? '<option value=\"\">(sem turmas atribuídas)</option>' : '<option value=\"\">(crie uma turma primeiro)</option>');", 1),
  ("s.innerHTML = D.turmas.map(function(t){ return '<option value=\"' + t.id + '\">'",
   "s.innerHTML = D.turmas.filter(sel === 'bTurma' || sel === 'aTurma' ? geralMeu : minhaTurma).map(function(t){ return '<option value=\"' + t.id + '\">'", 1),
  ("s.innerHTML = t.discs.map(function(d){ return '<option value=\"' + d.id + '\">' + esc(d.nome) + '</option>'; }).join('') + '<option value=\"_geral\">— Faltas e observações —</option>';",
   "s.innerHTML = t.discs.filter(function(d){ return minhaDisc(t, d); }).map(function(d){ return '<option value=\"' + d.id + '\">' + esc(d.nome) + '</option>'; }).join('') + (geralMeu(t) ? '<option value=\"_geral\">— Faltas e observações —</option>' : '');", 1),
  ("s.innerHTML = '<option value=\"_geral\">Pauta geral (todas as disciplinas)</option>' + t.discs.map(",
   "s.innerHTML = (geralMeu(t) ? '<option value=\"_geral\">Pauta geral (todas as disciplinas)</option>' : '') + t.discs.filter(function(d){ return minhaDisc(t, d); }).map(", 1),
  ("    if (!t.ests.length) { g.innerHTML = '<div class=\"vazio\">A turma ainda não tem alunos.",
   "    if (!did) { g.innerHTML = '<div class=\"vazio\">Nesta turma não tem disciplinas atribuídas a si.</div>'; $('lDica').textContent = ''; return; }\n    if (!t.ests.length) { g.innerHTML = '<div class=\"vazio\">A turma ainda não tem alunos.", 1),
  ("  function desenharTurmas(){\n    var el = $('listaTurmas');\n    if (!D.turmas.length) {",
   "  function desenharTurmas(){\n    var el = $('listaTurmas'), vis = D.turmas.filter(minhaTurma); estadoTurmas();\n    if (!vis.length && D.turmas.length) { el.innerHTML = '<div class=\"vazio card\" style=\"grid-column:1/-1\">Ainda não lhe foi atribuída nenhuma turma.</div>'; return; }\n    if (!D.turmas.length) {", 1),
  ("    el.innerHTML = D.turmas.map(function(t){\n      return '<div class=\"turma\"", "    el.innerHTML = vis.map(function(t){\n      return '<div class=\"turma\"", 1),
  ("$('novaTurma').onclick = function(){ abrirTurma(null); };",
   "$('novaTurma').onclick = function(){ if (!podeTurmas()) { toast('Só a Direcção ou a Coordenação cria e muda turmas e professores.'); return; } abrirTurma(null); };", 1),
  ("var c = e.target.closest('.turma'); if (c) abrirTurma(c.getAttribute('data-id'));",
   "var c = e.target.closest('.turma'); if (!c) return; if (!podeTurmas()) { toast('Só a Direcção ou a Coordenação muda turmas e professores.'); return; } abrirTurma(c.getAttribute('data-id'));", 1),
  ("$('tClasse').value = edit.classe; $('tLetra')",
   "if (edit.classe && CLASSES.indexOf(edit.classe) < 0 && !$('tClasse').querySelector('option[value=\"' + edit.classe.replace(/\"/g, '') + '\"]')) $('tClasse').insertAdjacentHTML('beforeend', '<option value=\"' + esc(edit.classe) + '\">' + esc(edit.classe) + '</option>'); $('tClasse').value = edit.classe; $('tLetra')", 1),
  ("    $('tN').textContent = edit.ests.length;\n", "    $('tN').textContent = edit.ests.length;\n    desenharProfs();\n", 1),
  # --- reprovações no boletim
  ("    if (t) t.ests.forEach(function(e){ if (e.id === sid) s = e; });\n    if (!t || !s)",
   "    if (t) t.ests.forEach(function(e){ if (e.id === sid) s = e; });\n    if ($('bRet')) { $('bRet').value = t && s && retDe(t, s.id) ? retDe(t, s.id) : ''; $('bRet').disabled = !(t && s && geralMeu(t)); }\n    if (!t || !s)", 1),
  # --- bloco de funções novas
  ("  // ---------- abas ----------\n", HELP + "  // ---------- abas ----------\n", 1),
]}
