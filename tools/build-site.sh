#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p _site
cp Play.html _site/index.html
cp Play.html *.css *.js _site/
cp -R assets vendor _site/
find _site -name '.DS_Store' -delete
