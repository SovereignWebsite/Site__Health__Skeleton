# HS-6 response · two entry points

Read against dev bb43342. Use Python 3.10+ in this folder. Run `python3 build.py` or `python3 build.py /path/to/cache` (flat cache with names from assets.json). It verifies every external asset by SHA-256 before embedding. Requires internet on cache miss. Use a modern WebGL browser with import maps and DecompressionStream. The HTML fragments in the source folder are build inputs. Do not deploy them or the generated files as production pages.

1. Open Health-Hub.html. Try Digital Me, switch between five regions and three dates, open the corresponding model and return using Digital Me. Shape and size are display presets. No real records or cross-site data. Use the live links for actual check-ups.
2. Follow Build your own from Ankle or open Health-Platform.html. Select any of ten starting points, toggle setup and ongoing operation and download the text brief. It contains preset commercial scope only. The enquiry route is separate. No data is sent on download.
3. Run `python3 test_review.py` with Playwright and Chromium installed. Optional CHROMIUM environment variable for a browser executable. This checks both outputs offline, the template picker, exported scope, sample journal, shoulder, reduced motion and walking playback.

Both pages contain the same code and differ by initial route. The two real domains need separate packaging by their keepers. The shared bar here is a mockup. Keep Simulation local until verified. Pass only public model identifiers to Platform. No user observations, sign-in state or Drive identifiers belong in links. The promotional panel from #10 is replaced with a footer link. Shoulder is a reference view with a fixed scapula relative to the trunk. No independent scapulothoracic motion or clinical measurements. No validation on physical iPads yet.

For the keeper, please build and archive the two generated files in the public asset vault after review. Generated HTML and screenshots are excluded from Git. SHA-256 from the local build with pinned dependencies follows.

```
12cb56895cc0bd08e26aadb5ae4e61efd19e753f692c628d9410421ceabe0059  Health-Hub.html
566d7262ccb110526c42efdecfd3d43fe211a2579548ea6198573f74e85dd18e  Health-Platform.html
```
