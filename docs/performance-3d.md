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
