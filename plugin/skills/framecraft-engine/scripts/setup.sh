#!/usr/bin/env sh
set -eu
LIB_DIR="${FRAMECRAFT_LIB:-$HOME/.framecraft/engine}"
[ -f "./bin/framecraft.mjs" ] && LIB_DIR="$(pwd)"
mkdir -p "$HOME/.framecraft/my-styles"
echo "LIB=$LIB_DIR"
