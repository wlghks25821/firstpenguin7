rm -f r4/s_*.jpg; n=0; for g in "$@"; do n=$((n+1)); node r4/render.js still $g > r4/o$n 2>&1 & done; wait; grep -h -A3 Error r4/o? | head -12; v/bin/python r4/sheet.py
