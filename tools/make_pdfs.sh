#!/bin/bash
# Run from anywhere. Needs python3 + PyYAML, pandoc, xelatex (TeX Live), DejaVu fonts, Latin Modern Math.
# Validates the lessons, writes dist/content.json and the printable PDFs into out/.
set -e
cd "$(dirname "$0")/.."
python3 tools/build_content.py content dist
mkdir -p out
declare -A T=( [probability]="Probability Theory" [algorithms]="Design and Analysis of Algorithms" [ml]="Machine Learning" )
for s in probability algorithms ml; do
  sed -i "s/^title: .*/title: \"${T[$s]}: Study Guide\"/" dist/$s.md
  pandoc dist/$s.md -o "out/${T[$s]} Study Guide.pdf" --pdf-engine=xelatex --toc --toc-depth=1 \
    -V mainfont="DejaVu Serif" -V sansfont="DejaVu Sans" -V monofont="DejaVu Sans Mono" -V mathfont="Latin Modern Math" \
    -V geometry:margin=2cm -V fontsize=10pt -V colorlinks=true
done
pandoc tools/dist_plan.md -o "out/Study Plan.pdf" --pdf-engine=xelatex -V mainfont="DejaVu Serif" -V sansfont="DejaVu Sans" \
  -V monofont="DejaVu Sans Mono" -V mathfont="Latin Modern Math" -V geometry:margin=2cm -V fontsize=10pt
