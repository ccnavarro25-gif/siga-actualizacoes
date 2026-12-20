#!/bin/bash
# uso: pacote.sh VERSAO NIVEL CODIGO_ANDROID
set -e
VER=$1; NIV=$2; COD=$3; OUT=/mnt/project-files/siga-teste-$VER
export SIGA_VER=$VER SIGA_NIVEL=$NIV
cd /home/user/build && python3 build_teste.py >/dev/null
for r in t_demo t_cli; do python3 chk.py $r | tail -1; done
mkdir -p $OUT/computador/os-seus-dados $OUT/computador/demonstracao $OUT/android
cd /tmp/wc && node asar.mjs p /home/user/build/t_cli $OUT/computador/os-seus-dados/app.asar >/dev/null && node asar.mjs p /home/user/build/t_demo $OUT/computador/demonstracao/app.asar >/dev/null
cd /home/user/apk && python3 tools/build_apk.py $VER $COD 2>&1 | grep -v Picked | grep -o "^SIGA[^ ]* \['Verifies'" 
cp SIGA-Teste-$VER.apk SIGA-Teste-$VER-sem-SMS.apk $OUT/android/
cd /home/user/win && python3 tools/build_win.py $VER
cd $OUT && sha256sum computador/*/app.asar android/*.apk windows/*.zip
