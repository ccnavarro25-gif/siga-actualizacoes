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
- Pacote de produção 2.1.34 dos clientes (este pacote, `pronto-a-assinar/computador/SIGA-pacote-2.1.34.asar`):
  abre no Electron, menus novos e todos os scripts novos carregados, sem faixa de teste, versão 2.1.34.

## NÃO testado
- Windows real (instalação, actualização pelo canal, impressão) e telemóvel real (instalação por cima da 2.1.29,
  SMS do M-Pesa, câmara, actualização automática).
- O APK de produção não foi assinado (a chave da CCM não está aqui), por isso não foi instalado.
- Dono 1.9.33: só construído (mesmo `www` do SIGA telemóvel); não foi aberto.
- SIGA Eventos: não foi mexido.
- Tradução EN/ES das janelas novas: só os títulos e os textos principais; o resto fica em português.
- Licenças «só creche» / «só escola» reais: testado pela lógica dos módulos visíveis, não com uma licença verdadeira.
- Com muitos dados reais de um cliente (velocidade com milhares de alunos).

A Ceci quer testar ela própria cada versão no computador e no telemóvel antes de publicar.
