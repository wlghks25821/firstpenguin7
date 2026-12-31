rm -f r5/s_*.jpg; n=0; for g in "$@"; do n=$((n+1)); node r5/render.js still $g > r5/o$n 2>&1 & done; wait; grep -h -A3 Error r5/o? | head -12; v/bin/python r5/sheet.py
