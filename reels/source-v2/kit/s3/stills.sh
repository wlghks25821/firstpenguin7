rm -f s3/s_*.jpg; n=0; for g in "$@"; do n=$((n+1)); node s3/render.js still $g > s3/o$n 2>&1 & done; wait; grep -h -A3 Error s3/o? | head -12; v/bin/python s3/sheet.py
