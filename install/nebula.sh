#!/bin/bash
# Nebula — carousel installer for Jellyfin and Emby. The command below uses the upstream files.
# For the local English carousel, see README.md.
#
#   curl -fsSL https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main/install/nebula.sh | bash
#
# Automatically finds all Jellyfin and Emby installations on the machine:
#   · In Docker (Unraid, Docker, Compose, Portainer, Synology, Docker inside an LXC container, etc.):
#     creates a small "nebula" container to install the carousel and restore it after updates and restarts.
#   · On the host (Proxmox LXC, Debian, Ubuntu, etc.): installs the carousel and schedules a check every 10 minutes.
#
# Uninstall:  curl -fsSL https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main/install/nebula.sh | bash -s -- --uninstall
# Optional:   Put JELLYFIN_API_KEY=… / EMBY_API_KEY=… before "bash" to install the theme automatically as well.
set -u
REPO="https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main"
INYECTOR="${NEBULA_INYECTOR:-$REPO/install/inject-docker.sh}"
MODO="${1:-}"

if [ "$(id -u)" != 0 ]; then
  echo "Root privileges are required. Run the command again with sudo before bash:"
  if [ "$MODO" = "--uninstall" ]; then
    echo "  curl -fsSL $REPO/install/nebula.sh | sudo bash -s -- --uninstall"
  else
    echo "  curl -fsSL $REPO/install/nebula.sh | sudo bash"
  fi
  exit 1
fi
command -v curl >/dev/null || { echo "curl is missing. Install it (for example, apt install curl) and try again."; exit 1; }

echo "✨ Nebula — looking for Jellyfin and Emby…"
HAY_DOCKER=0; command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1 && HAY_DOCKER=1
EN_DOCKER=""
if [ "$HAY_DOCKER" = 1 ]; then
  for c in $(docker ps --format '{{.Names}}'); do
    case "$c" in nebula|nebula-emby) continue ;; esac
    docker exec "$c" sh -c 'for d in /jellyfin/jellyfin-web /usr/share/jellyfin/web /usr/lib/jellyfin/bin/jellyfin-web /app/emby/system/dashboard-ui /app/emby/dashboard-ui /opt/emby-server/system/dashboard-ui /system/dashboard-ui; do [ -f "$d/index.html" ] && exit 0; done; exit 1' >/dev/null 2>&1 \
      && EN_DOCKER="$EN_DOCKER $c"
  done
fi

# ---------- uninstall ----------
if [ "$MODO" = "--uninstall" ]; then
  [ "$HAY_DOCKER" = 1 ] && docker rm -f nebula nebula-emby >/dev/null 2>&1 && echo "  ✓ Removed the nebula container"
  rm -f /etc/cron.d/nebula /usr/local/bin/nebula-inject
  curl -fsSL "$INYECTOR" | bash -s -- auto --uninstall
  exit 0
fi

# ---------- Docker: watcher container ----------
if [ -n "$EN_DOCKER" ]; then
  echo "  Found in Docker:$EN_DOCKER"
  docker rm -f nebula nebula-emby >/dev/null 2>&1          # Remove any previous version
  docker run -d --name nebula --restart unless-stopped \
    -v /var/run/docker.sock:/var/run/docker.sock \
    -e JELLYFIN_API_KEY="${JELLYFIN_API_KEY:-}" -e EMBY_API_KEY="${EMBY_API_KEY:-}" -e NEBULA_OPTIONS="${NEBULA_OPTIONS:-}" \
    docker:cli sh -c "apk add -q --no-cache bash curl && curl -fsSL $INYECTOR | bash -s -- auto --watch" >/dev/null \
    || { echo "  ✗ Could not create the nebula container"; exit 1; }
  echo "  ✓ Created the nebula container (it restores the carousel after updates and restarts)"
  # Run the first pass without waiting for the container to start
  curl -fsSL "$INYECTOR" | bash -s -- auto | sed 's/^/  /'
fi

# ---------- native installation ----------
NATIVO=0
for d in /usr/share/jellyfin/web /usr/lib/jellyfin/bin/jellyfin-web /opt/emby-server/system/dashboard-ui /usr/lib/emby-server/system/dashboard-ui /var/lib/emby/dashboard-ui; do
  [ -f "$d/index.html" ] && NATIVO=1
done
if [ "$NATIVO" = 1 ]; then
  echo "  Found a native installation"
  curl -fsSL "$INYECTOR" -o /usr/local/bin/nebula-inject && chmod +x /usr/local/bin/nebula-inject
  /usr/local/bin/nebula-inject host | sed 's/^/  /'
  {
    echo "# Nebula: restores the carousel after Jellyfin/Emby updates"
    [ -n "${JELLYFIN_API_KEY:-}" ] && echo "JELLYFIN_API_KEY=$JELLYFIN_API_KEY"
    [ -n "${EMBY_API_KEY:-}" ] && echo "EMBY_API_KEY=$EMBY_API_KEY"
    [ -n "${NEBULA_OPTIONS:-}" ] && echo "NEBULA_OPTIONS=$NEBULA_OPTIONS"
    echo "*/10 * * * * root /usr/local/bin/nebula-inject host >/dev/null 2>&1"
  } > /etc/cron.d/nebula
  chmod 644 /etc/cron.d/nebula
  echo "  ✓ Nebula will check every 10 minutes and restore the carousel if needed"
fi

if [ -z "$EN_DOCKER" ] && [ "$NATIVO" = 0 ]; then
  echo
  echo "No Jellyfin or Emby installations found on this machine."
  echo "  · Proxmox: run the command inside the LXC container or virtual machine that runs Jellyfin/Emby,"
  echo "    not on the Proxmox host. For LXC, use the Console button."
  echo "  · Docker: make sure the Jellyfin/Emby container is running."
  exit 1
fi

echo
echo "🎉 Done! Open Jellyfin/Emby and refresh with Ctrl+F5 to see the carousel."
echo "   Still need the theme? See the installation guide at https://github.com/nemesbak/jellyfin-nebula"
