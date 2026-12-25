#!/bin/bash
# Makes the pictures and the tree of the scene again: bake.sh [samples per pixel, 4096] [folder with the tree models]
# "bake.sh 0" only packs the raw layers of the last bake. The tree is packed only when the folder is given.
set -e; cd "$(dirname "$0")"; raw=../../tools/raw${WIDE:+/wide}; out=..${WIDE:+/wide}; n=${1:-4096}; mkdir -p $raw $out
if [ "$n" != 0 ]; then node place.mjs; clang++ -std=c++17 -O3 -ffast-math -fobjc-arc -framework Metal -framework Foundation bake.mm -o bake; ./bake $raw "$n" | tail -1; if [ -z "$WIDE" ]; then mkdir -p $raw/behind; BEHIND=1 ./bake $raw/behind "$n" | tail -1; fi; fi
node pack.mjs $raw $out 80
[ -n "$WIDE" ] || node pack2.mjs $raw $raw/behind $out # what a turned view shows behind the near things
[ -n "$WIDE" ] || node -e "const fs=require('fs'),f='../src/look.js',s=fs.readFileSync('../scale.json','utf8').trim();fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/const SCALE=\[.*?\];/,'const SCALE='+JSON.stringify(JSON.parse(s))+';'))"
if [ -n "$2" ]; then node tree.mjs "$2" 23; fi
# WIDE=1 bake.sh ...: the same room with more at both sides goes to ../wide, for a page that is all scene. The usual pictures stay as they are
