#!/bin/sh
# Generates config.js from FEEDBACK_EMAIL (env var or .env) and zips the extension.
# config.js and .env are gitignored so the address stays out of the repo.
set -e
cd "$(dirname "$0")"
[ -f .env ] && . ./.env
: "${FEEDBACK_EMAIL:?set FEEDBACK_EMAIL (env var or .env file)}"
printf "const FEEDBACK_EMAIL = '%s';\n" "$FEEDBACK_EMAIL" > config.js
version=$(sed -n 's/.*"version": "\(.*\)".*/\1/p' manifest.json)
rm -f "../reorder-chrome-windows-$version.zip"
zip -X -r "../reorder-chrome-windows-$version.zip" manifest.json config.js matching.js background.js popup.html popup.js icons -x "*.DS_Store"
