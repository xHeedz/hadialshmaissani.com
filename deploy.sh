#!/usr/bin/env bash
# Builds the site, backs up the live copy on the server, then uploads site/.
# Files that exist only on the server (certs/, cv.pdf, portfolio.pdf, reports, audio) are never deleted.
# Usage: ./deploy.sh            (server defaults to root@hadialshmaissani.com)
#        DEPLOY_HOST=root@1.2.3.4 ./deploy.sh
set -euo pipefail

HOST="${DEPLOY_HOST:-root@hadialshmaissani.com}"
ROOT=/var/www/site
cd "$(dirname "$0")"

node src/build.mjs

if grep -l "[–—]" site/*.html; then
  echo "Dash found in the pages above. Fix it before deploying." >&2
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
echo "Backing up the live site to /var/www/site-backup-$STAMP"
ssh "$HOST" "cp -a $ROOT /var/www/site-backup-$STAMP && ls -dt /var/www/site-backup-* | tail -n +4 | xargs -r rm -rf"

rsync -avz --exclude '.DS_Store' site/ "$HOST:$ROOT/"

ssh "$HOST" "chown -R ubuntu:ubuntu $ROOT && chmod -R a+rX $ROOT"

echo "Live. To undo: ssh $HOST \"rsync -a --delete /var/www/site-backup-$STAMP/ $ROOT/\""
