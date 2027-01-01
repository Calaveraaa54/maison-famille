#!/usr/bin/env bash
# Prépare la lecture automatique des photos : modèle libre Qwen3-VL (licence Apache 2.0) et moteur llama.cpp (licence MIT).
# Tout tourne sur la machine du robot. En cas de souci, le robot continue sans lire les photos.
set -eu
D="$HOME/lecture-photos"; mkdir -p "$D"; cd "$D"; H=https://huggingface.co/Qwen/Qwen3-VL-4B-Instruct-GGUF/resolve/main
prendre() { [ -f "$1" ] && echo "$3  $1" | sha256sum -c --quiet && return 0; curl -fsSL --retry 3 -o "$1.tmp" "$2" && echo "$3  $1.tmp" | sha256sum -c --quiet && mv "$1.tmp" "$1"; }
prendre m.gguf "$H/Qwen3VL-4B-Instruct-Q4_K_M.gguf" 66358cb18bb6b3b1b6675aa412c7a88ef01d228f481184d13668e5201c730a0a
prendre mm.gguf "$H/mmproj-Qwen3VL-4B-Instruct-Q8_0.gguf" 30ba2c7dd3127a4561b6cba9d13d0f711c91bdb38742e2f56d73c8cb596bd06d
if [ ! -d bin ]; then curl -fsSL --retry 3 -o l.tgz https://github.com/ggml-org/llama.cpp/releases/download/b13805/llama-b13805-bin-ubuntu-x64.tar.gz; mkdir bin.tmp; tar xzf l.tgz -C bin.tmp; mv bin.tmp bin; rm l.tgz; fi
S=$(find "$D/bin" -name llama-server -type f | head -1); export LD_LIBRARY_PATH="$(dirname "$S")"
nohup "$S" -m m.gguf --mmproj mm.gguf --host 127.0.0.1 --port 8099 -c 4096 -np 1 -t "$(nproc)" > serveur.log 2>&1 &
for i in $(seq 60); do curl -fs http://127.0.0.1:8099/health > /dev/null 2>&1 && { echo "Lecture des photos prête"; exit 0; }; sleep 2; done
tail -20 serveur.log; exit 1
