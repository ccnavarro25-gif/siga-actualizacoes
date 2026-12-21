# SIGA 2.1.37 — pacote de entrega para publicar (Claude Code)

Preparado a 20/12/2026 a pedido da Ceci (CCM Soluções Administrativas).
A 2.1.34, a 2.1.35 e a 2.1.36 nunca foram publicadas: publica-se directamente a 2.1.37, que inclui tudo desde a 2.1.30.
**Publicar só quando a Ceci disser que sim**, depois de ela testar (ver TESTES.md).

## O que está aqui
- `CHANGELOG.md`: tudo o que mudou, versão a versão (2.1.30 → 2.1.37), e notas curtas para os versao*.json.
- `TESTES.md`: o que foi testado e o que não foi.
- `pronto-a-assinar/`: os pacotes de produção já construídos e verificados (SHA256SUMS.txt):
  - `computador/SIGA-pacote-2.1.37.asar` (clientes) e `computador/SIGA-Demonstracao-pacote-2.1.37.asar` (demonstração).
    O .asar não se assina; vai no versao*.json com sha256 e tamanho, como os anteriores.
  - `telemovel/mz.ccm.siga-2.1.37-SEM-ASSINATURA.apk` (versionCode 77), `mz.ccm.siga-semsms-2.1.37-…` (75) e
    `mz.ccm.siga.dono-1.9.34-…` (versionCode 64). Alinhados com zipalign, **sem assinatura**.
- `codigo/`: o código das mudanças, aplicado por cima dos pacotes 2.1.29 publicados:
  - `src/` — scripts novos (siga-conta, siga-aspecto, siga-precos, siga-menus, siga-turmas, siga-cambridge, pag-aprov) e dicionários.
  - `patches/` — trocas exactas de texto no código 2.1.29 (defs = 2.1.30; v32; v33; v36 = módulo Notas e Boletins; v37 = salários (rh e contabilidade), com o bloco novo em src/notas36.js; a 2.1.34 e a 2.1.35 são scripts novos em src/).
  - `aplicar.py` — aplica tudo: `python3 aplicar.py pc PASTA_DO_ASAR_EXTRAIDO` ou `python3 aplicar.py movel PASTA/assets/www`.
    A variável `SIGA_NIVEL` escolhe até onde (30 a 37; por defeito 37). Cada troca confirma que encontra o texto
    o número certo de vezes; se o texto não existir, pára com erro (não estraga nada às escondidas).
  - `lit.py`/`mods.py` — lêem e escrevem os módulos guardados dentro do preload.js; `chk.py PASTA` verifica a sintaxe.
  - `construir_producao.py REPO SAIDA` — refaz os pacotes de `pronto-a-assinar/` a partir dos ficheiros 2.1.29 do repositório.
  - `build_teste.py`, `pacote.sh` e `ferramentas/` — como foram feitas as versões de TESTE (nome «SIGA Teste», faixa
    vermelha, pacote Android `mz.ccm.siga.teste`); servem de referência, não são para publicar. Os caminhos de
    `pacote.sh` e de `ferramentas/` são os do ambiente onde foi feito.
- **Não há chaves aqui.** As chaves da CCM (APK `siga-ccm.jks` e a chave Ed25519 dos versao*.json) estão no ambiente
  da conversa «Publicar app na Play Store e App Store» (chaves/CCM-Chaves/…). Não copiar chaves para o repositório.

## Construir de novo (se quiser confirmar)
```
cd codigo
APKTOOL=/caminho/apktool.jar python3 construir_producao.py /caminho/siga-actualizacoes /tmp/saida
# precisa de python3, node/npx (@electron/asar), java, apktool e zipalign
```
Os .asar devem dar o mesmo conteúdo que os de `pronto-a-assinar/`.

## Publicar (igual às versões anteriores; só com o sim da Ceci)
1. **Assinar os APK** com a chave da CCM (a mesma das versões anteriores, senão não instalam por cima):
   `apksigner sign --ks siga-ccm.jks --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --out telemovel/mz.ccm.siga-2.1.37.apk mz.ccm.siga-2.1.37-SEM-ASSINATURA.apk`
   (o mesmo para `mz.ccm.siga-semsms-2.1.37.apk` e `mz.ccm.siga.dono-1.9.34.apk`), depois `apksigner verify -v`.
2. Copiar para o repositório, com os nomes de sempre:
   `computador/SIGA-pacote-2.1.37.asar`, `computador/SIGA-Demonstracao-pacote-2.1.37.asar`,
   `telemovel/mz.ccm.siga-2.1.37.apk`, `telemovel/mz.ccm.siga-semsms-2.1.37.apk`, `telemovel/mz.ccm.siga.dono-1.9.34.apk`.
3. Actualizar os versao*.json como no commit 7eca3c5 (2.1.29): versão, data, notas, url, sha256 e tamanho;
   no Android `codigo` 77 (Dono 64). `pacote.base` continua «2.1.5» e o `exe` não muda.
   Assinar o campo `dados` com a chave Ed25519 da CCM, com o mesmo procedimento de sempre.
4. Ordem habitual: primeiro o canal de testes (`versao-teste.json`, `versao-demo-teste.json`), a Ceci confirma,
   depois os clientes (`versao.json`, `versao-demo.json`, `versao-android.json`). `versao-eventos.json` não muda.
5. Commit no `main` só nessa altura. Este ramo (`claude/project-thread-r8crrd`) não actualiza ninguém:
   os clientes lêem só `…/siga-actualizacoes/main/versao*.json`.

## Atenção
- Os pagamentos já registados não mudam de valor (os preços novos só contam para o que se lança depois).
- Turmas e notas (também Cambridge) ficam todas no módulo Notas e Boletins (`notas`/`notas_escola_v1`). As regras e a avaliação de
  desempenho ficam em `siga_turmas` e `siga_avaliacao`. Na primeira abertura, as turmas e notas Cambridge da 2.1.34/2.1.35 de teste
  passam para o Notas sem apagar as chaves antigas (só acontece em quem instalou essas versões de teste).
- O módulo Notas e Boletins foi mexido na 2.1.36 (patches/v36.py); numa escola que não use as opções novas, calcula e mostra o
  mesmo que antes (testado).
- As notas Cambridge (janela) só aparecem com o Cambridge activado.
- O SIGA Eventos não foi mexido.
