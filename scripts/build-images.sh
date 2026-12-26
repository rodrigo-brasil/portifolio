#!/usr/bin/env bash
# Regenerates src/assets/img/*.webp. Needs ImageMagick with WebP support.
#   npm run images           everything
#   npm run images -- photo  only the photo
set -euo pipefail
cd "$(dirname "$0")/.."

out=src/assets/img
mkdir -p "$out"

# To change the photo, replace the source file and set the crop (6:7, width x height + left + top).
# The bottom 15% of the crop is hidden behind the text on the page, so leave room under the chin.
photo=src/assets/photo.jpg
photo_crop=720x840+0+40

for width in 320 640; do
  convert "$photo" -crop "$photo_crop" +repage \
    -resize "${width}x$((width * 7 / 6))!" -strip -quality 78 "$out/photo-$width.webp"
done
[ "${1:-}" = photo ] && exit

# The original screenshots were removed from the tree after conversion, so they come from the git history.
originals=7e04356

# screenshot <name> <original file> <5:3 crop>
screenshot() {
  for width in 180 360; do
    git show "$originals:src/assets/$2" | convert - -crop "$3" +repage \
      -resize "${width}x$((width * 3 / 5))!" -strip -quality 75 "$out/$1-$width.webp"
  done
}

screenshot ecommerce ecommerce.png 1369x821+0+0

# These two were redone in 2026, so their screenshots are in the tree, already 5:3.
for width in 180 360; do
  size="${width}x$((width * 3 / 5))!"
  convert src/assets/campo-minado.webp -resize "$size" -strip -quality 80 "$out/minesweeper-$width.webp"
  convert src/assets/controle-despesas.webp -resize "$size" -strip -quality 80 "$out/expenses-$width.webp"
done
