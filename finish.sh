#!/usr/bin/env bash
# Encode frames + mix -> mp4, then QA.   bash finish.sh "Title Of Short"
set -e; T="${1:-short}"; F="out/${T// /-}.mp4"
# mix_final.wav comes from audio/mix.py: already -14 LUFS / about -2 dBTP, used as-is (no second loudness change)
[ -f mix_final.wav ] || { echo "mix_final.wav missing: run python3 audio/mix.py (after rewriting audio/timeline.py and music.py for this story, docs/audio.md)"; exit 1; }
ffmpeg -v error -y -i mix_final.wav -ar 48000 -ac 2 mix.wav
NF=$(ls frames/f*.jpg | wc -l); AD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 mix.wav)
python3 -c "import sys; sys.exit(0 if abs(float('$AD')-$NF/30)<=1.0 else 1)" || { echo "mix_final.wav is ${AD}s but the picture is $NF frames ($(python3 -c "print(round($NF/30,1))")s): audio/timeline.py and music.py were not rewritten for this story (docs/audio.md). Stopping."; exit 1; }
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$F"
echo "--- QA (empty = no black/frozen spans)"; ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ffmpeg -v error -y -i "$F" -vf "fps=2,scale=180:-1,tile=10x4" -frames:v 1 out/qa_sheet.jpg; echo "$F"
