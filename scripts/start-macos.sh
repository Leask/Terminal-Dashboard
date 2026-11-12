#!/bin/bash
set -euo pipefail

# Run in the logged-in user's LaunchAgent, with no root or login shell.
delay="${DASHBOARD_START_DELAY_SECONDS:-120}"
if [[ ! "$delay" =~ ^[0-9]+$ ]]; then
    printf '%s\n' 'DASHBOARD_START_DELAY_SECONDS must be an integer.' >&2
    exit 1
fi

printf '%s Waiting %s seconds before Dashboard startup.\n' \
    "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$delay"
sleep "$delay"

# Keep this launcher on the internal disk. Node opens the project on Betty;
# launchd's shell does not need to open a script on an external volume.
project_root="${DASHBOARD_PROJECT_DIR:-/Volumes/Betty/dashboard}"
exec /opt/homebrew/bin/node "$project_root/src/server.js"
