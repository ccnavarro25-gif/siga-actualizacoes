  // ---------- SIGA 2.1.36: professores, regras da escola, comportamento, 2.ª chamada e documentos ----------
  function ENS(){ try { return parent.sigaEnsino || null; } catch(e) { return null; } }
  function minhaTurma(t){ var E = ENS(); return !E || E.turma(D, t); }
  function minhaDisc(t, d){ var E = ENS(); return !E || E.disc(D, t, d); }
  function geralMeu(t){ var E = ENS(); return !E || E.geral(D, t); }
  function podeTurmas(){ var E = ENS(); return !E || E.editar(D); }
  function podeRegras(){ var E = ENS(); return !E || E.editar(D); }
  function exame6(d){ var E = ENS(); if (!E || !E.exame6) return null; return E.exame6(d.nome); }
  function exames6Txt(){ var E = ENS(); return E && E.exames6Txt ? E.exames6Txt() : 'Português e Matemática'; }
  function finjDe(tid, tri, sid){ var f = D.finj && D.finj[tid]; f = f && f[tri]; return f && f[sid] != null ? f[sid] : ''; }
  function compDe(t, sid){
    var tem = false, s = 0;
    [1, 2, 3].forEach(function(k){ var v = finjDe(t.id, k, sid); if (v !== '') { tem = true; s += +v || 0; } });
    if (!tem) return null;
    var E = ENS(), c = E && E.comportamento ? E.comportamento(s) : (s === 0 ? 'E' : s === 1 ? 'MB' : s === 2 ? 'B' : s <= 10 ? 'S' : 'NS');
    return {total: s, c: c};
  }
  function compHtml(t, s){ var c = compDe(t, s.id); if (!c) return '';
    return '<div><b>Faltas injustificadas (1.º/2.º/3.º T):</b> ' + [1, 2, 3].map(function(k){ var v = finjDe(t.id, k, s.id); return v === '' ? '—' : v; }).join(' / ') + '</div><div><b>Comportamento:</b> ' + c.c + ' (' + CLASSIF_NOME[c.c] + ')</div>'; }
  function retDe(t, sid){ var r = D.ret && D.ret[t.id]; return r && r[sid] != null ? (+r[sid] || 0) : 0; }
  function limiteRet(t){ var E = ENS(); return E && E.limiteRet ? E.limiteRet(nClasse(t)) : (nivel(t) === 'EP' ? 1 : ciclo(t) === 1 ? 2 : 1); }
  function retAviso(t, sid, sit){
    if (!/^N[aã]o/.test(sit || '')) return '';
    var n = retDe(t, sid), lim = limiteRet(t); if (!n || !lim) return '';
    return n >= lim ? ' · ⚠ já reprovou ' + n + ' vez(es) neste ciclo (limite: ' + lim + '); confirmar com a Direcção' : '';
  }
  function registo(s){ var E = ENS(); try { return (E && E.registo) ? (E.registo(s) || {}) : {}; } catch(e) { return {}; } }
  function dataPT(v){ var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : (v || ''); }
  var EXT = ['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','catorze','quinze','dezasseis','dezassete','dezoito','dezanove','vinte'];
  function rotDoc(){ return '<p style="font-size:10px;color:#888;margin-top:14px">Modelo do SIGA. Antes de entregar, confirme com o modelo oficial do MEC que a escola usa.</p>'; }
  function htmlTermos(t){ CT = t;
    var ds = t.discs, ex = SNE() && nivel(t) && t.tipo === 'num' && classeExame(t);
    var h = '<div class="boletim" style="max-width:none">' + cabecalho('Livro de Termos de Frequência · ' + nomeTurma(t) + ' · ' + D.ano) +
      '<table><tr><th>N.º</th><th style="text-align:left">Nome do aluno</th>' + ds.map(function(d){ return '<th>' + esc(d.nome) + '</th>'; }).join('') + (t.tipo === 'qual' ? '' : '<th>Média</th><th>Situação</th>') + '</tr>' +
      t.ests.map(function(s, i){ var r = t.tipo === 'qual' ? null : resumoEst(t, 'F', s.id);
        return '<tr><td>' + (i + 1) + '</td><td class="nome">' + esc(s.nome) + '</td>' + ds.map(function(d){ return t.tipo === 'qual' ? '<td style="text-align:center">' + (qualDe(t.id, d.id, 3, s.id) || '—') + '</td>' : celNota(finalDisc(t.id, d.id, s.id)); }).join('') +
          (r ? '<td style="text-align:center">' + (r.media === null ? '—' : r1(r.media)) + '</td><td>' + esc(situacao(t, 'F', s.id)) + '</td>' : '') + '</tr>'; }).join('') + '</table>' +
      '<div class="ass"><div>O(A) Director(a) de turma</div><div>O(A) Secretário(a)</div><div>' + esc(D.director || 'O(A) Director(a) da escola') + '</div></div></div>';
    if (ex) { var de = ds.filter(function(d){ return temExame(t, d); }), dois = false;
      h += '<div class="boletim" style="max-width:none">' + cabecalho('Termo de ' + nomeExame(t) + ' · ' + nomeTurma(t) + ' · ' + D.ano) +
        '<table><tr><th rowspan="2">N.º</th><th rowspan="2" style="text-align:left">Nome do aluno</th>' + de.map(function(d){ return '<th colspan="3">' + esc(d.nome) + '</th>'; }).join('') + '</tr><tr>' + de.map(function(){ return '<th>MF</th><th>' + (nClasse(t) === 3 ? 'AF' : 'Exame') + '</th><th>NF</th>'; }).join('') + '</tr>' +
        t.ests.map(function(s, i){ return '<tr><td>' + (i + 1) + '</td><td class="nome">' + esc(s.nome) + '</td>' + de.map(function(d){
          var e1 = reg(t.id, d.id, 'E', s.id), ne = notaExame(t.id, d.id, s.id), c2 = ne !== null && !(e1 && num(e1.e) !== null); if (c2) dois = true;
          return celNota(mfd(t.id, d.id, s.id)) + '<td style="text-align:center">' + (ne === null ? '—' : r1(ne) + (c2 ? ' ²' : '')) + '</td>' + celNota(nfDisc(t, d, s.id)); }).join('') + '</tr>'; }).join('') + '</table>' +
        (dois ? '<p style="font-size:10.5px">² = feito na 2.ª chamada.</p>' : '') + '<p style="font-size:10.5px">MF = média de frequência · NF = nota final. ' + esc(regraNF(t)) + '</p>' +
        '<div class="ass"><div>O(A) Presidente do júri</div><div>O(A) Secretário(a)</div><div>' + esc(D.director || 'O(A) Director(a) da escola') + '</div></div></div>';
    }
    return h + rotDoc();
  }
  function htmlDecl(t, s){ CT = t;
    var sit = t.tipo === 'qual' ? '' : situacao(t, 'F', s.id), cert = classeExame(t) && /^Aprovado/.test(sit), r = registo(s), sneN = SNE() && t.tipo === 'num' && nivel(t);
    var lin = t.discs.map(function(d){ var f = t.tipo === 'qual' ? null : finalDisc(t.id, d.id, s.id), v = f === null ? null : Math.round(f);
      return '<tr><td class="nome">' + esc(d.nome) + '</td><td style="text-align:center">' + (t.tipo === 'qual' ? (qualDe(t.id, d.id, 3, s.id) || '—') : v === null ? '—' : v + (v >= 0 && v <= 20 && t.tipo !== 'cam' ? ' (' + EXT[v] + ')' : '') + (letra(f) ? ' ' + letra(f) : '')) + '</td>' + (sneN ? '<td style="text-align:center">' + (classif(f) || '—') + '</td>' : '') + '</tr>'; }).join('');
    return '<div class="boletim">' + cabecalho(cert ? 'Certificado de habilitações' : 'Declaração de notas') +
      '<h2 style="text-align:center;margin:14px 0">' + (cert ? 'CERTIFICADO DE HABILITAÇÕES' : 'DECLARAÇÃO DE NOTAS') + '</h2>' +
      '<p style="line-height:1.8;text-align:justify;font-size:13px">Para os devidos efeitos, declara-se que <b>' + esc(s.nome) + '</b>' + (r.nascimento ? ', nascido(a) a ' + esc(dataPT(r.nascimento)) : '') + ((r.encarregado || s.enc) ? ', educando(a) de ' + esc(r.encarregado || s.enc) : '') +
      ', frequentou nesta escola, no ano lectivo de ' + esc(D.ano) + ', a <b>' + esc(t.classe) + '</b>' + (t.letra ? ', turma ' + esc(t.letra) : '') + ', com as seguintes classificações finais:</p>' +
      '<table><tr><th style="text-align:left">Disciplina</th><th>Nota final</th>' + (sneN ? '<th>Classificação</th>' : '') + '</tr>' + lin + '</table>' +
      (sit ? '<div class="res"><b>Situação no fim do ano:</b> ' + esc(sit) + '</div>' : '') +
      '<p style="margin-top:16px">' + esc(CIDADE || '') + (CIDADE ? ', ' : '') + new Date().toLocaleDateString('pt-PT', {day: 'numeric', month: 'long', year: 'numeric'}) + '</p>' +
      '<div class="ass"><div>' + esc(D.director || 'O(A) Director(a) da escola') + '</div><div>Carimbo da escola</div></div>' + rotDoc() + '</div>';
  }
  function htmlFicha(t, s){ CT = t;
    var r = registo(s), encs = (r.encarregados && r.encarregados.length) ? r.encarregados : [{nome: r.encarregado || s.enc, telefone: r.phone || s.tel}], c = compDe(t, s.id);
    function lin(k, v){ return '<tr><th style="text-align:left;width:34%">' + k + '</th><td>' + esc(v || '—') + '</td></tr>'; }
    return '<div class="boletim">' + cabecalho('Ficha-cadastro do aluno · ' + D.ano) +
      '<h3>Identificação</h3><table>' + lin('Nome completo', s.nome) + lin('Data de nascimento', dataPT(r.nascimento)) + lin('Sexo', r.sexo === 'F' ? 'Feminino' : r.sexo === 'M' ? 'Masculino' : r.sexo) + lin('Documento de identificação', r.documento) + lin('Morada', r.morada) + '</table>' +
      '<h3>Encarregado(s) de educação</h3><table><tr><th style="text-align:left">Nome</th><th>Parentesco</th><th>Telefone</th><th>Profissão</th></tr>' + encs.map(function(e){ return '<tr><td class="nome">' + esc(e.nome || '—') + '</td><td>' + esc(e.parentesco || '') + '</td><td>' + esc(e.telefone || '') + '</td><td>' + esc(e.profissao || '') + '</td></tr>'; }).join('') + '</table>' +
      '<h3>Percurso escolar</h3><table>' + lin('Ano lectivo', String(D.ano)) + lin('Classe e turma', nomeTurma(t)) + lin('Data de inscrição', dataPT(r.dataInscricao)) + (t.tipo === 'qual' ? '' : lin('Situação no fim do ano', situacao(t, 'F', s.id))) +
      lin('Faltas (1.º/2.º/3.º T)', [1, 2, 3].map(function(k){ var f = faltasDe(t.id, k, s.id); return f === '' ? '—' : f; }).join(' / ')) + (c ? lin('Comportamento', c.c + ' (' + CLASSIF_NOME[c.c] + ')') : '') + lin('Reprovações anteriores no ciclo', String(retDe(t, s.id))) + '</table>' +
      '<h3>Observações</h3><div style="border:1px solid #ccd;min-height:60px;padding:6px">' + esc([3, 2, 1].map(function(k){ return obsDe(t.id, k, s.id); }).filter(Boolean)[0] || '') + '</div>' + rotDoc() + '</div>';
  }
  function estadoTurmas(){
    var E = ENS(), p = podeTurmas();
    $('novaTurma').style.display = p ? '' : 'none';
    var ft = false; try { ft = !!parent.sigaAbrirTurmas; } catch(e) {}
    $('formarWrap').style.display = p && ft ? '' : 'none';
    $('avTurmas').textContent = !E ? '' : !E.atribuidas(D) ? (E.gestor(D) ? 'Para cada professor ver e lançar só as suas turmas, escreva em cada turma (ou disciplina) o nome da conta do professor no SIGA.' : '') : !p ? 'Vê só as turmas e disciplinas que lhe foram atribuídas. As turmas e os professores são escolhidos pela Direcção ou Coordenação.' : '';
    var ab = document.querySelector('.aba[data-aba="config"]'); if (ab) ab.style.display = podeRegras() ? '' : 'none';
  }
  function desenharProfs(){
    var el = $('tProfs'); if (!el) return;
    if (!edit || !edit.discs.length) { el.innerHTML = ''; return; }
    var E = ENS(), ps = E && E.professores ? E.professores(D) : [];
    $('dlProfs').innerHTML = ps.map(function(p){ return '<option value="' + esc(p) + '">'; }).join('');
    el.innerHTML = '<details' + (edit.discs.some(function(d){ return d.prof; }) ? ' open' : '') + ' style="margin:2px 0 10px"><summary class="dica" style="cursor:pointer">👤 Professor(a) de cada disciplina (em branco: o(a) professor(a) da turma)</summary>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px;margin-top:6px">' + edit.discs.map(function(d, i){ return '<label class="dica" style="display:flex;flex-direction:column;gap:2px">' + esc(d.nome) + '<input list="dlProfs" data-pi="' + i + '" value="' + esc(d.prof || '') + '"></label>'; }).join('') + '</div></details>';
  }
  document.body.insertAdjacentHTML('beforeend', '<datalist id="dlProfs"></datalist>');
  $('tProf').setAttribute('list', 'dlProfs');
  $('tProfs').addEventListener('change', function(e){ var x = e.target.closest('[data-pi]'); if (!x || !edit) return; var d = edit.discs[+x.getAttribute('data-pi')]; if (!d) return; d.prof = x.value.trim(); if (!d.prof) delete d.prof; });
  $('formarTurmas').onclick = function(){ try { parent.sigaAbrirTurmas(); } catch(e) {} };
  $('docTermos').onclick = function(){ var t = turma($('bTurma').value); if (!t || !t.ests.length) { toast('A turma não tem alunos.'); return; } imprimirDoc('Livro de termos – ' + nomeTurma(t), htmlTermos(t), true); };
  $('docDecl').onclick = function(){ var x = estSel(); if (!x[1]) return; imprimirDoc('Declaração – ' + x[1].nome, htmlDecl(x[0], x[1])); };
  $('docFicha').onclick = function(){ var x = estSel(); if (!x[1]) return; imprimirDoc('Ficha-cadastro – ' + x[1].nome, htmlFicha(x[0], x[1])); };
  $('bRet').onchange = function(){ var x = estSel(), t = x[0], s = x[1]; if (!s) return; var v = parseInt(this.value, 10) || 0; D.ret = D.ret || {}; D.ret[t.id] = D.ret[t.id] || {}; if (!v) delete D.ret[t.id][s.id]; else D.ret[t.id][s.id] = Math.max(0, Math.min(9, v)); guardar(); desenharBoletim(); toast('✔ Guardado.'); };
  estadoTurmas();

