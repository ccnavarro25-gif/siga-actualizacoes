# Testes da 2.1.37 (salários) — 20/12/2026
Feito com dados fictícios (3 pessoas em 2 unidades, IRPS no contrato de 2), com os módulos rh, contabilidade, auditfin e financas
a correr num simulador (jsdom) e as imagens tiradas num Electron 33 (Linux), não num Windows nem num telemóvel a sério.
Scripts e resultado: codigo/testes37/ (cenario.js, run.js, resultado.txt).
- Folha de Novembro registada com a 2.1.36 (forma antiga) e aberta na 2.1.37: Finanças iguais; Contabilidade com o mesmo total de gastos
  (66 400), só o INSS passa de 6.3.9 para 6.2.3. ✔
- Folha de Dezembro pela forma nova: Finanças só com os 3 líquidos (61 850); DR de Dezembro com 6.2.1 = 68 500 (bruto) e 6.2.3 = 2 600 (4%);
  4.4.1 = 4 700 e 4.4.2 = 4 550 a crédito até se pagar; 4.5.1 saldada pelos salários pagos. Débitos = créditos; Balanço equilibrado. ✔
- Registar a mesma folha duas vezes: continuam 3 salários em Finanças. ✔
- Marcar pago INSS e IRPS: entram as saídas 4 550 e 4 700 em Finanças; 4.4.1 e 4.4.2 ficam a zero. «desfazer» retira a saída e repõe a dívida. ✔
- Marcar pago o INSS de uma folha antiga: não lança nada em Finanças (como antes). ✔
- Lançamento manual antigo na conta 4.4: passa a 4.4.9 e os totais do balancete continuam iguais. ✔
- Auditoria Financeira de Dezembro: sem alertas; folha (61 850) = saídas de salários em Finanças (61 850). ✔
- Módulos rh e contabilidade do telemóvel iguais letra a letra aos do computador; os outros módulos e o index iguais aos da 2.1.36. ✔
Não testado: instalação real no Windows e no telemóvel; a faixa «Para tratar hoje» da página inicial não avisa o IRPS (só o INSS, como antes).

# O que foi testado e o que não foi

## Onde se testou
- Computador: Electron 33.4.11 (o mesmo do SIGA) em Linux com ecrã virtual, com o pacote da Demonstração e com o
  pacote dos clientes (sem dados). Não foi testado num Windows a sério.
- Telemóvel: o `assets/www` do APK aberto num simulador (Chrome em modo telemóvel, 412×915). Não foi testado num
  telemóvel a sério. O APK de teste foi assinado com uma chave de teste e verificado com `apksigner verify` (v1+v2+v3).
- Em cada versão correu-se `chk.py` (verifica a sintaxe de todos os scripts do index e do preload): 0 erros.

## Testado e a funcionar (simulador)
- 2.1.30: parcial amarelo, adiantado azul sem multa, repartição por meses e crédito, entrada nas Finanças/Contabilidade,
  pagamentos «por aprovar» e aprovação.
- 2.1.31: Ardósia (também nos módulos), vista e brilho por pessoa, logo e ano, perfil, feriados com bandeira,
  idioma por pessoa (ecrã de entrada no idioma do aparelho, depois o da pessoa).
- 2.1.32: página de preços guarda preços por classe, matrícula e outros valores; a mensalidade usa o preço da classe;
  M-Pesa 2700 MT propôs mensalidade 1500 + uniforme 1200 e registou dois lançamentos; 500 MT mostrou as escolhas;
  inscrição preencheu a matrícula da classe.
- 2.1.33: os 9 menus; Painel volta ao início; Configurações com tudo; Famílias (agrupa pelo telefone, também +258);
  Função marca módulos e é guardada; «Perfil rápido» acerta a Função; uma professora criada com a função Professor(a)
  entra e abre logo em Professor, só com Painel, Secretaria, Professor e Configurações;
  barra do telemóvel Início/Secretaria/Professor/Educador/Finanças/Mais; cartão Famílias no telemóvel.
- 2.1.34: Formar turmas com 85 alunos de 3.ª Classe → 3 turmas (28/28/29, raparigas e rapazes equilibrados, irmãos
  juntos); 45 alunos de 7.ª → 2 turmas com 11 disciplinas; escolher professor e guardar; separador Professores;
  regras: mudar regime, guardar, repor oficiais; Cambridge activar/guardar; avaliação: nota final 3.9 «Muito bom»
  com os pesos, guardar, relatório; critérios: recusa pesos ≠ 100%, guarda com 100%;
  no telemóvel os cartões aparecem em Professor, RH e Configurações e abrem as janelas.
- 2.1.35: com o Cambridge desligado, os menus Professor e Configurações ficam iguais à 2.1.34 e não aparece nada
  de Cambridge; activado, aparecem «Notas Cambridge» (Professor) e a configuração (Configurações).
  Com os valores da imagem aprovada (92/88, 81/77, 74/70, 63/58, 55/61, 47/52 e Checkpoint 46, 37, 29, 22, 18, 12)
  deu 90 A*, 79 B, 72 B, 61 C, 58 D, 50 D e Outstanding, High, Good, Good, Aspiring, Aspiring — igual à imagem.
  Guardar, Term 1 sem coluna Checkpoint, pauta do term, report card em inglês e em português (final = média dos terms),
  turma marcada como excepção deixa de aparecer; no telemóvel o cartão aparece em Professor só com o Cambridge ligado.
- Pacote de produção 2.1.35 dos clientes (`pronto-a-assinar/computador/SIGA-pacote-2.1.35.asar`):
  abre no Electron, menus novos e todos os scripts novos carregados, Cambridge desligado, sem faixa de teste, versão 2.1.35.

- 2.1.36 (simulador do computador, com dados de teste: 6.ª A já existente no Notas com notas, 9.ª A e 6.ª A da 2.1.34,
  notas Cambridge da 2.1.35, contas Ana (professora), Beto (professor), Carla (coordenação) e Zé (sem turmas)):
  passagem para o Notas: turmas juntas por classe e letra, alunos ligados à ficha pelo nome, notas antigas iguais byte a byte,
  notas Cambridge em ACS/AT, Checkpoint, peso 40 e cortes A*–G; chaves antigas ficam.
  Ana vê na 6.ª A Português, Matemática e C. Naturais (não a Ed. Física, que é do Beto) e na 9.ª A só Matemática; Beto vê a
  Ed. Física da 6.ª e Português + faltas da 9.ª (director de turma); Carla vê tudo e pode mudar turmas; Zé não vê nada.
  Professores sem botões Nova turma/Formar nem separador Regras. Escola antiga sem professores com conta (prof. «Prof. Ana (sem
  conta)»): todos vêem tudo, nada é escrito nos dados, MT (2×12,5+11)/3 = 12,0 como antes.
  Exame 6.ª Português 11 com MF 13 → NF 12; 2.ª chamada guardada à parte e usada só sem 1.ª chamada; injustificadas 1+1 → B;
  reprovações guardadas; livro de termos, declaração e ficha-cadastro gerados; Regras › Avaliação muda o tipo de escola no Notas
  e os exames da 6.ª (CN marcada → texto «Português, Matemática e Ciências Naturais»); Turmas e disciplinas grava no Notas sem
  mexer nas notas; Notas Cambridge: 90/80 → 84 A no Notas e na janela, 55/65 guardado como ACS 55 e AT 65 → 61,0 C.
  Telemóvel: o módulo Notas e Boletins do APK é igual, letra a letra, ao do computador; janelas Regras e Turmas abertas no simulador.
  Pacote de produção 2.1.36 dos clientes: abre, versão 2.1.36, módulo Notas igual ao de teste.

## NÃO testado
- Windows real (instalação, actualização pelo canal, impressão) e telemóvel real (instalação por cima da 2.1.29,
  SMS do M-Pesa, câmara, actualização automática).
- O APK de produção não foi assinado (a chave da CCM não está aqui), por isso não foi instalado.
- Dono 1.9.33: só construído (mesmo `www` do SIGA telemóvel); não foi aberto.
- SIGA Eventos: não foi mexido.
- Tradução EN/ES das janelas novas: só os títulos e os textos principais; o resto fica em português.
- Licenças «só creche» / «só escola» reais: testado pela lógica dos módulos visíveis, não com uma licença verdadeira.
- Com muitos dados reais de um cliente (velocidade com milhares de alunos).
- Contas de professor simuladas (sessão posta à mão no simulador), não com entrada por senha.
- O módulo Notas e Boletins não abre no simulador do telemóvel (abre no telemóvel real); foi comparado com o do computador.
- O modelo oficial do livro de termos, da declaração/certificado e da ficha-cadastro não foi visto: são modelos do SIGA.
- Os nomes das disciplinas no report card em inglês são os da turma (ex.: «Matemática»); a escola pode escrevê-los em inglês na turma.

A Ceci quer testar ela própria cada versão no computador e no telemóvel antes de publicar.
