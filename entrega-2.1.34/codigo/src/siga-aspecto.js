/* SIGA 2.1.31 (teste) — aspecto: tema Ardósia, protecção da vista e brilho, logo com o ano lectivo,
   perfil com foto à direita, feriados com as cores da bandeira e idioma por utilizador.
   Só muda o aspecto e a escolha do idioma; não mexe em dados de alunos, pagamentos nem finanças. */
(function (W) {
  if (W.__sigaAspecto) return; W.__sigaAspecto = true;
  var D = W.document, H = D.documentElement;
  function lsG(k, d){ try { var v = W.localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsS(k, v){ try { if (v == null) W.localStorage.removeItem(k); else W.localStorage.setItem(k, v); } catch (e) {} }
  function sess(){ try { return (0, eval)('typeof SESSAO !== "undefined" ? SESSAO : null'); } catch (e) { return null; } }
  function usuarios(){ try { var ld = (0, eval)('typeof liveData !== "undefined" ? liveData : null'); return (ld && ld.__usuarios && ld.__usuarios.lista) || []; } catch (e) { return []; } }
  function eu(){ var s = sess(); if (!s) return null; var l = usuarios(); for (var i = 0; i < l.length; i++) if (l[i].id === s.id) return l[i]; return null; }
  function chaveU(){ var s = sess(); return s ? String(s.utilizador || s.id || '').trim().toLowerCase() : '_'; }
  function css(id, txt, doc){ doc = doc || D; var s = doc.getElementById(id); if (!s) { s = doc.createElement('style'); s.id = id; (doc.head || doc.documentElement).appendChild(s); } if (s.textContent !== txt) s.textContent = txt; }
  function noFim(){ var s = D.getElementById('sigaAspCss'); if (s && D.head && D.head.lastElementChild !== s) D.head.appendChild(s); }
  function quandoPronto(f){ if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', f); else f(); }

  // ---------------------------------------------------------------- idioma por utilizador
  // O idioma do aparelho (ecrã de entrada) fica em «siga_lingua_aparelho». Ao entrar, cada pessoa vê o seu idioma.
  var DEV = 'siga_lingua_aparelho', LING = /^(pt|en|es)$/;
  (function(){ var d = lsG(DEV, null); if (d && LING.test(d)) lsS('siga_lingua', d); else lsS(DEV, lsG('siga_lingua', 'pt')); })();
  var meu = false, ultimo = null;
  W.addEventListener('siga-lingua', function(e){
    var l = e && e.detail; if (!LING.test(l || '')) return;
    if (meu) { meu = false; return; }
    var u = eu(); if (u) { if (u.idioma !== l) { u.idioma = l; try { W.gravarUsuarios(); } catch (x) {} } } else lsS(DEV, l);
  });
  function linguaTick(){
    if (typeof W.sigaMudarLingua !== 'function' || typeof W.sigaLinguaActual !== 'function') return;
    var s = sess(), k = s ? String(s.id) : ''; if (k === ultimo) return;
    var alvo = s ? ((eu() || {}).idioma || '') : lsG(DEV, '');
    ultimo = k;
    if (LING.test(alvo) && alvo !== W.sigaLinguaActual()) { meu = true; W.sigaMudarLingua(alvo); setTimeout(function(){ meu = false; }, 300); }
  }
  var NOMES_L = {'': 'Do aparelho', pt: 'Português', en: 'English', es: 'Español'};
  function montarIdioma(){
    var pap = D.getElementById('usrPapel'); if (!pap || D.getElementById('usrIdioma')) return;
    var ref = D.getElementById('usrAprovPagBox') || D.getElementById('usrModsBox') || pap, d = D.createElement('div'); d.id = 'usrIdiomaBox'; d.style.cssText = 'margin:10px 0 4px';
    d.innerHTML = '<label for="usrIdioma" style="display:block;font-weight:600;margin-bottom:4px">🌐 Idioma do SIGA para esta pessoa</label><select id="usrIdioma" style="width:100%;max-width:260px">' +
      Object.keys(NOMES_L).map(function(k){ return '<option value="' + k + '">' + NOMES_L[k] + '</option>'; }).join('') + '</select>' +
      '<div style="font-size:12px;opacity:.8;margin-top:3px">Ao entrar, o SIGA abre neste idioma. «Do aparelho» usa o idioma escolhido no ecrã de entrada.</div>';
    ref.parentNode.insertBefore(d, ref.nextSibling);
    if (typeof W.usrAbrirForm === 'function' && !W.usrAbrirForm.__sigaL) { var o1 = W.usrAbrirForm; W.usrAbrirForm = function(u){ var x = o1.apply(this, arguments); try { D.getElementById('usrIdioma').value = (u && LING.test(u.idioma || '')) ? u.idioma : ''; } catch (e) {} return x; }; W.usrAbrirForm.__sigaL = 1; if (o1.__siga) W.usrAbrirForm.__siga = 1; }
    var bg = D.getElementById('usrGuardar'); if (bg) bg.addEventListener('click', function(){ var c = D.getElementById('usrIdioma'), u = D.getElementById('usrUser'); W.__sigaIdiomaPend = {v: c ? c.value : '', u: String((u && u.value) || '').trim().toLowerCase()}; }, true);
    if (typeof W.gravarUsuarios === 'function' && !W.gravarUsuarios.__sigaL) { var o2 = W.gravarUsuarios; W.gravarUsuarios = function(){ var p = W.__sigaIdiomaPend; W.__sigaIdiomaPend = null;
      if (p && p.u) usuarios().forEach(function(x){ if (String(x.utilizador || '').trim().toLowerCase() === p.u) { if (LING.test(p.v)) x.idioma = p.v; else delete x.idioma;
        var s = sess(); if (s && s.id === x.id && LING.test(p.v) && W.sigaLinguaActual && p.v !== W.sigaLinguaActual()) setTimeout(function(){ meu = true; W.sigaMudarLingua(p.v); setTimeout(function(){ meu = false; }, 300); }, 50); } });
      return o2.apply(this, arguments); }; W.gravarUsuarios.__sigaL = 1; if (o2.__siga) W.gravarUsuarios.__siga = 1; }
    if (typeof W.usrDesenhar === 'function' && !W.usrDesenhar.__sigaL) { var o3 = W.usrDesenhar; W.usrDesenhar = function(){ var x = o3.apply(this, arguments); try { colunaIdioma(); } catch (e) {} return x; }; W.usrDesenhar.__sigaL = 1; }
  }
  function colunaIdioma(){
    var tb = D.getElementById('usrLista'); if (!tb) return; var tab = tb.closest('table'), l = usuarios();
    var hr = tab && tab.querySelector('thead tr'); if (hr && !hr.querySelector('.sg-th-idioma') && hr.children.length >= 4) { var th = D.createElement('th'); th.className = 'sg-th-idioma'; th.textContent = 'Idioma'; hr.insertBefore(th, hr.children[3]); }
    [].forEach.call(tb.children, function(tr, i){ if (tr.querySelector('.sg-td-idioma') || tr.children.length < 4) return; var u = l[i] || {}, td = D.createElement('td'); td.className = 'sg-td-idioma'; td.textContent = NOMES_L[LING.test(u.idioma || '') ? u.idioma : '']; tr.insertBefore(td, tr.children[3]); });
  }

  // ---------------------------------------------------------------- ano lectivo e cargo (para o cabeçalho)
  W.sigaAnoLectivo = function(){ try { var p = W.sigaContaLerPag && W.sigaContaLerPag(); var a = p && p.anoLectivo; if (a) return String(a).replace(/[^\d\/–-]+/g, '').trim(); } catch (e) {} return String(new Date().getFullYear()); };
  W.sigaCargoDe = function(s){ try { if (!s) return ''; var p = W.sigaPerfilU ? W.sigaPerfilU(s.utilizador) : null; if (p && p.cargo) return String(p.cargo); return s.papel === 'admin' ? 'Administrador' : ''; } catch (e) { return ''; } };

  // ---------------------------------------------------------------- tema Ardósia (3.º tom, ao lado de Azul e Claro)
  var ARD = ':root.rp-claro.rp-ardosia body{background:#8E9DAE!important;background-image:none!important}' +
    ':root.rp-claro.rp-ardosia .main,:root.rp-claro.rp-ardosia #rpAbas{background:#8E9DAE!important}' +
    ':root.rp-claro.rp-ardosia #rpCab{background:linear-gradient(180deg,#1f2d5c 0%,#22346b 100%)!important;border-color:#e3a21a!important;box-shadow:0 6px 18px rgba(20,28,60,.35)!important}' +
    ':root.rp-claro.rp-ardosia #rpCab .rp-menu button span,:root.rp-claro.rp-ardosia #rpCab .rp-user b,:root.rp-claro.rp-ardosia #rpCab .rp-user,:root.rp-claro.rp-ardosia #rpCab .rp-user *{color:#fff!important}' +
    ':root.rp-claro.rp-ardosia .rp-tit{background:#16204a!important}' +
    ':root.rp-claro.rp-ardosia .rp-cx,:root.rp-claro.rp-ardosia .rp-gcx,:root.rp-claro.rp-ardosia .rp-kpi{background:#E8EDF2!important;background-image:none!important;border:1px solid #7d8ea2!important;box-shadow:0 4px 12px rgba(30,45,80,.16)!important}' +
    ':root.rp-claro.rp-ardosia .rp-abas .rp-aba{background:#E8EDF2!important;color:#1f2d5c!important;border-color:#8ea1b5!important}' +
    ':root.rp-claro.rp-ardosia .rp-abas .rp-aba.on{background:#1f2d5c!important;color:#fff!important}' +
    ':root.rp-claro.rp-ardosia #rpCab .rp-menu button,:root.rp-claro.rp-ardosia #rpCab .rp-menu button *{color:#fff!important}' +
    ':root.rp-claro.rp-ardosia #rpCab .rp-q,:root.rp-claro.rp-ardosia #rpCab .rp-q *{color:#fff!important}' +
    ':root.rp-claro.rp-ardosia #rpFaixa .c1,:root.rp-claro.rp-ardosia #rpPeca .c1{stop-color:#2a3c78!important}' +
    ':root.rp-claro.rp-ardosia #rpFaixa .c2,:root.rp-claro.rp-ardosia #rpPeca .c2{stop-color:#22346b!important}' +
    ':root.rp-claro.rp-ardosia #rpCab .rp-user .ola,:root.rp-claro.rp-ardosia #rpCab .rp-user em{color:#f3c14a!important}' +
    ':root.rp-claro.rp-ardosia #rpCab .rp-pesq,:root.rp-claro.rp-ardosia #rpCab .rp-pesq input,:root.rp-claro.rp-ardosia #rpCab input{background:#E8EDF2!important;color:#1f2d5c!important}' +
    ':root.rp-claro.rp-ardosia #rpCab .rp-user small,:root.rp-claro.rp-ardosia #rpCab .rp-user .tx2 > *:last-child{color:#cfd8ff!important}' +
    ':root.rp-claro.rp-ardosia #rpCab .su{color:#f3c14a!important}' +
    // botões do tom: com Ardósia ligado, «Claro» deixa de parecer escolhido
    ':root.rp-ardosia .rp-tema button[data-t="claro"].on{background:none!important;color:#cfc8ef!important;font-weight:400!important}' +
    ':root.rp-ardosia .rp-tema button[data-t="ard"]{background:var(--rp-ouro,#e3a21a)!important;color:#1b1530!important;font-weight:700!important}' +
    // tablet (Início antigo do Android)
    'html.rp-ardosia,html.rp-ardosia body,html.rp-ardosia #sigaInicio,html.rp-ardosia #sigaInicio.on{background:#8E9DAE!important;background-image:none!important}' +
    'html.rp-ardosia .si-rol,html.rp-ardosia .si-in{background:transparent!important;background-image:none!important}' +
    'html.rp-ardosia .si-card,html.rp-ardosia .si-tarefas,html.rp-ardosia .sg-bl{background:#E8EDF2!important;border:1px solid #7d8ea2!important;box-shadow:0 4px 12px rgba(30,45,80,.14)!important}' +
    'html.rp-ardosia .si-hero{background:linear-gradient(180deg,#1f2d5c,#22346b)!important;border-radius:18px!important;padding:14px!important;margin:6px!important}' +
    'html.rp-ardosia .si-hero h1,html.rp-ardosia .si-hero h1 *,html.rp-ardosia .si-hero > div > *:not(input):not(button){color:#fff!important}' +
    'html.rp-ardosia .si-hero button,html.rp-ardosia .si-hero button *{color:#1f2d5c!important}' +
    'html.rp-ardosia #sigaTrilho{background:linear-gradient(180deg,#1f2d5c,#22346b)!important}' +
    // telemóvel (Início do telemóvel)
    'html.rp-ardosia #sigaInicio .tl{background:#8E9DAE!important;color:#1f2d5c!important}' +
    'html.rp-ardosia .tl .tl-topo{background:linear-gradient(180deg,#1f2d5c,#22346b)!important}' +
    'html.rp-ardosia .tl .tl-k button,html.rp-ardosia .tl .tl-card,html.rp-ardosia .tl .tl-dk div,html.rp-ardosia .tl .tl-at button{background:#E8EDF2!important;border:1px solid #7d8ea2!important;box-shadow:0 4px 12px rgba(30,45,80,.16)!important;color:#1f2d5c!important}' +
    'html.rp-ardosia .tl .tl-k span,html.rp-ardosia .tl .tl-k b small,html.rp-ardosia .tl .tl-dk small,html.rp-ardosia .tl .tl-li .tx small{color:#4a5a78!important}' +
    'html.rp-ardosia .tl .tl-tr{color:#1f2d5c!important;border-top-color:rgba(31,45,92,.12)!important}html.rp-ardosia .tl .tl-li{border-top-color:rgba(31,45,92,.12)}' +
    'html.rp-ardosia .tl .tl-sec h3{color:#16204a}html.rp-ardosia .tl .tl-sec button{color:#16204a;text-decoration:underline}' +
    'html.rp-ardosia .tl .tl-dt{background:rgba(31,45,92,.1)}html.rp-ardosia .tl .tl-dt b{color:#1f2d5c}html.rp-ardosia .tl .tl-dt small{color:#4a5a78}' +
    'html.rp-ardosia .tl .tl-ok{background:rgba(37,140,90,.14)!important;color:#155c39!important}' +
    'html.rp-ardosia .tl .tl-pq label{background:#E8EDF2!important;border-color:#7d8ea2!important;box-shadow:0 4px 12px rgba(30,45,80,.16)!important;color:#1f2d5c!important}html.rp-ardosia .tl .tl-pq input{color:#1f2d5c!important}html.rp-ardosia .tl .tl-pq input::placeholder{color:#4a5a78!important}' +
    'html.rp-ardosia .tl .tl-gm,html.rp-ardosia .tl .tl-gl{color:#4a5a78!important}' +
    'html.rp-ardosia #rpTelTema button[data-t="claro"].on{background:#f4f2fb!important;border-color:#dedaee!important;color:#2a1a55!important}' +
    'html.rp-ardosia #rpTelTema button[data-t="ard"]{background:#1f2d5c!important;border-color:#1f2d5c!important;color:#fff!important}';
  // módulos (dentro da moldura): mesmo tom, cartões claros e cabeçalho azul-escuro
  var ARD_MOD = ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia:not(.rp-leg){--rp-bg:#8E9DAE;--rp-bg2:#E8EDF2;--rp-bg3:#dde3ea;--rp-ln:#9aa9ba;--rp-tx:#1f2d5c;--rp-tx2:#4a5a78;--rp-sel:#cfd8e3}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia body{background:#8E9DAE!important;background-image:none!important}:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia{background:#8E9DAE!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia:not(.rp-leg) .cab{background:linear-gradient(180deg,#1f2d5c,#22346b)!important;border-bottom:2px solid #e3a21a!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia:not(.rp-leg) .cab h1,:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia:not(.rp-leg) .cab p,:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia:not(.rp-leg) .cab p b,:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia:not(.rp-leg) .cab p a{color:#fff!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia:not(.rp-leg) .cab .aba{color:#e6ebff!important}:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia:not(.rp-leg) .cab .aba:hover{background:rgba(255,255,255,.12)!important}:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia:not(.rp-leg) .cab .aba.on{background:#8E9DAE!important;color:#fff!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia .header{background:linear-gradient(180deg,#1f2d5c,#22346b)!important;border-color:#e3a21a!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia .header :not(.btn):not(.btn *):not(.tab-btn.active):not(.tab-btn.active *):not(input):not(select):not(option){color:#fff!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia .header .tab-btn.active,:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia .header .tab-btn.active *{background:#E8EDF2!important;color:#1f2d5c!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia .header .tab-btn:not(.active){background:transparent!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia.rp-leg .stat-card,:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia.rp-leg .card,:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia.rp-leg .table-container,:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia.rp-leg .table-wrap{background:#E8EDF2!important;background-image:none!important;border-color:#7d8ea2!important;box-shadow:0 4px 12px rgba(30,45,80,.16)!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia.rp-leg th{background:#e7ecf2!important;color:#1f2d5c!important}' +
    ':root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia.rp-leg tbody tr:nth-child(odd){background:#F1F4F8}:root.sg-rp.rp-claro.rp-ardosia.rp-ardosia.rp-ardosia.rp-leg tbody tr:nth-child(even){background:#E8EDF2}';
  function ardOn(){ return lsG('siga_ard', '') === '1' && lsG('siga_rp_tema', '') === 'claro'; }
  // nos módulos antigos o SIGA pinta o «vidro» directamente em cada caixa; com Ardósia ligado, essas caixas ficam com o tom Ardósia
  function SP(el, k, v){ el.style.setProperty(k, v, 'important'); }
  function ardInline(d, on){
    if (on && d.documentElement.classList.contains('rp-claro')) {
      var l = [d.body].concat([].slice.call(d.querySelectorAll('[data-rpv],.header,header')));
      l.forEach(function(el){ if (!el || el.getAttribute('data-sgard')) return; el.setAttribute('data-sgard-o', el.getAttribute('style') || ''); el.setAttribute('data-sgard', '1');
        if (el === d.body) { SP(el, 'background-color', '#8E9DAE'); SP(el, 'background-image', 'none'); return; }
        SP(el, 'backdrop-filter', 'none');
        if (el.matches('.header,header')) { SP(el, 'background-image', 'linear-gradient(180deg,#1f2d5c,#22346b)'); SP(el, 'background-color', '#1f2d5c'); SP(el, 'border-color', '#e3a21a'); SP(el, 'box-shadow', '0 6px 18px rgba(20,28,60,.35)'); return; }
        if (el.closest('.header,header')) { SP(el, 'background-image', 'none'); SP(el, 'background-color', 'transparent'); SP(el, 'border-color', 'rgba(255,255,255,.18)'); SP(el, 'box-shadow', 'none'); return; }
        SP(el, 'background-image', 'none'); SP(el, 'background-color', '#E8EDF2'); SP(el, 'border-color', '#7d8ea2'); SP(el, 'box-shadow', '0 4px 12px rgba(30,45,80,.16)'); });
      [].forEach.call(d.querySelectorAll('.header *,header *'), function(el){ if (el.getAttribute('data-sgard') || /^(INPUT|SELECT|OPTION|TEXTAREA|IMG|svg|path|CANVAS)$/i.test(el.tagName) || el.closest('.btn,button.active,.tab-btn.active,select')) return;
        el.setAttribute('data-sgard-o', el.getAttribute('style') || ''); el.setAttribute('data-sgard', '1'); SP(el, 'color', el.closest('button,.tab-btn') ? '#e6ebff' : '#fff'); });
    } else [].forEach.call(d.querySelectorAll('[data-sgard]'), function(el){ var o = el.getAttribute('data-sgard-o'); if (o) el.setAttribute('style', o); else el.removeAttribute('style'); el.removeAttribute('data-sgard'); el.removeAttribute('data-sgard-o'); });
  }
  function aplicarArd(){
    var on = ardOn(); H.classList.toggle('rp-ardosia', on);
    [].forEach.call(D.querySelectorAll('iframe'), function(f){ try { var d = f.contentDocument; if (!d || !d.documentElement) return; d.documentElement.classList.toggle('rp-ardosia', on); if (d.body) ardInline(d, on); if (on) { css('sigaArdMod', ARD_MOD, d); var st = d.getElementById('sigaArdMod'); if (d.head && d.head.lastElementChild !== st) d.head.appendChild(st); } } catch (e) {} });
  }
  function escolherArd(e){
    e.preventDefault(); e.stopPropagation();
    var caixa = e.currentTarget.parentNode, c = caixa && caixa.querySelector('button[data-t="claro"]');
    if (c) c.click(); else lsS('siga_rp_tema', 'claro');
    lsS('siga_ard', '1'); aplicarArd();
  }
  function botaoArd(caixa){
    if (!caixa || caixa.querySelector('button[data-t="ard"]')) return;
    var b = D.createElement('button'); b.type = 'button'; b.setAttribute('data-t', 'ard'); b.textContent = '◐ Ardósia';
    b.addEventListener('click', escolherArd); caixa.appendChild(b);
    caixa.addEventListener('click', function(e){ var x = e.target.closest && e.target.closest('[data-t]'); if (x && x.getAttribute('data-t') !== 'ard') { lsS('siga_ard', null); setTimeout(aplicarArd, 0); } }, true);
  }

  // ---------------------------------------------------------------- protecção da vista e brilho (só o SIGA; guardado por pessoa neste aparelho)
  var OLHO = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var VCSS = '#sgVista{display:inline-flex;align-items:center;gap:8px;margin-right:10px;padding:2px 10px 2px 4px;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);height:22px;box-sizing:border-box}' +
    '#sgVista .olho{display:inline-flex;align-items:center;gap:5px;border:0;border-radius:11px;padding:1px 9px;font:700 11px Inter,"Segoe UI",sans-serif;cursor:pointer;background:transparent;color:#cfd8ff}' +
    '#sgVista .olho.on{background:#f3c14a;color:#2b1f63}#sgVista .sol{font-size:11px;color:#cfd8ff;opacity:.85}' +
    '#sgVista input[type=range],#sgVistaM input[type=range]{-webkit-appearance:none;appearance:none;height:5px;border-radius:4px;outline:0;margin:0;cursor:pointer;background:linear-gradient(90deg,#f3c14a var(--p,100%),rgba(255,255,255,.25) var(--p,100%))}' +
    '#sgVista input[type=range]{width:110px}' +
    '#sgVista input[type=range]::-webkit-slider-thumb,#sgVistaM input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.45);border:0}' +
    '#sgVista .pct{font:600 10.5px Inter,"Segoe UI",sans-serif;color:#cfd8ff;min-width:28px}' +
    '#sgVistaF{position:fixed;inset:0;pointer-events:none;z-index:2147483646;background:#ff9a2e;mix-blend-mode:multiply;opacity:0;transition:opacity .25s}' +
    '#sgBrF{position:fixed;inset:0;pointer-events:none;z-index:2147483645;background:#000;opacity:0}' +
    '#sgVistaM{display:flex;flex-direction:column;gap:10px;margin:6px 0 10px;padding:12px 14px;border-radius:14px;background:#E8EDF2;border:1px solid #7d8ea2}' +
    '#sgVistaM .ln{display:flex;align-items:center;gap:10px;font:600 14px Inter,"Segoe UI",sans-serif;color:#1f2d5c}' +
    '#sgVistaM .tg{margin-left:auto;width:44px;height:24px;border-radius:12px;background:#b7c1cc;position:relative;border:0;padding:0;flex:none}#sgVistaM .tg.on{background:#e3a21a}' +
    '#sgVistaM .tg i{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .15s}#sgVistaM .tg.on i{left:23px}' +
    '#sgVistaM input[type=range]{flex:1;height:6px;background:linear-gradient(90deg,#e3a21a var(--p,100%),#b7c1cc var(--p,100%))}#sgVistaM input[type=range]::-webkit-slider-thumb{width:22px;height:22px}' +
    '#sgVistaM .nt{font:500 12px Inter,"Segoe UI",sans-serif;color:#4a4268}';
  function vLer(){ var o = {}; try { o = JSON.parse(lsG('siga_vista_' + chaveU(), '{}')) || {}; } catch (e) {} return {on: !!o.on, br: Math.max(40, Math.min(100, Number(o.br) || 100))}; }
  function vGravar(o){ lsS('siga_vista_' + chaveU(), JSON.stringify(o)); }
  function vAplicar(){
    var o = vLer();
    var f = D.getElementById('sgVistaF'); if (!f && D.body) { f = D.createElement('div'); f.id = 'sgVistaF'; D.body.appendChild(f); }
    var b = D.getElementById('sgBrF'); if (!b && D.body) { b = D.createElement('div'); b.id = 'sgBrF'; D.body.appendChild(b); }
    if (f) f.style.opacity = o.on ? '0.22' : '0';
    if (b) b.style.opacity = String(Math.max(0, (100 - o.br) / 100 * 0.6));
    [].forEach.call(D.querySelectorAll('#sgVista,#sgVistaM'), function(v){
      var ol = v.querySelector('.olho,.tg'); if (ol) { ol.classList.toggle('on', o.on); var t = ol.querySelector('.tx'); if (t) t.textContent = o.on ? 'Vista: ligada' : 'Vista'; }
      var r = v.querySelector('input[type=range]'); if (r && D.activeElement !== r) r.value = o.br; if (r) r.style.setProperty('--p', ((r.value - 40) / 60 * 100) + '%');
      var p = v.querySelector('.pct'); if (p) p.textContent = (r ? r.value : o.br) + '%';
    });
  }
  function vLigar(v){
    var ol = v.querySelector('.olho,.tg'), r = v.querySelector('input[type=range]');
    ol.addEventListener('click', function(e){ e.preventDefault(); var o = vLer(); o.on = !o.on; vGravar(o); vAplicar(); });
    r.addEventListener('input', function(){ var o = vLer(); o.br = Number(r.value); vGravar(o); vAplicar(); });
  }
  function vMontar(){
    var tema = D.querySelector('#rpTopo .rp-tema');
    if (tema && !D.getElementById('sgVista')) { var v = D.createElement('div'); v.id = 'sgVista';
      v.innerHTML = '<button type="button" class="olho" title="Protecção da vista: um filtro mais quente para cansar menos os olhos">' + OLHO + ' <span class="tx">Vista</span></button><span class="sol" title="Brilho do SIGA">☀</span><input type="range" min="40" max="100" step="5" title="Brilho do SIGA (só o SIGA, não o ecrã)" aria-label="Brilho do SIGA"><span class="pct"></span>';
      tema.parentNode.insertBefore(v, tema); vLigar(v); vAplicar(); }
    var m = D.getElementById('sigaMais'), tt = D.getElementById('rpTelTema');
    if (m && m.classList.contains('on') && !D.getElementById('sgVistaM')) { var c = D.createElement('div'); c.id = 'sgVistaM';
      c.innerHTML = '<div class="ln"><span style="color:#a8730a">' + OLHO.replace(/13/g, '20') + '</span>Protecção da vista<button type="button" class="tg" aria-label="Protecção da vista"><i></i></button></div>' +
        '<div class="ln"><span style="font-size:18px">☀</span><input type="range" min="40" max="100" step="5" aria-label="Brilho do SIGA"><span class="pct" style="min-width:40px;text-align:right"></span></div>' +
        '<div class="nt">Só muda o SIGA, não o brilho do telemóvel.</div>';
      if (tt) tt.parentNode.insertBefore(c, tt.nextSibling); else m.insertBefore(c, m.firstChild && m.firstChild.nextSibling || null);
      ['click', 'pointerdown', 'touchstart', 'mousedown'].forEach(function(ev){ c.addEventListener(ev, function(e){ e.stopPropagation(); }); });
      vLigar(c); vAplicar(); }
  }

  // ---------------------------------------------------------------- logo a encher o quadro, com o ano por cima; perfil; feriados
  var CAB = ':root.sg-rp.sg-rp.sg-rp.sg-rp.sg-rp #rpTopo #rpCabEsq .rp-curva #rpInst{padding:0!important;gap:0!important;overflow:hidden!important;border-radius:inherit!important}' +
    ':root.sg-rp.sg-rp.sg-rp.sg-rp.sg-rp #rpTopo #rpCabEsq .rp-curva #rpInst .lo{position:absolute!important;inset:0 5px 5px 0!important;width:auto!important;height:auto!important;border-radius:0 0 14px 0!important;padding:5px 5px 6px!important;box-sizing:border-box!important;background:#fff!important;box-shadow:none!important;border:0!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:30px!important}' +
    ':root.sg-rp.sg-rp.sg-rp.sg-rp.sg-rp #rpTopo #rpCabEsq .rp-curva #rpInst .lo img{width:100%!important;height:100%!important;object-fit:contain!important}' +
    ':root.sg-rp.sg-rp.sg-rp.sg-rp.sg-rp #rpTopo #rpCabEsq .rp-curva #rpInst .tx{position:absolute!important;left:0!important;right:5px!important;bottom:9px!important;display:flex!important;justify-content:center!important;z-index:2!important}' +
    ':root.sg-rp.sg-rp.sg-rp.sg-rp.sg-rp #rpTopo #rpCabEsq .rp-curva #rpInst .su{font-size:11.5px!important;font-weight:800!important;line-height:1!important;letter-spacing:.6px;color:#fff!important;background:rgba(20,28,60,.72)!important;padding:3px 9px!important;border-radius:10px!important;box-shadow:0 1px 4px rgba(0,0,0,.35)!important}' +
    ':root.sg-rp.sg-rp.sg-rp.sg-rp.sg-rp #rpTopo #rpCabEsq .rp-ubox #rpFoto.rp-user{flex-direction:row-reverse!important;justify-content:flex-end!important;gap:16px!important}' +
    ':root.sg-rp.sg-rp.sg-rp.sg-rp.sg-rp #rpTopo #rpCabEsq .rp-ubox #rpFoto .tx2{gap:6px!important}' +
    ':root.sg-rp.sg-rp.sg-rp.sg-rp.sg-rp #rpTopo #rpCabEsq .rp-ubox #rpFoto .tx2 > *{line-height:1.25!important}' +
    ':root.sg-rp.sg-rp.sg-rp.sg-rp.sg-rp.rp-ardosia #rpTopo #rpCabEsq .rp-ubox #rpFoto small.pp{color:#d7e0ee!important}' +
    // tablet: quadro grande com o logo e o ano
    '.si-logo-q{width:100%;margin:0 0 12px}.si-logo-q .fr{position:relative;height:120px;border-radius:14px;background:#fff;padding:6px 6px 8px;box-sizing:border-box;box-shadow:0 0 0 2px rgba(227,162,26,.7),0 4px 10px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;overflow:hidden}' +
    '.si-logo-q .fr img{width:100%;height:100%;object-fit:contain;padding-bottom:16px;box-sizing:border-box}' +
    '.si-logo-q .al{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);font-size:13px;font-weight:800;letter-spacing:.6px;color:#fff;background:rgba(20,28,60,.72);padding:3px 10px;border-radius:10px;box-shadow:0 1px 4px rgba(0,0,0,.35)}' +
    '.si-logo-q + .si-logo{display:none!important}' +
    // telemóvel: logo 96 px com o ano; «Bom dia,», nome e cargo em três linhas
    '.tl-topo .tl-l1{align-items:center!important}' +
    '.tl-topo .tl-logo{position:relative!important;width:96px!important;height:96px!important;min-width:96px!important;flex:none!important;padding:4px 4px 6px!important;box-sizing:border-box!important;background:#fff!important;border-radius:16px!important;overflow:hidden!important;box-shadow:0 0 0 2px rgba(227,162,26,.75),0 4px 10px rgba(0,0,0,.35)!important}' +
    '.tl-topo .tl-logo img{width:100%!important;height:100%!important;object-fit:contain!important;border-radius:0!important}' +
    '.tl-topo .tl-logo .tl-ano{position:absolute;left:50%;bottom:5px;transform:translateX(-50%);font-size:11.5px;font-weight:800;letter-spacing:.6px;color:#fff;background:rgba(20,28,60,.72);padding:2px 8px;border-radius:9px;line-height:1.2;box-shadow:0 1px 4px rgba(0,0,0,.35)}' +
    '.tl-topo .tl-ola{display:flex!important;flex-direction:column!important;gap:6px!important;margin-top:12px!important}' +
    '.tl-topo .tl-ola b{font-size:24px;color:#fff;line-height:1.15}.tl-topo .tl-ola small{font-size:15px;color:#d7e0ee;font-weight:600}' +
    // feriados nacionais: o número dentro das cores da bandeira
    '.rp-ag.mzf .d b{display:flex!important;align-items:center;justify-content:center;width:42px;height:28px;margin:0 auto 2px;padding-left:9px;box-sizing:border-box;border-radius:7px;background:linear-gradient(180deg,#009739 0 30%,#fff 30% 35%,#111 35% 65%,#fff 65% 70%,#fcd116 70%);color:#fff!important;font-weight:800;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 1px #000;position:relative;isolation:isolate;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.25)}' +
    '.rp-ag.mzf .d b:before{content:"";position:absolute;inset:0;background:#d21034;clip-path:polygon(0 0,34% 50%,0 100%);z-index:-1}.rp-ag.mzf .d{width:44px!important}' +
    '#sigaInicio .si-cal td.mz span{background:linear-gradient(180deg,#009739 0 30%,#fff 30% 35%,#111 35% 65%,#fff 65% 70%,#fcd116 70%)!important;color:#fff!important;font-weight:800!important;box-shadow:0 0 0 1px rgba(0,0,0,.25)!important;position:relative;isolation:isolate;overflow:hidden;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 1px #000}' +
    '#sigaInicio .si-cal td.mz span:before{content:"";position:absolute;inset:0;background:#d21034;clip-path:polygon(0 0,34% 50%,0 100%);z-index:-1}' +
    '.tl .tl-dt.mzf{background:linear-gradient(180deg,#009739 0 30%,#fff 30% 35%,#111 35% 65%,#fff 65% 70%,#fcd116 70%)!important;position:relative;isolation:isolate;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.25)}' +
    '.tl .tl-dt.mzf:before{content:"";position:absolute;inset:0;background:#d21034;clip-path:polygon(0 0,30% 50%,0 100%);z-index:-1}' +
    '.tl .tl-dt.mzf b,.tl .tl-dt.mzf small{color:#fff!important;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 1px #000}';
  function anoTick(){
    var su = D.querySelector('#rpInst .su'); if (su && /[A-Za-zÀ-ú]/.test(su.textContent)) { var a = (su.textContent.match(/\d{4}(?:\s*[\/–-]\s*\d{2,4})?/) || [])[0]; if (a) su.textContent = a; }
    var lo = D.querySelector('.si-hero > .si-logo'); if (lo && !(lo.previousElementSibling && lo.previousElementSibling.classList.contains('si-logo-q'))) {
      var q = D.createElement('div'); q.className = 'si-logo-q'; q.innerHTML = '<div class="fr"><img alt=""><div class="al"></div></div>'; q.querySelector('img').src = lo.src; q.querySelector('.al').textContent = W.sigaAnoLectivo(); lo.parentNode.insertBefore(q, lo); }
  }

  // ---------------------------------------------------------------- ligar tudo
  function tick(){
    try { linguaTick(); } catch (e) {}
    try { montarIdioma(); } catch (e) {}
    try { botaoArd(D.querySelector('#rpTopo .rp-tema')); botaoArd(D.getElementById('rpTelTema')); aplicarArd(); } catch (e) {}
    try { vMontar(); } catch (e) {}
    try { anoTick(); } catch (e) {}
    try { noFim(); } catch (e) {}
    try { var k = chaveU(); if (k !== W.__sgVistaU) { W.__sgVistaU = k; vAplicar(); } } catch (e) {}
  }
  quandoPronto(function(){
    css('sigaAspCss', ARD + VCSS + CAB);
    if (ardOn()) H.classList.add('rp-ardosia');
    vAplicar(); tick(); setInterval(tick, 500);
    D.addEventListener('load', function(e){ if (e.target && e.target.tagName === 'IFRAME') setTimeout(aplicarArd, 0); }, true);
  });
})(window);
