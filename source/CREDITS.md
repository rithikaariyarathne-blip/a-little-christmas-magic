# Credits & asset provenance — A Little Christmas Magic

All imagery in this film comes from files supplied by the client and was only cropped, keyed
or typeset — artwork is never redrawn, recoloured or replaced. Supplied media is private and
is used for this video only.

## Supplied inputs

| Input | Source | Use |
| --- | --- | --- |
| **Song** | `media/track.mp3` (115.008 s), supplied by the client | Soundtrack. Credit: "A Little Christmas Magic". Rights with the client. |
| **Lyrics** | Transcribed from the supplied track with faster-whisper word timestamps (`analysis/words.json`) | Lyric cues and shot timing. Lyrics belong to the rights holders of the supplied song. |
| **Reward card screenshot** | `E:\Binance vids\WhatsApp Image 2026-12-23 at 10.14.31 AM.jpeg` (540×1200) — Binance Wallet Gacha draw of a BGS 10 Black Label One Piece card (O-Nami, OP06-101) | → `media/card.png` (film hero: full graded slab), `media/card_inner.png` (card artwork only) |
| **Binance logo** | `C:\Users\user\Downloads\binance.png` — Binance referral-card screenshot, bottom-left yellow lockup | → `media/logo_binance.png`, used on `endcard.png` and `poster.png` |

## How the assets were made (`tools_py/make_assets.py`)

- **`media/card.png` — 1161×1950 RGBA (film hero, per the person's request).** The **full BGS
  graded slab** cut from the screenshot: bounding box `(76,235)–(463,885)` (387×650 px) — the
  Beckett logo, the label text ("2024 ONE PIECE / 500 YEARS IN THE FUTURE JPN / #OP06101
  O-NAMI SPECIAL / ART FOIL SP / CENTERING 10 CORNERS 10 / EDGES 10 SURFACE 10"), the
  "10 PRISTINE" grade and serial, the card in its case, and the whole slab including its bottom
  edge. No phone UI. The slab is axis-aligned in the screenshot, so no warp was needed; cleaned
  with a Lanczos upscale (×3) and a gentle unsharp mask (radius 2.2, 48%, threshold 2), rounded
  transparent outer corners (r 30). Nothing is repainted, recoloured or regenerated.
- **`media/card_inner.png` — 1000×1408 RGBA (previous hero crop, kept).** The inner trading
  card only: crop rect `(113,393)–(424,831)` of the screenshot (311×438 px) — the colour face
  inside the slab with no label, grade text or UI. Lanczos upscale (×3.2) + gentle unsharp
  (radius 2.6, 52%, threshold 2); rounded transparent corners (r 36) matching the physical card.
- **`media/logo_binance.png` — 1104×249 RGBA.** The genuine lockup (diamond mark + BINANCE
  wordmark) keyed off the `#222222` referral-card background by colour-projection matting,
  colour `#D89F00` sampled from the source, 3× smooth upscale. Shape and letterforms unaltered.
- **`endcard.png` — 1920×1080 RGB.** Closing title card: deep-navy night gradient with subtle
  stars, soft snow bokeh, warm golden glow and a thin double gold frame; copy exactly
  "BINANCE WALLET GACHA", "A LITTLE CHRISTMAS MAGIC", "MERRY CHRISTMAS",
  "#BinanceWalletChristmas", plus the genuine Binance lockup. No sales message, no call to action.
- **`poster.png` — 1920×1080 RGB (optional).** Same style, hero card artwork centred on a golden halo.

## Fonts (end card & poster)

| Typeface | Used for | Licence | Source |
| --- | --- | --- | --- |
| **Abril Fatface** | Headline | SIL OFL 1.1 | Project `node_modules/@fontsource/abril-fatface` (woff2 → ttf with fontTools, `tools_py/fonts/AbrilFatface.ttf`) |
| **Bebas Neue** | "BINANCE WALLET GACHA" overline | SIL OFL 1.1 | Project `node_modules/@fontsource/bebas-neue` (`tools_py/fonts/BebasNeue.ttf`) |
| **Playfair Display** | "MERRY CHRISTMAS" | SIL OFL 1.1 | Google Fonts (`tools_py/fonts/PlayfairDisplay.ttf`, `OFL-playfairdisplay.txt`) |
| **Montserrat** | "#BinanceWalletChristmas" | SIL OFL 1.1 | Google Fonts (`tools_py/fonts/Montserrat.ttf`, `OFL-montserrat.txt`) |

In-engine text uses the same Abril Fatface and Bebas Neue families via the voxel-cinema
starter (`THIRD_PARTY_NOTICES.md`).

## Artwork & trademarks

- **One Piece card O-Nami (OP06-101), "500 Years in the Future" booster set** — card artwork
  and game text © Eiichiro Oda / Shueisha, © Bandai. Shown exactly as revealed by the
  Binance Wallet Gacha draw in the client's screenshot.
- **BGS (Beckett Grading Services)** label and the "10 PRISTINE / Black Label" grade are shown
  as captured in the screenshot.
- **BINANCE** name and logo are trademarks of Binance. Used for the client's Binance Wallet
  Gacha promotional film with the supplied brand asset, unaltered in shape and colour.
- Redistribution rights for the song, card artwork and brand marks rest with the client.

## Tools

voxel-cinema renderer (MIT, `LICENSE`) with three.js, Playwright/Chromium, fflate and FFmpeg;
asset generator `tools_py/make_assets.py` (Python 3.15 + Pillow + NumPy).

Reproduce: `py -3.15 tools_py/make_assets.py all` (writes `media/card.png` (slab),
`media/card_inner.png`, `media/logo_binance.png`, `endcard.png`, `poster.png`).
