#!/bin/bash
# Nebula — installs the carousel in Jellyfin and/or Emby and optionally adds the theme to Custom CSS.
# Automatically finds all Jellyfin and Emby installations, in Docker containers or on the host.
# Safe to run again: it does not add duplicates. Normally, use install/nebula.sh, which calls this script.
#
# Usage: inject-docker.sh [container | auto | host] [--cron | --watch | --uninstall]
#   auto (default)      all Jellyfin/Emby installations it finds (Docker and host)
#   <container>         only the specified Docker container
#   host                only the native installation (no Docker)
#   --watch             check continuously (used by the nebula container)
#   --cron              also schedule a run every 10 minutes in the crontab
#   --uninstall         remove the carousel without touching Custom CSS
# Optional variables:
#   JELLYFIN_API_KEY / EMBY_API_KEY  API key: adds the theme to Custom CSS if it is not already there
#                     (keeps existing CSS). If both keys are set, each server uses its own.
#   NEBULA_OPTIONS    comma-separated options, e.g. "cabecera-minima,acento-coral" (Jellyfin only)
#   INTERVAL          seconds between checks in --watch mode (default: 600)
#   SERVER_PORT       internal port if different (auto-detected ports: 8096, 8097, 8920)
#   NEBULA_WEB        web directory if it is not in the usual location
set -u
ARG="${1:-${JELLYFIN_CONTAINER:-${EMBY_CONTAINER:-auto}}}"; MODO="${2:-}"
case "$ARG" in --*) MODO="$ARG"; ARG="${JELLYFIN_CONTAINER:-${EMBY_CONTAINER:-auto}}" ;; esac
CDN="https://cdn.jsdelivr.net/gh/nemesbak/jellyfin-nebula@main"
REPO="https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main"
DIR="${NEBULA_DIR:-$HOME/.nebula-jellyfin}"
WEBS="/jellyfin/jellyfin-web /usr/share/jellyfin/web /usr/lib/jellyfin/bin/jellyfin-web /app/emby/system/dashboard-ui /app/emby/dashboard-ui /opt/emby-server/system/dashboard-ui /system/dashboard-ui /usr/lib/emby-server/system/dashboard-ui /var/lib/emby/dashboard-ui"
HAY_DOCKER=0; command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1 && HAY_DOCKER=1

# --- target access: T is the container name, or "host" for the local system ---
x()    { if [ "$T" = host ]; then "$@"; else docker exec "$T" "$@"; fi; }
xi()   { if [ "$T" = host ]; then "$@"; else docker exec -i "$T" "$@"; fi; }
meter() { if [ "$T" = host ]; then cp "$1" "$2" && chmod 644 "$2"; else docker cp "$1" "$T:$2" >/dev/null; fi; }
nombre() { if [ "$T" = host ]; then echo "this machine"; else echo "container '$T'"; fi; }

# Identify Jellyfin or Emby by its web directory
detectar() {
  local d; WEB=""
  for d in ${NEBULA_WEB:-} $WEBS; do
    if x test -f "$d/index.html" >/dev/null 2>&1; then WEB="$d"; break; fi
  done
  [ -n "$WEB" ] || return 1
  case "$WEB" in
    *dashboard-ui*) SERVIDOR=emby;     JS=nebula-emby-home.js; JS_SRC="emby/nebula-emby-home.js"; CSS_SRC="emby/nebula-emby.css"; PRE="/emby"; KEY="${EMBY_API_KEY:-${JELLYFIN_API_KEY:-}}" ;;
    *)              SERVIDOR=jellyfin; JS=nebula-home.js;      JS_SRC="nebula-home.js";            CSS_SRC="nebula.css";            PRE="";      KEY="${JELLYFIN_API_KEY:-${EMBY_API_KEY:-}}" ;;
  esac
  [ -n "${JELLYFIN_API_KEY:-}" ] && [ -n "${EMBY_API_KEY:-}" ] && { [ $SERVIDOR = emby ] && KEY="$EMBY_API_KEY" || KEY="$JELLYFIN_API_KEY"; }
  return 0
}

carrusel() {
  local TMP L R V; TMP="$(mktemp)"
  if x grep -q 'aurora-home.js' "$WEB/index.html" 2>/dev/null; then   # Leftovers from the previous version (Aurora Glass)
    x sed -i 's#<script defer src="aurora-home.js?v=[^"]*"></script>##' "$WEB/index.html"; x rm -f "$WEB/aurora-home.js"
  fi
  curl -fsSL "$REPO/$JS_SRC" -o "$TMP" || { echo "  ✗ Could not download the carousel. Check your internet connection."; rm -f "$TMP"; return 1; }
  L=$(md5sum < "$TMP" | cut -c1-32)
  R=$(x md5sum "$WEB/$JS" 2>/dev/null | cut -c1-32)
  [ "$L" != "$R" ] && meter "$TMP" "$WEB/$JS" && echo "  ✓ Copied the carousel script"
  rm -f "$TMP"
  V=${L:0:8}
  if ! x grep -q "$JS?v=$V" "$WEB/index.html"; then
    x sed -i -e "s#<script defer src=\"$JS?v=[^\"]*\"></script>##" \
      -e "s#</body>#<script defer src=\"$JS?v=$V\"></script></body>#" "$WEB/index.html" && echo "  ✓ Added the carousel to the web client"
  fi
}

# Internal port: with host networking, port 8096 may belong to another server (e.g. Jellyfin alongside Emby)
puerto() {
  local p info
  for p in ${SERVER_PORT:-} 8096 8097 8920; do
    info=$(x curl -fs -m 4 "http://localhost:$p/System/Info/Public" 2>/dev/null) || continue
    if [ "$SERVIDOR" = jellyfin ]; then printf '%s' "$info" | grep -q '"ProductName":"Jellyfin' && { echo "$p"; return; }
    else printf '%s' "$info" | grep -q 'Jellyfin' || { echo "$p"; return; }; fi
  done
}

tema_css() {
  [ -n "$KEY" ] || return 0
  local P H U B IMP o NB NL='\n'
  P=$(puerto); [ -n "$P" ] || { echo "  · Could not find the port for $SERVIDOR (use SERVER_PORT=)"; return 0; }
  H="Authorization: MediaBrowser Token=\"$KEY\""
  U="http://localhost:$P$PRE/System/Configuration/branding"
  B=$(x curl -fs -H "$H" -H "X-Emby-Token: $KEY" "$U") || { echo "  · Could not read the configuration. Check the API key."; return 0; }
  printf '%s' "$B" | grep -qiE 'nebula|aurora' && return 0     # Leave the configuration alone if the theme is already installed
  IMP="@import url('$CDN/$CSS_SRC');"
  if [ "$SERVIDOR" = jellyfin ]; then
    for o in $(printf '%s' "${NEBULA_OPTIONS:-}" | tr ',' ' '); do IMP="$IMP$NL@import url('$CDN/opciones/${o%.css}.css');"; done
  fi
  NB=$(printf '%s' "$B" | sed 's#"CustomCss":null#"CustomCss":""#' | \
       IMP="$IMP$NL" awk '{ i = index($0, "\"CustomCss\":\""); if (i) $0 = substr($0, 1, i + 12) ENVIRON["IMP"] substr($0, i + 13); print }')
  printf '%s' "$NB" | xi curl -fs -o /dev/null -X POST -H "$H" -H "X-Emby-Token: $KEY" -H 'Content-Type: application/json' \
    --data-binary @- "$U" && echo "  ✓ Added the theme to Custom CSS"
}

quitar() {
  local j
  for j in nebula-home.js nebula-emby-home.js aurora-home.js; do
    x sed -i "s#<script defer src=\"$j?v=[^\"]*\"></script>##" "$WEB/index.html"
    x rm -f "$WEB/$j"
  done
  echo "  ✓ Removed the carousel from $SERVIDOR ($(nombre))"
}

# Targets: running containers with Jellyfin/Emby, plus the host if either is installed there
destinos() {
  case "$ARG" in
    host) echo host ;;
    auto)
      if [ "$HAY_DOCKER" = 1 ]; then
        docker ps --format '{{.Names}}' | while read -r c; do
          [ "$c" = nebula ] && continue
          T="$c"; detectar >/dev/null 2>&1 && echo "$c"
        done
      fi
      if [ ! -f /.dockerenv ]; then T=host; detectar >/dev/null 2>&1 && echo host; fi ;;
    *) echo "$ARG" ;;
  esac
}

una_pasada() {
  local n=0
  for T in $(destinos); do
    if [ "$T" != host ] && ! docker inspect -f '{{.State.Running}}' "$T" 2>/dev/null | grep -q true; then
      echo "Container '$T' is not running"; continue
    fi
    detectar || { echo "Could not find Jellyfin or Emby (target: $(nombre); set NEBULA_WEB=/path/to/web)"; continue; }
    n=$((n + 1))
    if [ "$MODO" = "--uninstall" ]; then quitar; continue; fi
    echo "▶ $SERVIDOR ($(nombre))"
    carrusel; tema_css
  done
  [ "$n" -gt 0 ] || echo "No Jellyfin or Emby installations found on this machine."
  [ "$n" -gt 0 ]
}

if [ "$MODO" = "--watch" ]; then
  echo "Nebula is checking every ${INTERVAL:-600}s ($ARG)"
  while :; do una_pasada >/dev/null 2>&1 || true; sleep "${INTERVAL:-600}"; done
fi

una_pasada; OK=$?

if [ "$MODO" = "--uninstall" ]; then
  crontab -l 2>/dev/null | grep -vE "nebula-jellyfin|aurora-glass" | crontab - 2>/dev/null
  rm -f /etc/cron.d/nebula 2>/dev/null
  echo "Done. Refresh the web client with Ctrl+F5. If you want to remove Custom CSS, do so manually."; exit 0
fi

if [ "$MODO" = "--cron" ] && [ $OK = 0 ]; then
  mkdir -p "$DIR" && curl -fsSL "$REPO/install/inject-docker.sh" -o "$DIR/inject-docker.sh" && chmod +x "$DIR/inject-docker.sh"
  LINEA="*/10 * * * * $DIR/inject-docker.sh $ARG >/dev/null 2>&1 # nebula-jellyfin $ARG"
  ( crontab -l 2>/dev/null | grep -v "nebula-jellyfin" | grep -v "aurora-glass"; echo "$LINEA" ) | crontab - && echo "Scheduled to run every 10 minutes"
fi
[ $OK = 0 ] && echo "Done. Refresh the web client with Ctrl+F5."
exit $OK
