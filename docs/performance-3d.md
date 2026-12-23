# Mobile loading and 3D gallery performance

| Lab measurement | Before | After |
| --- | ---: | ---: |
| Public homepage transfer | 1,852,306 bytes | 796,486 bytes |
| Local LCP with throttling applied during loading | 5.999 s, 5.915 to 6.113 | 3.300 s, 3.293 to 3.498 |
| Local LCP with simulated throttling | 1.956 s, 1.955 to 1.980 | 2.558 s, 2.550 to 2.580 |
| Public LCP with simulated throttling | 2.892 s, 2.860 to 2.964 | 2.557 s, 2.556 to 2.607 |
| Gallery turn on four CPU cores, SwiftShader | 133.05 ms, 132.20 to 133.15 | 84.30 ms, 83.80 to 84.60 |
| Gallery turn on an RTX 4050 laptop GPU | 33.30 ms, 33.30 to 33.40 | 33.25 ms, 33.15 to 33.55 |

These are medians of three runs per version on 23 December 2026, with the minimum and maximum times. The comparison covers commits `f68261e` and `b3f8867`. Each browser used a 412 by 823 mobile viewport at 1.75 device pixel ratio on Linux with Headless Chrome 156. There was no physical phone test. No first-party field data was available and the PageSpeed Insights request returned HTTP 429.

## Cold navigation

Lighthouse 12.8.2 opened the homepage in a fresh browser for each run. The public target was [sonafi.vercel.app](https://sonafi.vercel.app/). The page opened signed out with normal motion, no consent prompt, no experiment selected and no interaction. The largest contentful paint (LCP) element was the immune cell illustration in all 18 reports.

The public page requested 15 resources instead of 18. Three hidden portraits previously transferred about 385 kB before anyone selected a story. They now load on demand. The cutaway shrank from about 170 to 114 kB, and compact viewers requested a 252 kB texture in place of the 866 kB texture. Total transfer fell 57%. The three public totals ranged from 1,852,301 to 1,852,361 bytes before and 796,468 to 796,499 bytes after.

For the local comparison, serve each production build over HTTPS, pin the browser and Lighthouse to the same four cores and alternate run order. Run the performance category with 4x CPU slowdown. Use `--throttling-method=devtools` for 562.5 ms request latency, 1,474.56 Kbps download and 675 Kbps upload during loading. Repeat with `--throttling-method=simulate` for the 150 ms RTT and 1,638.4 Kbps simulation. Both sets used the Vulkan graphics backend.

With throttling applied during loading, the median image request finished at 5.940 s before and 3.249 s after. Median total blocking time fell from 1,798 ms to 1,346 ms. Blocking time remains high on this setup.

The local simulation estimated a slower LCP after the change. Its underlying unthrottled traces recorded the first and largest paint together in every run, with median LCP rising from 272 to 324 ms. The renderer request began after that paint in all six traces. These runs do not isolate the reason for the simulation difference. Lighthouse warned about slow host CPUs in five of six local simulations and three of six applied runs. The public simulations ran without CPU affinity and the median host benchmark rose from 1,198 to 1,874.5. Treat the public timing change as directional.

## Splitting cell setup into shorter tasks

In the three traces behind the 1,346 ms result, the longest main-thread tasks lasted 459, 486 and 460 ms. Each ran after the compact texture arrived and before the first 3D draw. A separate CPU profile attributed about 255 ms of a 519 ms task to building the cell interior and 187 ms to the outer model. The renderer now gives the browser a chance to handle input between batches of geometry work once 12 ms have elapsed. A single operation such as computing normals can still take longer.

On 23 December 2026, eight fresh pairs compared `9d9b169` with this change using the local applied throttling settings above. Each pair alternated which build ran first. The table gives medians and ranges. All 16 navigations requested 15 resources and painted the same cell image for LCP.

| Cold navigation | Before | After |
| --- | ---: | ---: |
| Total blocking time | 1,280 ms, 1,200 to 1,878 | 885 ms, 796 to 1,351 |
| Longest task between texture download and first draw | 479 ms, 429 to 688 | 70 ms, 58 to 116 |
| Navigation to end of the first draw task | 6.815 s, 6.658 to 7.324 | 6.917 s, 6.752 to 7.792 |
| LCP | 3.343 s, 3.260 to 3.569 | 3.293 s, 3.272 to 3.537 |

Eight additional pairs measured the first usable 3D interaction under the same conditions. A test script sent a synthetic `+` key as soon as the homepage canvas became focusable and ready. It timed the first WebGL draw submission with the requested 1.16 scale. All 16 keys worked. Median time from navigation to that draw rose from 6.827 s to 6.916 s. Six pairs took longer, with a median paired change of +147 ms across all eight pairs and a range from 255 ms faster to 773 ms slower. Once ready, the median key-to-draw time was 13.4 ms before and 13.2 ms after.

We kept the change because blocking time fell in every cold pair, by 31% across the medians, while the first usable zoom came 89 ms later across the medians. The first draw task still took a median 426 ms. Lighthouse flagged slow host CPUs on 13 of 16 cold runs and all 16 interaction runs. These local tests measure main-thread work and draw submission. They cannot establish presentation time on a phone or a GPU speedup.

For the [close and reopen check](../scripts/check-gallery-loading.js), open the local build in the browser setup below and run `agent-browser eval --stdin < scripts/check-gallery-loading.js`. The check closes a loading cell, reopens the gallery on dialog removal and selects DNA before waiting for cleanup. Across three local and three offline repetitions, only DNA became ready. The old cell submitted zero draws and released its context. Turning and zooming changed the paused DNA pixels, and reset restored the original frame. The offline copy made zero HTTP requests. Both builds also showed stills with WebGL disabled and after forced context loss.

## First input during cell setup

On `300e3f2`, a 64 px drag that started on the loading cell and ended after the first draw selected Céline in three of three attempts. The canvas was hidden until the draw, so the carousel captured the press. The canvas now accepts input over the still once WebGL is available and the handlers are attached. A drag that starts earlier, during the initial download, still follows the original carousel behavior.

The [loading check](../scripts/check-gallery-loading.js) now tests the center of the loading cell, sends zoom and turn keys, then closes the gallery. The first DNA frame after reopening must match its reset frame byte for byte. To check the cell itself, use reduced motion, focus the loading canvas and press `=` and `ArrowRight` once each. The first draw should show a scale of 1.16 and a rotation of 0.24 radians. Switching to another model before that draw should leave it at scale 1 and rotation 0.

The touch checks used Chromium touch emulation on the local build and the offline file. The test paused setup at the first yield to make the gestures repeatable. A horizontal swipe on the cell turned it, a swipe starting on the headline advanced one story and a vertical swipe on the cell scrolled the page. The timing runs below used normal setup without this pause.

To check capture during WebGL failure, trigger `WEBGL_lose_context` on the first move of a 60 px drag over the loading cell. Count moves delivered to the canvas after `webglcontextlost`. Hiding the canvas alone left 10 such moves locally and 11 offline. Explicitly releasing capture reduced both counts to zero. Lifting the finger left the cell selected. A fresh vertical gesture over the still scrolled 223 px in each run. A separate horizontal swipe from the same point selected Céline once.

Eight alternating pairs on 23 December 2026 compared `300e3f2` with the input fix under the local applied throttling settings above. In the same interaction traces, the first draw task finished at a median 7.297 s before and 7.300 s after. The probe sent `+` when the canvas became keyboard accessible at 7.321 s and 7.324 s. The first draw submission showing the zoom arrived at 7.336 s and 7.338 s. All 16 keys worked. Median key-to-draw time was 15.1 ms and 16.6 ms. Paired changes in time to the zoomed draw ranged from 1,065 ms faster to 455 ms slower. The timing probe measures the first zoom after readiness. The gesture checks above cover input during setup.

Eight separate cold pairs gave median total blocking times of 1,204 ms before and 1,188 ms after, with ranges of 1,076 to 1,866 ms and 1,108 to 2,715 ms. The median paired change was +12 ms. The first draw task finished at 7.372 s and 7.483 s in these runs. Four more cold pairs compared the build before batching, `9d9b169`, with the input fix. Blocking time fell in all four, from a median 1,724 ms to 1,232 ms. The longest setup task fell from 670 ms to 106 ms. Lighthouse flagged a slow host CPU throughout. These results support the original batching gain. They do not establish a speedup from the input fix.

## Homepage rendering behind the gallery

On `054ed84`, the homepage cell already stopped rotating behind the gallery. Opening it still restored the homepage canvas from 490 to 700 pixels wide and drew one frame in each of three local and three offline runs. Resizing the viewport while the gallery rotated caused another frame. When homepage setup finished behind the rotating gallery, the cell drew two frames. Each cutaway frame submitted five WebGL draw calls.

The homepage now keeps its drawing buffer while the gallery is open. The same checks recorded zero covered homepage draws, including during resize and late setup. The gallery continued rotating. Closing resumed the visible cell only when rotation was enabled. Manual pause and reduced motion both held. These are Chromium SwiftShader draw counts on four CPU cores at 412 by 823, with a device pixel ratio of 1.75. They do not measure hardware GPU time.

Run [the coverage check](../scripts/check-gallery-coverage.js) with `agent-browser eval --stdin < scripts/check-gallery-coverage.js` on a fresh local homepage with normal motion. It counts WebGL clears on each canvas, closes the gallery with and without pausing, then opens the gallery from Our science with the homepage cell offscreen. It compares the first frame back with the selected paused frame.

Separate checks used a 0.24 radian turn and 1.16 zoom at mobile, tablet and desktop widths and in the offline mobile copy. Across 12 closes, the homepage submitted zero draws from close until it returned to view. All four paused reference frames matched byte for byte. Pausing in the gallery restored the same pose at full detail on return, including a change from 490 to 700 pixels on mobile. With motion enabled, rotation resumed on return. The offline copy made zero HTTP requests.

## Selecting a science topic before the first draw

On `8034a8a`, choosing Immunology or Vaccines before setup finished changed the still and label, but the first WebGL frame showed DNA. The viewer now reads the latest choice when it mounts. It draws that pose before rotation starts. Subsequent choices still animate when motion is enabled.

Run `agent-browser eval --stdin < scripts/check-science-selection.js` after the homepage cell is ready at 412 by 520 with motion enabled. This shorter viewport keeps the study outside the 120 px preload margin. The check selects Immunology before scrolling and Vaccines during setup. It reads the first WebGL draw's pose weights. They changed from DNA `[1, 0, 0]` to antibody `[0, 0, 1]`.

At 412 by 823, separate checks switched topics twice in both orders during setup. The first frame matched the final topic's reference pixels in all eight runs across the local build and offline file with normal and reduced motion. The animation clock advanced after the first draw only with normal motion.

## 3D interaction

Pause rotation, open the cell gallery and reset with Home. Warm up with four left turns. For each of ten right turns and ten left turns, measure from dispatching a synthetic arrow key to the second animation frame callback. Use each run's median. This measures frame scheduling under load. It does not measure input delay on a phone, INP or when the display presented a frame.

The four-core SwiftShader comparison used offline copies in the same browser per pair, reversing the order for the middle pair. The accelerated comparison used the public page. Both kept the cell at 628 by 628 pixels. Drawing small spheres as shaded points reduced the work per turn. The four-core test took 37% less time. There was no meaningful change on the RTX 4050.

A separate four-core test isolated adaptive resolution by comparing `ecb04c1` with `b3f8867`. After 12 warmup draws, 30 intervals between rotating cell draw submissions had a median of 82.70 ms before and 54.30 ms after across three runs. The run medians ranged from 82.65 to 83.15 ms before and 54.25 to 54.35 ms after. The homepage cell dropped from 700 to 490 pixels wide during slow rotation and returned to 700 on pause.

## Checking detail after a model switch

Run [the gallery check](../scripts/check-gallery.js) from the repository root with Agent Browser 0.27.0 on Linux. Choose four available slow cores and a fresh browser session using SwiftShader. The command below uses the CPU IDs from the test machine.

~~~sh
export AGENT_BROWSER_SESSION=gallery-check
taskset -c 12-15 agent-browser open about:blank
agent-browser set viewport 412 823 1.75
agent-browser open https://sonafi.vercel.app/
agent-browser eval --stdin < scripts/check-gallery.js
agent-browser close
~~~

The check saves a fresh paused frame for each model. It starts the cell rotating and waits for reduced resolution. If the device stays at full resolution, the check times out and cannot verify the transition. The check switches to DNA while the cell is at reduced resolution, pauses, then visits the antibody and the cell. It checks drawing buffer dimensions before Home and compares every color and alpha byte at the same pose after Home.

The rotating cell reached 440 pixels wide. Paused DNA and antibody each used 709 pixels and the cell used 628. All three matched their reference frames with zero differing pixels on the production build, public site and offline copy. Separate checks covered pausing the reduced cell directly, enabling reduced motion mid-rotation and switching again while paused. Forcing WebGL context loss restored the still illustration. The offline copy also opened a portrait and separated the cell layers with no HTTP requests.
