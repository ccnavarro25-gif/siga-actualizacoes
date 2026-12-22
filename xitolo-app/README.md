# XITOLO — actualizações

Canal oficial de actualizações do aplicativo **XITOLO APP** (CCM Soluções Administrativas).

O aplicativo lê o `versao.json` desta pasta (`xitolo-app/` do repositório siga-actualizacoes). Quando há uma versão nova:
- se só mudam os ecrãs e as regras, descarrega o `xitolo-X.Y.html`, verifica o código SHA-256 e reinicia;
- se muda o próprio Android (`apk_min` maior do que o instalado), descarrega o `XITOLO-APP-vX.Y.apk`.

Antes de cada actualização o aplicativo faz uma cópia de segurança dos dados. Se a versão nova não arrancar, volta sozinho à anterior.

Cada versão só é publicada aqui depois de aprovada e testada pela CCM.
