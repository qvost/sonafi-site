# Performance evidence

Measured 28 November 2026 against a local production build at `http://localhost:4175/`.

| Signal | Evidence and scope | Before | After |
| --- | --- | --- | --- |
| LCP | Mobile lab, cold navigation, median of 3 | 2.636s, range 2.635-2.641s | 1.903s, range 1.789-2.045s |
| FCP | Same three navigations | 1.953s, range 1.952-1.953s | 1.355s, range 1.355-1.414s |
| Total blocking time | Same three navigations | 58ms, range 57-63ms | 7.5ms, range 7.5-13.5ms |
| Cumulative layout shift | Same three navigations | 0.000169 in all runs | 0 in all runs |
| Transferred page resources | Same navigation window; streamed video/lazy image eligibility affects transfer | 4,362,955 bytes median, range 3,245,093-4,874,277 | 169,141 bytes median, range 169,141-355,291 |
| Lighthouse performance score | Diagnostic score, same tool version | 94 in all runs | 99 in all runs |
| CrUX / real-user measurements | No first-party RUM; public PageSpeed Insights request returned HTTP 429 | Unavailable | Unavailable |

The measured median LCP improved about 28%. Median transferred resources fell about 96%. These are local synthetic results. They do not establish production Core Web Vitals or interaction latency for real users.

## Conditions

- Lighthouse 12.8.2 attached to Headless Chrome 156 on Linux.
- Public, unauthenticated homepage. No consent gate or experiment state.
- Mobile viewport 412x823, DPR 1.75.
- Simulated throttling: 4x CPU slowdown, RTT 150ms, throughput 1638.4 Kbps. Lighthouse's request model uses 562.5ms latency, 1474.56 Kbps download and 675 Kbps upload.
- Default Lighthouse navigation/storage reset, one run at a time, same browser and URL for both versions.
- Normal motion and default page entry state. No dialogs opened. The film was not requested in the redesigned page.
- Measurements use the production bundle, not Vite development mode.

## Measured cause and changes

The baseline report identifies the autoplay hero `VIDEO` as LCP. In the middle baseline run, its resource requests transferred over 4.4MB during the audit. About 53% of LCP was load delay and 29% render delay. The main entry JavaScript transferred about 129KB. The baseline also reported render-blocking CSS and a hero resource not discoverable in the initial document.

The redesign replaces the automatic video with a 29.2KB WebP still plus an optional, locally rendered cell scene. The film is mounted only when its dialog opens. Static page content is prerendered into HTML so text, links and the hero image are available before React runs. The regular local font is preloaded, and image dimensions reserve layout space.

The animation runtime is loaded when its region enters view. It pauses outside the viewport and when the tab is hidden, respects reduced motion, caps pixel density at 2 and bounds simulation catch-up to six fixed steps per frame. The dialog/search chunk loads only when opened. Offscreen photographs use native lazy loading.

Removing the opening preloader, previous motion framework and unused CSS build step reduced shipped code:

| Production asset | Before, raw / gzip | After, raw / gzip |
| --- | --- | --- |
| Entry JavaScript | 408.05KB / 128.72KB | 264.42KB / 81.70KB |
| CSS | 43.05KB / 9.70KB | 25.88KB / 6.04KB |
| Deferred artwork | Included in previous entry/hero behavior | 13.95KB / 6.06KB |
| Deferred dialog content | Included in previous entry | 6.32KB / 2.14KB |

The entry JavaScript is about 35% smaller before compression. The medium after run transferred roughly 82KB of entry JavaScript, 32KB of hero art, 29KB of font, 7KB of HTML and 6KB each of CSS and scene code. A later run also loaded the first lazy laboratory photo, explaining the 355KB maximum. The full 7.9MB film is still available on demand.

## Evidence files and reproduction

Raw reports from this session are `/tmp/sanofi-before-{1,2,3}.json` and `/tmp/sanofi-after-{1,2,3}.json`. They are temporary local artifacts. This document preserves the measurements and conditions.

```sh
npm run build
npm run preview -- --port 4175 --strictPort
# In a separate terminal, with a compatible Chrome debugging port:
npm exec --yes --package=lighthouse -- lighthouse http://localhost:4175/ \
  --port=38489 --only-categories=performance --output=json \
  --output-path=/tmp/sanofi-navigation.json --quiet
```

Repeat three times under equivalent conditions before comparing a new headline result. A local render is not a substitute for post-deployment field data. Physical-device battery use and long visits have not been measured.

## Final quality and interaction checks

The final production build passed strict TypeScript checking and prerendering. A separate Lighthouse navigation scored 100 for accessibility, 100 for SEO and 100 for best practices. It found no remaining automatically detected failures in those categories; that is not a full accessibility certification. Responsive views were inspected at 1440x1000, 393x852 and 320x740 without horizontal overflow; all nine rendered photographs/logo images loaded successfully. Browser checks covered search by trial ID and Control+K, medicine details, combined-filter empty/reset states, story/source dialogs, news filtering, country links, film playback controls/removal, theme switching and mobile menu dismissal. Dialog close returns focus to its opener.
