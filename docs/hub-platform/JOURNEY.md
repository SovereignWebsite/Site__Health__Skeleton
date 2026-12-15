# Digital Me to a configured Agile Cell

Dinis requested a continuous demonstration. Use the offline build in REVIEW.md, then run python3 capture.py followed by python3 movie.py in the same working directory. Requires Playwright Chromium and FFmpeg with libx264. The capture uses a 1280 × 980 viewport, reduced motion and deliberate slider steps. It clicks the left ankle on Digital Me, selects the study, follows Build your own and downloads a preset brief. The film adds camera movement, a cursor, captions and an editorial summary. The example practice is fictional. The toggles specify requested work only. No provisioning, consent, approval or patient access is performed.

Make the chat copy with the following command. Generated media belongs in the keeper's public asset vault after review.

```
ffmpeg -i Ankle-Journey.mp4 -filter_complex "fps=9,scale=640:432:flags=lanczos,split[x][y];[x]palettegen=stats_mode=diff[p];[y][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" -loop 0 Ankle-Journey.gif
```

## Check-up proposal for discussion

Dinis asked whether general wellbeing should be separate. The [template questionnaire](https://github.com/SovereignWebsite/Site__Template__Health-Check/blob/dev/site/api/latest/data/questions.json) has 18 general prompts in five sections. Recommend a first-class Check-up destination with a shareable route on Health. Keep a short entry point and a recent summary next to Digital Me. Let people open Check-up without selecting a joint. Ask about habits during a baseline visit, then offer confirmation or editing. Distinguish missing answers from explicit ones. Keep date and source when comparing an imported sleep duration with a self-report.

Metrics holds readings and documents. Digital Me provides regional exploration. Check-up collects general self-reports. The template stays a fictional demonstration and reusable source. A separately operated product or white label could have its own domain after reviewing sign-in and record continuity. No new production site, questionnaire or storage change is part of this PR.
