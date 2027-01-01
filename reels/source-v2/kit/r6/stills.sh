rm -f r6/s_*.jpg; n=0; for g in "$@"; do n=$((n+1)); node r6/render.js still $g > r6/o$n 2>&1 & done; wait; grep -h -A3 Error r6/o? | head -12; v/bin/python r6/sheet.py
