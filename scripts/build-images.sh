#!/usr/bin/env bash
# Regenerates src/assets/img/*.webp. Needs ImageMagick with WebP support.
# The study-project screenshots were removed from the tree after conversion,
# so their originals are read from the git history.
set -euo pipefail
cd "$(dirname "$0")/.."

out=src/assets/img
originals=7e04356
mkdir -p "$out"

# photo: head and shoulders only
for size in 192 384; do
  convert src/assets/img2.jpg -crop 720x720+0+70 +repage \
    -resize "${size}x${size}" -strip -quality 78 "$out/rodrigo-$size.webp"
done

# screenshot <name> <original file> <5:3 crop>
screenshot() {
  for width in 320 640; do
    git show "$originals:src/assets/$2" | convert - -crop "$3" +repage \
      -resize "${width}x$((width * 3 / 5))!" -strip -quality 76 "$out/$1-$width.webp"
  done
}

screenshot ecommerce ecommerce.png 1369x821+0+0
screenshot expenses financas.jpg 1151x691+104+72 # starts below the browser chrome
screenshot minesweeper campo_minado.png 1130x678+95+0
