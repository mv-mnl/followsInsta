#!/bin/sh
# Consulta la rama en GitHub y, si hay un commit nuevo, construye la imagen y cambia el contenedor web.
# Si el build o los tests fallan sigue la versión actual; si la nueva no arranca, vuelve a la anterior.
# Solo despliega la imagen: los cambios en compose.yaml o en este script se aplican a mano.
set -u

IMAGE=followsinsta-web
LABEL=org.opencontainers.image.revision
RETRY=600 # segundos antes de reintentar un commit que falló (pudo ser un corte de red)

log() { echo "$(date '+%F %T') $*"; }

# Repositorio privado: la credencial va por entorno, no en los argumentos del proceso.
if [ -n "${GITHUB_TOKEN:-}" ]; then
  export GIT_AUTH_TOKEN="$GITHUB_TOKEN"
  export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=http.extraHeader
  GIT_CONFIG_VALUE_0="Authorization: Basic $(printf 'x-access-token:%s' "$GITHUB_TOKEN" | base64 | tr -d '\n')"
  export GIT_CONFIG_VALUE_0
fi
export GIT_TERMINAL_PROMPT=0

remote_sha() { timeout 30 git ls-remote "$REPO_URL" "refs/heads/$BRANCH" | cut -f1; }
current_sha() { docker image inspect -f "{{index .Config.Labels \"$LABEL\"}}" "$IMAGE:latest" 2>/dev/null; }
start_web() { docker compose --project-directory /stack up -d --no-deps --no-build --wait --wait-timeout 60 web; }

deploy() {
  set -- --pull --label "$LABEL=$1" -t "$IMAGE:candidate" "$REPO_URL#$1"
  [ -z "${GITHUB_TOKEN:-}" ] || set -- --secret id=GIT_AUTH_TOKEN,env=GIT_AUTH_TOKEN "$@"
  docker build --progress plain "$@" || { log "ERROR: el build falló; sigue la versión actual"; return 1; }

  docker tag "$IMAGE:latest" "$IMAGE:previous" 2>/dev/null
  docker tag "$IMAGE:candidate" "$IMAGE:latest"
  if ! start_web; then
    log "ERROR: la versión nueva no arranca; vuelvo a la anterior"
    docker tag "$IMAGE:previous" "$IMAGE:latest" && start_web
    return 1
  fi
  docker image prune -f --filter label=app=followsinsta >/dev/null
}

failed_sha=
failed_at=0
log "Vigilando $BRANCH en $REPO_URL cada ${INTERVAL}s"
while :; do
  sha=$(remote_sha)
  if [ -z "$sha" ]; then
    log "AVISO: no se pudo consultar GitHub (¿sin red, rama inexistente o repositorio privado sin token?)"
  elif [ "$sha" != "$(current_sha)" ] &&
    { [ "$sha" != "$failed_sha" ] || [ $(($(date +%s) - failed_at)) -ge "$RETRY" ]; }; then
    log "Desplegando $sha"
    if deploy "$sha"; then
      log "Listo: $sha"
      failed_sha=
    else
      failed_sha=$sha
      failed_at=$(date +%s)
    fi
  fi
  sleep "$INTERVAL"
done
