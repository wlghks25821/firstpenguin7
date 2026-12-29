rm -f h3/s_*.jpg; n=0; for g in "$@"; do n=$((n+1)); node h3/render.js still $g > h3/o$n 2>&1 & done; wait; grep -h -A3 Error h3/o? | head -12; v/bin/python h3/sheet.py
