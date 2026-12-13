#!/bin/bash
set -e
cd /root/workspace/makefun/roguelike-deck-20261213
rm -rf game_live
cp -r game game_live
V=$(date +%s%N | cut -c1-13)
find game_live -name '*.js' -o -name '*.html' | xargs sed -i "s/\.js'/\.js?v=$V'/g; s/\.js\"/\.js?v=$V\"/g"
echo "rebuilt v=$V"
