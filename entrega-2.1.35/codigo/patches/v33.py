# 2.1.33 (teste) — menus novos (Painel, Secretaria, Professor, Educador, Finanças, RH, Comunicação, Direção,
# Configurações), Famílias na Secretaria, menus por licença e as mesmas áreas no telemóvel.
# Não mexe em dados: só muda onde as opções aparecem.

MENUS_OLD = (
    "  var MENUS = [\n"
    "    ['Secretaria', ['alunos', 'inscricao', 'chamadas', 'secretaria', 'cartoes', 'saidas', '-', 'saude', 'alimentacao', 'aniversarios']],\n"
    "    ['Ensino', ['diario', 'notas', 'horarios', 'provas', 'biblioteca', 'formacao']],\n"
    "    ['Finanças', ['pagamentos', 'cobrancas', 'recibos_esc', '-', 'financas', 'doadores', 'padrinhos']],\n"
    "    ['RH', ['fichas_vol', 'rh', 'ponto', 'recibo_vol', 'capacitacao']],\n"
    "    ['Comunicação', ['whatsapp', 'circulares']],\n"
    "    ['Direção', ['painel', 'acao_social', 'auditfin', 'auditoria']]\n"
    "  ];\n")
MENUS_NEW = (
    "  var MENUS = [   /* 2.1.33: Ensino dividido em Professor e Educador; Contabilidade dentro de Finanças */\n"
    "    ['Secretaria', ['alunos', 'inscricao', 'familias', 'chamadas', 'secretaria', 'cartoes', 'saidas', '-', 'saude', 'alimentacao', 'aniversarios']],\n"
    "    ['Professor', ['notas', 'notascamb', 'provas', 'horarios', 'turmas', '-', 'biblioteca', 'formacao', 'chamadas']],\n"
    "    ['Educador', ['diario', 'chamadas', '-', 'saude', 'alimentacao']],\n"
    "    ['Finanças', ['pagamentos', 'cobrancas', 'recibos_esc', '-', 'financas', 'contabilidade', 'doadores', 'padrinhos']],\n"
    "    ['RH', ['fichas_vol', 'rh', 'ponto', 'recibo_vol', 'capacitacao', 'avaliacao']],\n"
    "    ['Comunicação', ['whatsapp', 'circulares']],\n"
    "    ['Direção', ['painel', 'acao_social', 'auditfin', 'auditoria']]\n"
    "  ];\n")

# itens especiais (Famílias, Turmas, Avaliação) vêm de window.sigaItemEspecial(id) — definido em siga-menus.js / siga-turmas.js
ESPECIAL = ("x[1].forEach(function(id){ if (id === '-') { if (out.length && out[out.length - 1] !== '-') out.push('-'); } else m(id); });",
            "x[1].forEach(function(id){ if (id === '-') { if (out.length && out[out.length - 1] !== '-') out.push('-'); } else if (window.sigaItemEspecial && window.sigaItemEspecial(id, M)) out.push(window.sigaItemEspecial(id, M)); else m(id); });")

ITENS = ("    if (nome === 'Ficheiro') {",
         "    if (nome === 'Painel') { out.push({i: '🏠', t: 'Painel inicial', f: inicio}); out.push({i: '🔎', t: 'Procurar…', f: paleta, k: 'Ctrl+K'}); }\n"
         "    else if (nome === 'Configurações') { if (window.sigaItensCfg) { try { [].push.apply(out, window.sigaItensCfg() || []); } catch (eC) {} } var jn = function(l){ l = l.filter(function(x){ return !(x && x.t && (x.t === 'Painel inicial' || x.t === 'Procurar…')); }); while (l[0] === '-') l.shift(); if (l.length) { if (out.length) out.push('-'); [].push.apply(out, l); } };\n"
         "      jn(itensMenu('Ferramentas')); jn(itensMenu('Ficheiro')); jn(itensMenu('Ajuda')); out = out.filter(function(x, k){ return !(x === '-' && (k === 0 || out[k - 1] === '-')); }); while (out[out.length - 1] === '-') out.pop(); }\n"
         "    else if (nome === 'Ficheiro') {")

VISIVEL = ("if (n === 'Ficheiro' || n === 'Ferramentas' || n === 'Ajuda') return true;",
           "if (n === 'Ficheiro' || n === 'Ferramentas' || n === 'Ajuda' || n === 'Painel' || n === 'Configurações') return true;"
           " if (n === 'Professor' || n === 'Educador') { var Mv = mods(); if (n === 'Educador' ? !Mv.diario : !(Mv.notas || Mv.provas || Mv.horarios || Mv.biblioteca || Mv.formacao)) return false; }")

BASE = ("MENU_BASE = ['Ficheiro', 'Secretaria', 'Ensino', 'Finanças', 'Contabilidade', 'RH', 'Comunicação', 'Ferramentas', 'Ajuda']",
        "MENU_BASE = ['Painel', 'Secretaria', 'Professor', 'Educador', 'Finanças', 'RH', 'Comunicação', 'Direção', 'Configurações']")

PAGINA = ("function abrirPagina(nome){ var el = D.getElementById('rpPg');",
          "function abrirPagina(nome){ if (nome === 'Painel') { fecharDD(); inicio(); return; } var el = D.getElementById('rpPg');")

ICONES = ("  function icI(nome, px){",
          "  /* 2.1.33: ícones dos menus novos */\n"
          "  RPI['Professor'] = RPI['Ensino']; RPI_TEMA_DE['Professor'] = 'Ensino'; RPI['Configurações'] = RPI['Ferramentas']; RPI_TEMA_DE['Configurações'] = 'Ferramentas';\n"
          "  RPI_TEMAS['Painel'] = ['#5b8def', '#3a63c4', '#c9dbff']; RPI_RGB['Painel'] = '91,141,239'; RPI_TEMA_DE['Painel'] = 'Painel';\n"
          "  RPI['Painel'] = '<path class=\"b\" d=\"M6 22 24 7l18 15v3H6z\"/><path class=\"a\" d=\"M10 21 24 9.5 38 21v19a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z\"/><rect class=\"w\" x=\"20\" y=\"28\" width=\"8\" height=\"15\" rx=\"1.5\"/><rect class=\"l\" x=\"14\" y=\"24\" width=\"5\" height=\"5\" rx=\"1\"/><rect class=\"l\" x=\"29\" y=\"24\" width=\"5\" height=\"5\" rx=\"1\"/>';\n"
          "  RPI_TEMAS['Educador'] = ['#ee6fa5', '#c4437b', '#ffd0e4']; RPI_RGB['Educador'] = '238,111,165'; RPI_TEMA_DE['Educador'] = 'Educador';\n"
          "  RPI['Educador'] = '<circle class=\"b\" cx=\"12\" cy=\"12\" r=\"6.5\"/><circle class=\"b\" cx=\"36\" cy=\"12\" r=\"6.5\"/><circle class=\"l\" cx=\"12\" cy=\"12\" r=\"3\"/><circle class=\"l\" cx=\"36\" cy=\"12\" r=\"3\"/><circle class=\"b\" cx=\"24\" cy=\"27.5\" r=\"16\"/><circle class=\"a\" cx=\"24\" cy=\"26\" r=\"16\"/><ellipse class=\"w\" cx=\"24\" cy=\"32\" rx=\"7.5\" ry=\"5.6\"/><circle cx=\"18\" cy=\"22.5\" r=\"2.2\" fill=\"#3a1f2c\"/><circle cx=\"30\" cy=\"22.5\" r=\"2.2\" fill=\"#3a1f2c\"/><ellipse cx=\"24\" cy=\"29.6\" rx=\"2.6\" ry=\"1.9\" fill=\"#3a1f2c\"/><path d=\"M21.5 33.6q2.5 2 5 0\" stroke=\"#3a1f2c\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\"/>';\n"
          "  function icI(nome, px){")

ROUP33 = [(MENUS_OLD, MENUS_NEW, 1), ESPECIAL + (1,), ITENS + (1,), VISIVEL + (1,), BASE + (1,), PAGINA + (1,), ICONES + (1,)]

# ---------- siga-areas.js (barra de baixo do telemóvel e páginas das áreas) ----------
AREAS33 = [
 ("    {id: 'ensino', ic: '📚', n: 'Ensino', d: 'Diário, notas, horários, provas, biblioteca e formação', m: ['diario', 'notas', 'horarios', 'provas', 'biblioteca', 'formacao']},",
  "    {id: 'ensino', ic: '📚', n: 'Professor', d: 'Notas, provas, horários, biblioteca e formação', m: ['notas', 'provas', 'horarios', 'biblioteca', 'formacao']},\n"
  "    {id: 'educador', ic: '🧸', n: 'Educador', d: 'Diário da criança', m: ['diario']},", 1),
 ("{id: 'gestao', ic: '⚙️', n: 'Ferramentas', d: 'Inventário, assinaturas e módulos',",
  "{id: 'gestao', ic: '⚙️', n: 'Configurações', d: 'Utilizadores, preços, inventário, assinaturas e módulos',", 1),
 ("var PRIORIDADE_TEL = ['alunos', 'financas', 'pessoas', 'ensino', 'comunicar', 'direcao'];",
  "var PRIORIDADE_TEL = ['alunos', 'ensino', 'educador', 'financas', 'pessoas', 'comunicar', 'direcao'];", 1),
 ("['financas', 'alunos', 'pessoas', 'comunicar', 'direcao', 'ensino'] : tl ? ['alunos', 'financas', 'pessoas', 'ensino', 'comunicar', 'direcao'] : PRIORIDADE_TEL)",
  "['financas', 'alunos', 'pessoas', 'comunicar', 'direcao', 'ensino', 'educador'] : tl ? ['alunos', 'ensino', 'educador', 'financas', 'pessoas', 'comunicar', 'direcao'] : PRIORIDADE_TEL)", 1),
 (".slice(0, tl ? 3 : 4); }", ".slice(0, 4); }", 1),
 ("ensino: ['#5047b8', '#dedaf6'],", "ensino: ['#5047b8', '#dedaf6'], educador: ['#b8457a', '#f8dbe8'],", 1),
 ("ensino: 18,", "ensino: 18, educador: 18,", 1),
 ("ensino: 'book-open', cuidado: 'hand-heart', financas: 'wallet', pessoas: 'users', comunicar: 'message-circle', direcao: 'layout-dashboard', gestao: 'settings'};",
  "ensino: 'book-open', educador: 'sprout', cuidado: 'hand-heart', financas: 'wallet', pessoas: 'users', comunicar: 'message-circle', direcao: 'layout-dashboard', gestao: 'settings'};", 1),
 ("ensino: ['#dedaf6', '#f5f3fd', '#30287e'],", "ensino: ['#dedaf6', '#f5f3fd', '#30287e'], educador: ['#f8dbe8', '#fdf3f8', '#7a1f4c'],", 1),
]
TEL33 = [
 ("var AREA_IC = {inicio: 'house', alunos: 'folder-open', ensino: 'book-open',",
  "var AREA_IC = {inicio: 'house', alunos: 'folder-open', ensino: 'book-open', educador: 'sprout',", 1),
]

# a Secretaria passa a incluir a Inscrição (pedido da Ceci); os outros perfis ficam iguais
PERFIS33 = [("'Secretaria': ['alunos', 'chamadas', 'secretaria', 'circulares', 'aniversarios', 'pagamentos', 'diario', 'biblioteca'],",
             "'Secretaria': ['alunos', 'inscricao', 'chamadas', 'secretaria', 'circulares', 'aniversarios', 'pagamentos', 'diario', 'biblioteca'],", 1)]
