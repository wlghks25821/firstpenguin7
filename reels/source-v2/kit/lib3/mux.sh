# $1 dir $2 out: one fixed gain plus a peak limiter, so the silences stay silent
lim="alimiter=limit=0.80:attack=4:release=90:level=disabled"
m(){ ffmpeg -hide_banner -nostats -i $1/mix_bgm.wav -af "volume=$2dB,aresample=192000,$lim,aresample=48000,ebur128=framelog=quiet" -f null - 2>&1 | awk '/ I:/{v=$2}END{print v}'; }
G=0; for k in 1 2 3 4; do L=$(m $1 $G); G=$(python3 -c "print(round($G+(-14-($L))*1.1,2))"); done; echo "$1 gain $G"
ffmpeg -y -v error -f concat -i $1/parts.txt -i $1/mix_bgm.wav -af "volume=${G}dB,aresample=192000,$lim" -ar 48000 -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart "$2"
