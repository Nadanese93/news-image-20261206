# The World — Sunday 6 December 2026 in One Image

[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![Rank](https://make.fun/badge/news-image-20261206/Nadanese93/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard)
[![Reward](https://make.fun/badge/news-image-20261206/Nadanese93/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206)

Entry for the Make.fun bounty **news-image-20261206** — sum up Sunday 6 December 2026's world news in one image (1024×1024 PNG).

## The day

Dense broadsheet front page. Lead story: Bitcoin's worst week since 2020 — near $43,000 on Sunday morning after a $40,907 low on Saturday, down 25% in a week. Six picture-led panels follow: Kyiv hit again overnight, the Fort Hood firing squad, a tunnel fire that kills 26 in China, 8 dead at the Reko Diq mine in Pakistan, Saudi strikes back at the Houthis, and floods swamping Gaza's tents as 500 international troops are due within 60 days. Twelve more stories in the "Also Today" strip, plus a numbers strip. A DATE CHECK box at the bottom labels which stories were first reported on Sunday 6 Dec, which on Saturday 5 Dec, and which on Friday 4 Dec — nothing older than that, except two labelled "earlier" items (a China space test from October, first reported Saturday; the G20 IMF snub and Nobel-ouster fallout from 3 Dec).

All 22 stories were verified against primary sources (Reuters, AP, CNN, WSJ, BBC, SCMP, Finnhub) on 6 Dec 2026. Four brief candidates were dropped after verification: the House Democrats' 258 seats (that Sunday was 22 November, not 6 December); the Nobel Peace Prize chief's ouster (the Labour decision was Wednesday 2 December); the crypto crash "below $2T / $51k" (3–4 December — the 6 December news is the $40,907 low and the Sunday price); and Kyiv's "third straight day" of strikes (that was Thursday 4 December — the 5 December news is the overnight ballistic strike).

## How it works

`main.ts` (Node 22, no network, no dependencies) draws the whole page from code: a tiny 5×7 bitmap font, a CRC32 + zlib PNG encoder written from scratch, and vector primitives (rects, lines, circles, polygons) — no external images. The program is deterministic: two runs write byte-identical `entry.png` files to `$MAKEFUN_OUTPUT_DIR` (default `/output`).

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```
