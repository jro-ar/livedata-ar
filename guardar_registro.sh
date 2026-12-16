#!/bin/bash
# Guarda el registro de un proceso ENCRIPTADO en la rama "registros" (el repositorio es público).
# Uso: bash guardar_registro.sh <nombre> <archivo_de_registro>
nombre="$1"; archivo="$2"
python3 arranque.py cerrar "$archivo" /tmp/registro.rv || exit 0
url="https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
for intento in 1 2 3 4 5; do
  rm -rf /tmp/reg
  if ! git clone -q --depth 1 -b registros "$url" /tmp/reg 2>/dev/null; then
    mkdir -p /tmp/reg && git -C /tmp/reg init -q && git -C /tmp/reg checkout -q -b registros
  fi
  cp /tmp/registro.rv "/tmp/reg/${nombre}-$(date -u +%Y%m%d-%H%M%S).rv"
  ( cd /tmp/reg && ls -1 ${nombre}-*.rv | sort | head -n -15 | xargs -r rm -f )
  ( cd /tmp/reg && git add -A && git -c user.name=registro -c user.email=registro@ratingstream commit -qm registro \
      && git push -q "$url" HEAD:registros ) && exit 0
  sleep $((intento * 7))
done
exit 0
