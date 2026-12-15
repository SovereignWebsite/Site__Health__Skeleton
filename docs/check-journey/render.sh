set -eu
python build.py
python capture.py
python movie.py
ffmpeg -loglevel error -y -i Wellness-Journey.mp4 -filter_complex "fps=8,scale=680:460:flags=lanczos,split[x][y];[x]palettegen=stats_mode=diff[p];[y][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" -loop 0 Wellness-Journey.gif
