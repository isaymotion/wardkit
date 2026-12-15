#!/bin/sh
# Mimic isaymotion.github.io locally: Ward Kit at /wardkit/, MHact at /MHact/ (needed for inline pocket cards).
# Usage: sh serve_origin.sh /path/to/wardkit /path/to/mhact
set -e
rm -rf /tmp/origin && mkdir -p /tmp/origin
cp -r "$1" /tmp/origin/wardkit && cp -r "$2" /tmp/origin/MHact
rm -rf /tmp/origin/wardkit/.git /tmp/origin/MHact/.git
cd /tmp/origin && nohup python3 -m http.server 8765 >/dev/null 2>&1 &
sleep 1; echo "Serving http://localhost:8765/wardkit/"
