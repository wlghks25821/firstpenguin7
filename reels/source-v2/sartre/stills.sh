rm -f r3/s_*.jpg; n=0; for g in "$@"; do n=$((n+1)); node r3/render.js still $g > r3/o$n 2>&1 & done; wait; grep -h -A3 Error r3/o? | head -12; v/bin/python r3/sheet.py
