/* SIGA 2.1.33 (teste) — menus novos e autorizações por função.
   - Famílias (encarregados e irmãos) dentro da Secretaria: só mostra, não muda nada.
   - Na ficha de cada utilizador: «Função» (marca os módulos dessa função; o administrador pode juntar outros)
     e «Ao entrar abre em».
   Não mexe em alunos, pagamentos nem finanças. */
(function (W) {
  if (W.__sigaMenus) return; W.__sigaMenus = true;
  var D = W.document;
  function ev(s){ return (0, eval)(s); }
  function sess(){ try { return ev('typeof SESSAO !== "undefined" ? SESSAO : null'); } catch (e) { return null; } }
  function LD(){ try { return ev('typeof liveData !== "undefined" ? liveData : null'); } catch (e) { return null; } }
  function usuarios(){ var l = LD(); return (l && l.__usuarios && l.__usuarios.lista) || []; }
  function admin(){ var s = sess(); return !s || s.papel === 'admin'; }
  function soLeitura(){ try { return !!ev('(typeof CONSULTA !== "undefined" && CONSULTA) || (typeof BLOQUEADO !== "undefined" && BLOQUEADO)'); } catch (e) { return false; } }
  function pode(mod){ var s = sess(); if (!s || s.papel === 'admin') return true; return s.modulos === '*' || (Array.isArray(s.modulos) && s.modulos.indexOf(mod) >= 0); }
  function esc(t){ return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function norm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function tel(){ return D.documentElement.classList.contains('siga-tel'); }
  W.sigaMenusUtil = {sess: sess, LD: LD, admin: admin, soLeitura: soLeitura, pode: pode, esc: esc, norm: norm, usuarios: usuarios};

  // ---------------------------------------------------------------- janela comum (usada também pela 2.1.34)
  var CSS = '.sgJ{position:fixed;inset:0;z-index:99990;background:rgba(10,14,35,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:28px 12px;font-family:Inter,"Segoe UI",Arial,sans-serif}' +
    '.sgJ .cx{background:#fff;color:#1f2d5c;border-radius:16px;width:min(1020px,100%);box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden}' +
    '.sgJ .hd{background:linear-gradient(180deg,#1f2d5c,#22346b);color:#fff;padding:16px 20px 12px}.sgJ .hd h2{margin:0;font-size:20px}.sgJ .hd p{margin:3px 0 0;font-size:12.5px;color:#cfd8ff}' +
    '.sgJ .hd .ab{display:flex;gap:4px;flex-wrap:wrap;margin:10px 0 -12px}.sgJ .hd .ab button{border:0;background:transparent;color:#e6ebff;padding:9px 14px;border-radius:10px 10px 0 0;font:600 13.5px inherit;cursor:pointer}.sgJ .hd .ab button.on{background:#fff;color:#1f2d5c}' +
    '.sgJ .x{float:right;border:0;background:rgba(255,255,255,.15);color:#fff;border-radius:8px;width:32px;height:32px;font-size:18px;cursor:pointer}' +
    '.sgJ .co{padding:16px 20px 20px}.sgJ .bl{border:1px solid #dde3ea;border-radius:12px;padding:14px;margin-bottom:14px;background:#f8fafc}' +
    '.sgJ h3{margin:0 0 2px;font-size:15px}.sgJ .d{font-size:12px;color:#5a6a86;margin:0 0 10px}' +
    '.sgJ .gr{display:flex;flex-wrap:wrap;gap:10px}.sgJ label.c{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#4a5a78;flex:1 1 150px}' +
    '.sgJ input,.sgJ select,.sgJ textarea{border:1px solid #c5cfdc;border-radius:8px;padding:8px 10px;font-size:14px;font-family:inherit;color:#1f2d5c;background:#fff;min-width:0}' +
    '.sgJ table{width:100%;border-collapse:collapse;font-size:13px}.sgJ th{text-align:left;font-size:12px;color:#4a5a78;padding:6px;border-bottom:1px solid #dde3ea}.sgJ td{padding:5px 6px;border-bottom:1px solid #eef1f5;vertical-align:middle}' +
    '.sgJ .b{border:1px solid #c5cfdc;background:#fff;color:#1f2d5c;border-radius:8px;padding:7px 12px;font:600 13px inherit;cursor:pointer}.sgJ .b.p{background:#5b2d9e;border-color:#5b2d9e;color:#fff}.sgJ .b.g{background:#e3a21a;border-color:#e3a21a;color:#1b1530}.sgJ .b.del{color:#b3261e}.sgJ .b:disabled{opacity:.5;cursor:default}' +
    '.sgJ .rp{display:flex;justify-content:flex-end;gap:8px;padding:12px 20px;border-top:1px solid #dde3ea;background:#f3f6fa;position:sticky;bottom:0}.sgJ .av{font-size:12.5px;margin-right:auto;align-self:center;color:#4a5a78}' +
    '.sgJ .chip{display:inline-block;border:1px solid #c5cfdc;border-radius:12px;padding:2px 8px;margin:2px 4px 2px 0;font-size:12px;background:#fff}.sgJ .chip.ir{background:#fff4d6;border-color:#e3a21a}' +
    '.sgJ .tg{width:40px;height:22px;border-radius:11px;background:#b7c1cc;position:relative;border:0;cursor:pointer;flex:none;vertical-align:middle}.sgJ .tg.on{background:#1e9e5a}.sgJ .tg i{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff}.sgJ .tg.on i{left:21px}' +
    '.sgJ .fam{border:1px solid #dde3ea;border-radius:12px;padding:10px 12px;margin-bottom:8px;background:#fff}.sgJ .fam b{font-size:14px}.sgJ .fam small{color:#5a6a86}.sgJ .fam ul{margin:6px 0 0;padding-left:18px;font-size:13px}' +
    '.sgJ .ro{background:#fff4d6;border:1px solid #e3a21a;border-radius:10px;padding:8px 12px;font-size:12.5px;margin-bottom:12px}' +
    '@media (max-width:600px){.sgJ{padding:0}.sgJ .cx{border-radius:0;min-height:100%}}';
  function estilo(){ if (!D.getElementById('sgJcss')) { var s = D.createElement('style'); s.id = 'sgJcss'; s.textContent = CSS; D.head.appendChild(s); } }
  W.sigaJanela = function(id, titulo, sub, abas){
    estilo(); var v = D.getElementById(id); if (v) v.remove();
    var w = D.createElement('div'); w.id = id; w.className = 'sgJ';
    w.innerHTML = '<div class="cx"><div class="hd"><button class="x" data-x title="Fechar">✕</button><h2>' + esc(titulo) + '</h2><p>' + esc(sub || '') + '</p>' +
      (abas && abas.length ? '<div class="ab">' + abas.map(function(a, i){ return '<button data-ab="' + esc(a[0]) + '"' + (i ? '' : ' class="on"') + '>' + esc(a[1]) + '</button>'; }).join('') + '</div>' : '') +
      '</div><div class="co"></div></div>';
    D.body.appendChild(w);
    w.addEventListener('click', function(e){ if (e.target === w || e.target.closest('[data-x]')) { if (w.__antesFechar && w.__antesFechar() === false) return; w.remove(); } });
    return {el: w, co: w.querySelector('.co'), cx: w.querySelector('.cx')};
  };

  // ---------------------------------------------------------------- itens especiais nos menus (Famílias; a 2.1.34 junta Turmas e Avaliação)
  W.__sigaEsp = W.__sigaEsp || {};
  W.sigaItemEspecial = function(id, M){ var f = W.__sigaEsp[id]; try { return f ? f(M || {}) : null; } catch (e) { return null; } };
  W.__sigaEsp.familias = function(M){ return (M.alunos || M.pagamentos) ? {i: '👪', t: 'Famílias (encarregados e irmãos)', f: function(){ W.sigaFamilias(); }} : null; };
  // cartões extra nas páginas das áreas do telemóvel (as do computador vêm do próprio menu)
  W.__sigaCartoes = W.__sigaCartoes || [];
  W.sigaCartaoArea = function(o){ W.__sigaCartoes.push(o); };
  W.sigaCartaoArea({cls: 'sg-familias', area: /^(Secretaria|Secretariat|Secretaría)$/, ic: '👪', icn: 'users', t: 'Famílias', d: 'Encarregados e irmãos', mostra: function(){ return pode('alunos') || pode('pagamentos'); }, f: function(){ W.sigaFamilias(); }});
  function cartoes(){
    var ar = D.getElementById('sigaArea'); if (!ar || !ar.classList.contains('on')) return;
    var h = ((ar.querySelector('h1') || {}).textContent || '').trim(), mo = ar.querySelector('.sa-mo'); if (!mo) return;
    W.__sigaCartoes.forEach(function(o){
      if (!o.area.test(h) || ar.querySelector('.' + o.cls) || (o.mostra && !o.mostra())) return;
      var c = mo.cloneNode(true); c.classList.add(o.cls); [].slice.call(c.attributes).forEach(function(at){ if (/^data-/.test(at.name)) c.removeAttribute(at.name); });
      var st = c.querySelector('strong'), sm = c.querySelector('small'), ic = c.querySelector('.e,.sa-ic,i,b'); if (st) st.textContent = o.t; if (sm) sm.textContent = o.d; else if (st && o.d) { sm = D.createElement('small'); sm.textContent = o.d; st.parentNode.insertBefore(sm, st.nextSibling); } if (ic) { if (o.icn && W.sigaIcone) ic.innerHTML = W.sigaIcone(o.icn); else ic.textContent = o.ic; }
      c.onclick = function(e){ e.preventDefault(); e.stopPropagation(); o.f(); }; var ult = ar.querySelectorAll('.sa-mo'); ult = ult[ult.length - 1]; ult.parentNode.insertBefore(c, ult.nextSibling);
    });
  }

  // ---------------------------------------------------------------- Famílias: encarregados e irmãos (agrupa pelo telefone do encarregado)
  function lerPag(){ try { return W.sigaContaLerPag ? W.sigaContaLerPag() : null; } catch (e) { return null; } }
  function digitos(t){ var d = String(t || '').replace(/\D/g, ''); return d.length > 9 ? d.slice(-9) : d; }
  W.sigaFamiliasDe = function(o){
    o = o || lerPag() || {}; var nomes = o.schoolNames || [], g = {}, l = [];
    function unid(s){ var m = /^Escola (\d+)$/.exec(s || ''); return m && nomes[+m[1] - 1] ? nomes[+m[1] - 1] : (s || ''); }
    (o.records || []).forEach(function(r){
      if (!r || !r.name || /Saiu|Transferid/.test(r.status || '')) return;
      var k = digitos(r.phone); k = k.length >= 7 ? 't' + k : (norm(r.encarregado) && !/^encarregado d/.test(norm(r.encarregado)) ? 'n' + norm(r.encarregado) : 'a' + r.id);
      if (!g[k]) { g[k] = {enc: r.encarregado || '', tel: r.phone || '', filhos: []}; l.push(g[k]); }
      if (!g[k].enc && r.encarregado) g[k].enc = r.encarregado;
      g[k].filhos.push({nome: r.name, classe: r.classe || '', unidade: unid(r.school)});
    });
    l.sort(function(a, b){ return b.filhos.length - a.filhos.length || String(a.enc).localeCompare(String(b.enc), 'pt'); });
    return l;
  };
  W.sigaFamilias = function(){
    var j = W.sigaJanela('sgFam', '👪 Famílias', 'Encarregados e irmãos. O SIGA junta os alunos pelo telefone do encarregado. Esta página só mostra; para mudar, use a ficha do aluno.');
    var l = W.sigaFamiliasDe(), soIr = false, q = '';
    var com = l.filter(function(f){ return f.filhos.length > 1; }).length;
    j.co.innerHTML = '<div class="gr" style="align-items:center;margin-bottom:12px"><input id="sgFamQ" placeholder="Procurar encarregado, telefone ou aluno" style="flex:1 1 260px">' +
      '<label style="display:flex;gap:8px;align-items:center;font-size:13px"><button type="button" class="tg" id="sgFamIr"><i></i></button> Só famílias com irmãos</label></div>' +
      '<p class="d" id="sgFamRes"></p><div id="sgFamL"></div>';
    function desenhar(){
      var v = l.filter(function(f){ if (soIr && f.filhos.length < 2) return false; if (!q) return true; return norm(f.enc + ' ' + f.tel + ' ' + f.filhos.map(function(x){ return x.nome; }).join(' ')).indexOf(q) >= 0 || digitos(f.tel).indexOf(q.replace(/\D/g, '') || '§') >= 0; });
      D.getElementById('sgFamRes').textContent = l.length + (l.length === 1 ? ' família' : ' famílias') + ' · ' + com + ' com mais de um filho no SIGA' + (v.length !== l.length ? ' · a mostrar ' + v.length : '');
      D.getElementById('sgFamL').innerHTML = v.slice(0, 400).map(function(f){ return '<div class="fam"><b>' + esc(f.enc || 'Encarregado sem nome') + '</b> ' + (f.tel ? '<small>· ' + esc(f.tel) + '</small>' : '') + (f.filhos.length > 1 ? ' <span class="chip ir">' + f.filhos.length + ' irmãos</span>' : '') +
        '<ul>' + f.filhos.map(function(x){ return '<li>' + esc(x.nome) + ' <small>' + esc([x.classe, x.unidade].filter(Boolean).join(' · ')) + '</small></li>'; }).join('') + '</ul></div>'; }).join('') || '<p class="d">Nenhuma família encontrada.</p>';
    }
    D.getElementById('sgFamQ').oninput = function(){ q = norm(this.value); desenhar(); };
    D.getElementById('sgFamIr').onclick = function(){ soIr = !soIr; this.classList.toggle('on', soIr); desenhar(); };
    desenhar();
  };

  // ---------------------------------------------------------------- autorizações: Função e «Ao entrar abre em»
  // as mesmas listas dos «Perfis rápidos» que o SIGA já tinha (a Secretaria passa a incluir a Inscrição)
  var FUNCOES = [
    ['', 'Personalizada (escolho os módulos)', [], ''],
    ['secretaria', 'Secretaria', ['alunos', 'inscricao', 'chamadas', 'secretaria', 'circulares', 'aniversarios', 'pagamentos', 'diario', 'biblioteca'], 'Secretaria', 'Secretaria'],
    ['tesouraria', 'Tesouraria', ['pagamentos', 'cobrancas', 'recibos_esc', 'financas', 'contabilidade', 'recibo_vol', 'alunos', 'secretaria', 'painel', 'auditfin', 'whatsapp'], 'Finanças', 'Tesouraria'],
    ['professor', 'Professor(a)', ['notas', 'chamadas', 'alunos', 'horarios', 'provas', 'biblioteca'], 'Professor', 'Professor(a)'],
    ['educador', 'Educador(a)', ['diario', 'chamadas', 'alunos', 'aniversarios'], 'Educador', 'Educador(a)'],
    ['rh', 'Recursos Humanos', ['fichas_vol', 'recibo_vol', 'rh'], 'RH', 'Recursos Humanos'],
    ['coordenacao', 'Coordenação', ['notas', 'chamadas', 'alunos', 'horarios', 'provas', 'diario', 'secretaria', 'circulares', 'painel', 'formacao', 'biblioteca'], '', 'Coordenação']
  ];
  W.sigaFuncoes = FUNCOES;
  function funcao(id){ for (var i = 0; i < FUNCOES.length; i++) if (FUNCOES[i][0] === id) return FUNCOES[i]; return null; }
  var ABRE = [['', 'Painel inicial'], ['Secretaria', 'Secretaria'], ['Professor', 'Professor'], ['Educador', 'Educador'], ['Finanças', 'Finanças'], ['RH', 'RH'], ['Comunicação', 'Comunicação'], ['Direção', 'Direção'], ['Configurações', 'Configurações']];
  var AREA_DE = {Secretaria: 'alunos', Professor: 'ensino', Educador: 'educador', 'Finanças': 'financas', RH: 'pessoas', 'Comunicação': 'comunicar', 'Direção': 'direcao', 'Configurações': 'gestao'};
  function montarAut(){
    var box = D.getElementById('usrModsBox'), pap = D.getElementById('usrPapel'); if (!box || !pap || D.getElementById('usrFuncao')) return;
    var f = D.createElement('div'); f.id = 'usrFuncaoBox'; f.style.cssText = 'margin:4px 0 10px';
    f.innerHTML = '<label for="usrFuncao" style="display:block;font-weight:600;margin-bottom:4px">🧑‍💼 Função</label><select id="usrFuncao" style="width:100%;max-width:320px">' +
      FUNCOES.map(function(x){ return '<option value="' + x[0] + '">' + esc(x[1]) + '</option>'; }).join('') + '</select>' +
      '<div style="font-size:12px;opacity:.8;margin-top:3px">Ao escolher a função, o SIGA marca os módulos dessa função. Pode marcar mais módulos em baixo (extras dados pelo administrador).</div>';
    box.insertBefore(f, box.firstChild);
    var a = D.createElement('div'); a.id = 'usrAbreBox'; a.style.cssText = 'margin:10px 0 4px';
    a.innerHTML = '<label for="usrAbre" style="display:block;font-weight:600;margin-bottom:4px">🚪 Ao entrar abre em</label><select id="usrAbre" style="width:100%;max-width:260px">' +
      ABRE.map(function(x){ return '<option value="' + x[0] + '">' + esc(x[1]) + '</option>'; }).join('') + '</select>';
    var ref = D.getElementById('usrIdiomaBox') || box; ref.parentNode.insertBefore(a, ref.nextSibling);
    D.getElementById('usrFuncao').addEventListener('change', function(){
      var fx = funcao(this.value); if (!fx || !fx[0]) return;
      [].forEach.call(D.querySelectorAll('#usrMods input[type=checkbox]'), function(c){ c.checked = fx[2].indexOf(c.value) >= 0; });
      var ab = D.getElementById('usrAbre'); if (ab && !ab.value) ab.value = fx[3];
    });
    // os botões «Perfil rápido» (que já existiam) também escolhem a função
    D.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('#sigaPerfisRap [data-perfil]'); if (!b) return; var nm = b.getAttribute('data-perfil'), fx = FUNCOES.filter(function(x){ return x[4] === nm; })[0], s = D.getElementById('usrFuncao');
      if (fx && s) { s.value = fx[0]; var ab = D.getElementById('usrAbre'); if (ab && !ab.value) ab.value = fx[3]; } }, true);
    if (typeof W.usrAbrirForm === 'function' && !W.usrAbrirForm.__sigaF) { var o1 = W.usrAbrirForm; W.usrAbrirForm = function(u){ var x = o1.apply(this, arguments); try { D.getElementById('usrFuncao').value = (u && funcao(u.funcao || '')) ? u.funcao : ''; D.getElementById('usrAbre').value = (u && AREA_DE[u.abreEm]) ? u.abreEm : ''; } catch (e) {} return x; }; W.usrAbrirForm.__sigaF = 1; ['__siga', '__sigaL'].forEach(function(k){ if (o1[k]) W.usrAbrirForm[k] = o1[k]; }); }
    var bg = D.getElementById('usrGuardar'); if (bg) bg.addEventListener('click', function(){ var u = D.getElementById('usrUser'), p = D.getElementById('usrPapel'); W.__sigaFuncPend = {f: p && p.value === 'admin' ? '' : D.getElementById('usrFuncao').value, a: D.getElementById('usrAbre').value, u: String((u && u.value) || '').trim().toLowerCase()}; }, true);
    if (typeof W.gravarUsuarios === 'function' && !W.gravarUsuarios.__sigaF) { var o2 = W.gravarUsuarios; W.gravarUsuarios = function(){ var p = W.__sigaFuncPend; W.__sigaFuncPend = null;
      if (p && p.u) usuarios().forEach(function(x){ if (String(x.utilizador || '').trim().toLowerCase() !== p.u) return; if (p.f) x.funcao = p.f; else delete x.funcao; if (p.a) x.abreEm = p.a; else delete x.abreEm; });
      return o2.apply(this, arguments); }; ['__siga', '__sigaL'].forEach(function(k){ if (o2[k]) W.gravarUsuarios[k] = o2[k]; }); W.gravarUsuarios.__sigaF = 1; }
    if (typeof W.usrDesenhar === 'function' && !W.usrDesenhar.__sigaF) { var o3 = W.usrDesenhar; W.usrDesenhar = function(){ var x = o3.apply(this, arguments); try { colunaTipo(); } catch (e) {} return x; }; ['__sigaL'].forEach(function(k){ if (o3[k]) W.usrDesenhar[k] = o3[k]; }); W.usrDesenhar.__sigaF = 1; }
    colunaTipo();
  }
  function colunaTipo(){
    var tb = D.getElementById('usrLista'); if (!tb) return; var l = usuarios();
    [].forEach.call(tb.children, function(tr, i){ var u = l[i], td = tr.children[2]; if (!u || !td || u.papel === 'admin') return; var fx = funcao(u.funcao || ''); if (fx && fx[0] && td.textContent !== fx[1]) td.textContent = fx[1]; });
  }
  // o cargo do cabeçalho: se a pessoa não escreveu cargo, mostra a função
  function cargoFallback(){ if (typeof W.sigaCargoDe !== 'function' || W.sigaCargoDe.__sigaF) return; var o = W.sigaCargoDe; W.sigaCargoDe = function(s){ var c = o.apply(this, arguments); if (c || !s) return c; var u = usuarios().filter(function(x){ return x.id === s.id; })[0], fx = u && funcao(u.funcao || ''); return fx && fx[0] ? fx[1] : c; }; W.sigaCargoDe.__sigaF = 1; }

  function papelCab(){ var s = sess(), pp = D.querySelector('#rpFoto .pp'); if (!s || !pp || s.papel === 'admin' || !/^(Utilizador|User|Usuario)$/.test(pp.textContent.trim())) return; var c = W.sigaCargoDe ? W.sigaCargoDe(s) : ''; if (c) pp.textContent = c; }
  // «Ao entrar abre em»: depois de entrar, abre o menu escolhido (só se a pessoa o puder ver)
  var ultimo = null;
  function abreTick(){
    var s = sess(), k = s ? String(s.id) : ''; if (k === ultimo) return; ultimo = k; if (!s) return;
    var u = usuarios().filter(function(x){ return x.id === s.id; })[0], alvo = u && u.abreEm; if (!alvo || !AREA_DE[alvo]) return;
    var n = 0, t = setInterval(function(){ n++;
      var b = tel() ? D.querySelector('#sigaTrilho [data-ir="' + AREA_DE[alvo] + '"]') : D.querySelector('.rp-menu [data-menu="' + alvo + '"]');
      var lo = D.getElementById('loginOverlay'), tapa = lo && getComputedStyle(lo).display !== 'none';
      if (b && b.offsetParent && !tapa) { clearInterval(t); setTimeout(function(){ try { b.click(); } catch (e) {} }, 400); }
      else if (n > 40) clearInterval(t); }, 250);
  }

  function tick(){ try { montarAut(); } catch (e) {} try { cargoFallback(); } catch (e) {} try { cartoes(); } catch (e) {} try { papelCab(); } catch (e) {} try { abreTick(); } catch (e) {} }
  function ligar(){ tick(); setInterval(tick, 600); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', ligar); else ligar();
})(window);
