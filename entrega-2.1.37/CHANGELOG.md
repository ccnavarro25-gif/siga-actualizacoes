# SIGA — alterações da 2.1.30 à 2.1.37

Todas estas versões foram feitas por cima da **2.1.29 publicada** (computador, demonstração, telemóvel e Dono).
Cada versão inclui a anterior. Nenhuma foi publicada aos clientes.
Regra seguida em todas: **os pagamentos já registados não se apagam nem mudam de valor**; o resto do SIGA fica como estava.

## 2.1.30 — pagamentos e Finanças
- Pagamento parcial aparece a amarelo (antes ficava a verde como se estivesse pago).
- Pagamento adiantado aparece a azul e não leva multa.
- Um valor maior que a mensalidade pode repartir-se por vários meses; o que sobra fica como crédito.
- O preço de cada mensalidade fica guardado no pagamento (mudar o preço depois não muda os pagamentos antigos).
- Os pagamentos entram sozinhos nas Finanças e na Contabilidade (com conta de adiantamentos) e o SIGA evita contar duas vezes.
- Lançar e aprovar pagamentos: só quem tem a autorização «💰 Lançar e aprovar pagamentos» (na ficha do utilizador).
  O que outras pessoas lançam fica «por aprovar» até alguém autorizado aprovar.

## 2.1.31 — aspecto e idioma por pessoa
- Tema **Ardósia** (3.º tom, ao lado de Azul e Claro), também dentro dos módulos.
- **Protecção da vista** (filtro mais quente) e **brilho do SIGA**, guardados por pessoa.
- Logo a encher o quadro, com o ano lectivo por cima; perfil com a foto à direita; no telemóvel, saudação em três linhas.
- Feriados nacionais com as cores da bandeira na Agenda (computador) e no calendário (telemóvel).
- **Idioma por pessoa**: ficha do utilizador › «🌐 Idioma do SIGA para esta pessoa»; o ecrã de entrada fica no idioma do aparelho.
  Seis janelas do sistema passam a ser traduzidas (Utilizadores, Configuração, Vários computadores, Partilha, Licença, Senha).

## 2.1.32 — preços por classe, multas, descontos e M-Pesa
- Nova página **Preços, multas e descontos** (Ferramentas; na 2.1.33 passa para Configurações): por unidade,
  valor geral, mensalidade e matrícula por classe, multa (dia, percentagem, escalões), descontos e
  «+ Adicionar valor» (uniforme, material…: igual ou por classe; uma vez, todos os meses, por ano ou em prestações).
- Pagamentos › Unidades passa a só mostrar os preços.
- A mensalidade de cada aluno usa o preço da classe dele, se existir.
- **M-Pesa** (Cobranças › Registar pagamento recebido): o SIGA mostra «O que este valor paga» (mensalidade + outros valores
  da classe) e a pessoa confirma; se o valor não bater certo, oferece parte da mensalidade, adiantamento ou outro valor.
  Respeita a aprovação de pagamentos da 2.1.30.
- Inscrição: a matrícula aparece preenchida conforme a unidade e a classe.

## 2.1.33 — menus novos e autorizações por função
- Menu de cima: **Painel, Secretaria, Professor, Educador, Finanças, RH, Comunicação, Direção, Configurações**.
  Ensino divide-se em Professor e Educador; Contabilidade passa para dentro de Finanças;
  Configurações junta Ferramentas, Ficheiro e Ajuda.
- Menus por licença: sem módulos de escola não aparece Professor; sem Diário não aparece Educador.
- Secretaria › **Famílias (encarregados e irmãos)**: junta os alunos pelo telefone do encarregado (só mostra).
- Telemóvel: barra de baixo Início, Secretaria, Professor, Educador, Finanças, Mais; «Ferramentas» passa a «Configurações».
- Ficha do utilizador: **Função** (marca os módulos; o administrador pode dar extras) e **Ao entrar abre em**.
  As funções são os «Perfis rápidos» que já existiam; a **Secretaria passa a incluir a Inscrição**.
  A lista de utilizadores mostra a função; o cabeçalho mostra a função se a pessoa não tiver cargo escrito.

## 2.1.34 — turmas, regras da educação nacional e avaliação de desempenho
- Professor › **Turmas e disciplinas**: turmas por classe, «Formar turmas» semiautomático (pelo limite por turma,
  irmãos juntos, raparigas e rapazes equilibrados; nada fica criado até confirmar), nova turma à mão,
  alunos por turma (mudar, juntar), disciplinas e professores, dados da turma, separadores Disciplinas e Professores.
  1.ª–6.ª: professor(a) da turma com excepção por disciplina; 7.ª–12.ª: professor por disciplina e tempos por semana.
- Configurações › **Regras da educação nacional**: regras oficiais por defeito (regime por classe, disciplinas,
  fim do ano, avaliação, limite por turma), editáveis, com «Repor regras oficiais».
- **Cambridge desligado por defeito**, com «Activar sistema Cambridge» e «Voltar ao currículo nacional».
  Nesta versão fica registado e mostra os estágios; o lançamento de notas não muda.
- RH › **Avaliação de desempenho**: critérios com peso, nota de 1 a 5, nota final calculada, pontos fortes,
  a melhorar, metas, «tomou conhecimento», imprimir, relatório por pessoa e por critério.
- Configurações › **Critérios da avaliação de desempenho**: por grupo de funções, pesos com soma 100%.
- Dados novos guardados à parte: `liveData.siga_turmas` (turmas_v1, regras_v1) e `liveData.siga_avaliacao` (avaliacao_v1).
  Não muda alunos, pagamentos nem notas.

## 2.1.35 — notas Cambridge
- Só com o Cambridge activado (Configurações › Regras da educação nacional › Currículo); sem Cambridge nada muda.
- Professor › **Notas Cambridge**: Lançar notas por turma, disciplina e term (Classwork % e Term test %;
  o Term % e a letra A*–G/U calculam-se sozinhos), coluna **Checkpoint 0–50 com banda** no Term 3 dos Stages 6 e 9,
  «Resultado oficial» nos Years 11 e 13, **Pauta do term** e **Report cards** com os 3 terms, nota final, letra e
  Checkpoint, em **inglês ou português**, para um aluno ou a turma toda.
- Cada professor(a) só vê as turmas e disciplinas que lhe foram dadas em Turmas e disciplinas (o administrador vê todas).
- Configurações › **Notas Cambridge (cortes e excepções)**: peso do classwork e do term test, cortes das letras,
  bandas do Checkpoint e **turmas de excepção** (continuam no currículo nacional).
- O módulo Notas e Boletins (notas nacionais de 0 a 20) não foi mexido. Desligar o Cambridge não apaga as notas Cambridge.
- Dados em `liveData.siga_cambridge` (config_v1, notas_v1).

## Notas curtas sugeridas para os versao*.json (campo «notas»)
- Preços por classe, multas, descontos e outros valores (uniforme, material) em Configurações
- M-Pesa: o SIGA mostra o que o valor paga e a pessoa confirma
- Menus novos: Painel, Secretaria, Professor, Educador, Finanças, RH, Comunicação, Direção, Configurações
- Função de cada utilizador e página que abre ao entrar; Famílias (encarregados e irmãos)
- Turmas e disciplinas, regras da educação nacional e avaliação de desempenho
- Notas Cambridge (só para escolas com o currículo Cambridge activado)
- Tema Ardósia, protecção da vista e idioma de cada pessoa; pagamentos parciais e adiantados mais claros

## 2.1.37 — salários (folha do RH, Finanças e Contabilidade)
Pedido da Ceci depois da revisão das Finanças («Sim, corrige os salários»). Só os salários; ISPC, IVA e fecho do mês ficam para depois.
- **Registar a folha em Finanças** (RH › Folha de salários): sai das Finanças só o **líquido** de cada pessoa (como antes),
  com a marca `rh37` e a folha guardada em `rh_v1.fol[mês].reg37` (data, conta, linhas com líquido, IRPS, INSS 3%, INSS 4%, descontos).
  O **IRPS** e o **INSS** deixam de sair no dia da folha: ficam «a entregar». A janela de confirmação mostra os três valores e os prazos.
  Registar a mesma folha outra vez substitui os salários lançados antes (não duplica).
- **Impostos e INSS** (RH): novo quadro **IRPS retido** por mês, prazo dia 20 do mês seguinte, «Marcar pago» e aviso de prazo.
  Com a folha registada pela forma nova, «Marcar pago» do INSS ou do IRPS lança a saída em Finanças (data de hoje, conta da folha);
  «desfazer» retira-a. Folhas registadas antes: «Marcar pago» funciona como antes (não lança nada).
- **Contabilidade**: novas contas 4.4.1 IRPS retido a entregar, 4.4.2 INSS a entregar, 4.5.1 Remunerações a pagar ao pessoal,
  4.5.2 Descontos ao pessoal, 6.2.3 Encargos sobre remunerações (INSS) e 4.4.9 / 4.5.9 (o que estava directamente em 4.4 ou 4.5 passa
  para lá, para os totais continuarem certos). Cada folha nova gera, por unidade: bruto em 6.2.1 contra 4.5.1 (líquido), 4.4.1 (IRPS),
  4.4.2 (INSS 3%) e 4.5.2 (descontos), e INSS 4% em 6.2.3 contra 4.4.2. Os pagamentos em Finanças marcados `rh37` saldam essas contas.
  Nova origem «Folha de salários (RH)» no Resumo.
- **Folhas antigas** ficam como estavam (líquido em 6.2.1); só a categoria «INSS» ganha conta: 6.2.3 em vez de 6.3.9
  (a menos que a escola já tenha escolhido outra em Plano de contas › Ligações). Uma saída «IRPS» à mão vai para 6.2.1.
- Telemóvel e Dono: os mesmos módulos rh e contabilidade (iguais letra a letra aos do computador).

## 2.1.36 — ensino: tudo no Notas e Boletins, cada professor com o seu
Pedido da Ceci depois da revisão do ensino («Corrige tudo»). Uma escola que não use as opções novas fica a calcular e a mostrar tudo como antes.
- **Uma só lista de turmas**: Professor › Turmas e disciplinas e as Notas Cambridge passam a usar as turmas e as notas do
  módulo Notas e Boletins (`liveData.notas`, `notas_escola_v1`). Na primeira abertura, o que foi feito na 2.1.34/2.1.35
  (`siga_turmas.turmas_v1`, `siga_cambridge`) passa uma vez para o Notas, juntando por classe e letra, sem apagar nada
  (as chaves antigas ficam; marca `siga_turmas.migrado_236`). Notas já lançadas nunca são substituídas.
- **Regras que contam**: as disciplinas por classe (Configurações › Regras) são as «Disciplinas padrão» do Notas; o separador
  Avaliação das Regras mexe na fórmula, tipo de escola, ACS, coeficiente e nota positiva do próprio Notas.
- **Cada professor vê e lança só o seu**: professor da turma (monodocência, 1.ª–6.ª) ou por disciplina (novo campo dentro da
  turma). Com a conta do professor: só as suas turmas e disciplinas; faltas, boletins e análise só para o professor/director da
  turma; não cria nem muda turmas nem professores; não vê ⚙️ Regras. Direcção, Coordenação e aprovadores vêem tudo.
  Enquanto nenhum professor com conta no SIGA estiver atribuído, todos vêem tudo, como antes.
- **Exames da 6.ª** configuráveis (Regras › Avaliação): Português e Matemática por defeito (PCEP 2020); Ciências Naturais e Sociais
  prontos a marcar (em 2024 houve exame das quatro). O 📝 por turma continua a mandar.
- **EVO** só a partir da 5.ª (a linha 4.ª–5.ª das regras guardadas pela 2.1.34 é separada sozinha). **AT** em vez de ACP nos ecrãs.
  **MEC** em vez de MINEDH.
- **Comportamento** pelas faltas injustificadas (nova coluna em «Faltas e observações»; tabela editável, por defeito a do PCEP 2020
  art. 49, sobre o total do ano); aparece no boletim só quando há faltas injustificadas lançadas.
- **2.ª chamada** de exame (novo «trimestre» E2; conta quando não há nota na 1.ª chamada).
- **Reprovações**: campo por aluno no Boletim; quando não passa e chegou ao limite do ciclo, a situação avisa (limites editáveis:
  Primário 1 por ciclo, Secundário 2 e 1).
- **Documentos** (Boletins): livro de termos de frequência e de exame da turma, declaração de notas (certificado se concluiu
  a 6.ª/9.ª/12.ª), ficha-cadastro do aluno. Marcados como modelo do SIGA, a confirmar com o modelo oficial.
- **Ensino bilingue**: opção nas Regras que junta a língua moçambicana (nome escolhido pela escola) às disciplinas da 1.ª à 6.ª.
- Cambridge no Notas: peso do classwork (`camPeso`) e letras até G só quando a escola as define; sem isso, igual a antes.

### Nota curta para o versao*.json
«2.1.37: salários com IRPS e INSS a entregar (pagos quando se marca «Pago»), e gastos com pessoal pelo bruto na Contabilidade.»
«2.1.36: turmas, regras e notas Cambridge num só sítio (Notas e Boletins); cada professor vê só as suas turmas; exames da 6.ª,
comportamento, 2.ª chamada, livro de termos, declarações e ficha-cadastro.»

