"""Build the film's image assets from the supplied originals.

Outputs (project root):
  media/card.png            hero reward: the full BGS slab (Beckett label + grade + card in case)
  media/card_inner.png      previous inner trading-card crop (artwork only)
  media/logo_binance.png    genuine Binance lockup keyed to transparency
  endcard.png               1920x1080 closing title card
  poster.png                1920x1080 poster in the same style

Run:  py -3.15 tools_py/make_assets.py [card|slab|logo|endcard|poster|all]
"""
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT = r'E:\Binance vids\WhatsApp Image 2026-12-23 at 10.14.31 AM.jpeg'
LOGO_SRC = r'C:\Users\user\Downloads\binance.png'
FONTS = os.path.join(ROOT, 'tools_py', 'fonts')

# --- card rect measured against the 540x1200 screenshot ----------------------
CARD_RECT = (113, 393, 424, 831)          # left, top, right, bottom (exclusive right/bottom)
CARD_OUT_W = 1000
CARD_RADIUS = 36


def rounded_mask(w, h, r, ss=4):
    m = Image.new('L', (w * ss, h * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], radius=r * ss, fill=255)
    return m.resize((w, h), Image.LANCZOS)


def build_inner_card():
    """The card artwork alone (previous hero crop), kept as media/card_inner.png."""
    im = Image.open(SHOT).convert('RGB')
    l, t, r, b = CARD_RECT
    card = im.crop((l, t, r, b))
    w = CARD_OUT_W
    h = round(card.height * w / card.width)
    card = card.resize((w, h), Image.LANCZOS)
    card = card.filter(ImageFilter.UnsharpMask(radius=2.6, percent=52, threshold=2))
    out = card.convert('RGBA')
    out.putalpha(rounded_mask(w, h, CARD_RADIUS))
    dst = os.path.join(ROOT, 'media', 'card_inner.png')
    out.save(dst)
    print('card_inner', out.size, dst)
    return out


def build_slab():
    """The full graded slab (Beckett label + grades + card in case) -> media/card.png."""
    im = Image.open(SHOT).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    RX, RY = 60, 222
    reg = a[RY:905, RX:474]
    bg = np.median(np.concatenate([reg[:8].reshape(-1, 3), reg[-8:].reshape(-1, 3),
                                   reg[:, :8].reshape(-1, 3), reg[:, -8:].reshape(-1, 3)]), axis=0)
    dist = np.abs(reg - bg).max(2)
    mask = dist > 16
    ys, xs = np.nonzero(mask)
    x0, x1 = xs.min() + RX, xs.max() + 1 + RX
    y0, y1 = ys.min() + RY, ys.max() + 1 + RY
    print('slab source bbox', (x0, y0, x1, y1), 'size', (x1 - x0, y1 - y0))
    slab = im.crop((x0, y0, x1, y1))
    scale = 3
    w, h = slab.width * scale, slab.height * scale
    slab = slab.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2.2, percent=48, threshold=2))
    out = slab.convert('RGBA')
    out.putalpha(rounded_mask(w, h, 30))
    dst = os.path.join(ROOT, 'media', 'card.png')
    out.save(dst)
    stale = os.path.join(ROOT, 'media', 'card_slab.png')
    if os.path.exists(stale):
        os.remove(stale)
    print('card (slab)', out.size, dst)
    return out


def build_logo():
    im = Image.open(LOGO_SRC).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    reg = a[1256:1356, 40:426]                     # lockup sits bottom-left of the referral card
    bg = np.array([34.0, 34.0, 34.0])
    core = reg[(reg[:, :, 0] - reg[:, :, 2]) > 120]
    fg = np.median(core, axis=0)
    d = fg - bg
    alpha = np.clip(((reg - bg) @ d) / float(d @ d), 0.0, 1.0)
    arr = np.clip((alpha - 0.10) / 0.78, 0.0, 1.0)
    am = Image.fromarray((arr * 255).astype(np.uint8), 'L')
    bbox = am.getbbox()
    pad = 4
    bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(am.width, bbox[2] + pad), min(am.height, bbox[3] + pad))
    am = am.crop(bbox)
    scale = 3
    am = am.resize((am.width * scale, am.height * scale), Image.LANCZOS)
    arr = np.clip((np.asarray(am).astype(np.float32) / 255.0 - 0.5) * 1.35 + 0.5, 0.0, 1.0)
    am = Image.fromarray((arr * 255).astype(np.uint8), 'L')
    rgb = Image.new('RGB', am.size, tuple(int(round(c)) for c in fg))
    out = rgb.convert('RGBA')
    out.putalpha(am)
    dst = os.path.join(ROOT, 'media', 'logo_binance.png')
    out.save(dst)
    print('logo', out.size, dst, 'fg', fg)
    return out


# --- typography / night scene helpers ---------------------------------------

W, H = 1920, 1080
GOLD_TOP = (255, 248, 227)
GOLD_MID = (255, 221, 148)
GOLD_BOT = (231, 164, 56)
GLOW = (255, 168, 62)
CREAM = (255, 240, 212)
GOLD_LINE = (236, 200, 126)


def load_font(name, size, wght=None):
    f = ImageFont.truetype(os.path.join(FONTS, name), size)
    if wght is not None:
        try:
            f.set_variation_by_axes([wght])
        except Exception as exc:  # pragma: no cover
            print('variation failed', name, exc)
    return f


def tracked_width(text, f, tracking):
    return sum(f.getlength(ch) for ch in text) + tracking * max(0, len(text) - 1)


def fit_size(name, text, max_w, tracking, wght=None, hi=220, lo=30):
    """Largest font size whose tracked width fits max_w."""
    while lo < hi:
        mid = (lo + hi + 1) // 2
        f = load_font(name, mid, wght)
        if tracked_width(text, f, tracking) <= max_w:
            lo = mid
        else:
            hi = mid - 1
    return lo


def text_mask(size, text, f, tracking, pos, anchor='ms'):
    m = Image.new('L', size, 0)
    d = ImageDraw.Draw(m)
    w = tracked_width(text, f, tracking)
    x = pos[0] - (w / 2.0 if anchor.startswith('m') else 0)
    for ch in text:
        d.text((x, pos[1]), ch, font=f, fill=255, anchor='ls')
        x += f.getlength(ch) + tracking
    return m


def gradient_fill(mask, c_top, c_mid, c_bot, mid_at=0.55):
    a = np.asarray(mask)
    ys = np.nonzero(a.max(1))[0]
    y0, y1 = int(ys.min()), int(ys.max())
    grad = np.zeros((mask.height, 3), np.float32)
    for y in range(mask.height):
        t = min(1.0, max(0.0, (y - y0) / max(1, (y1 - y0))))
        if t < mid_at:
            k = t / mid_at
            c = np.array(c_top) * (1 - k) + np.array(c_mid) * k
        else:
            k = (t - mid_at) / (1 - mid_at)
            c = np.array(c_mid) * (1 - k) + np.array(c_bot) * k
        grad[y] = c
    rgb = Image.fromarray(np.repeat(grad[:, None, :], mask.width, axis=1).astype(np.uint8), 'RGB')
    out = rgb.convert('RGBA')
    out.putalpha(mask)
    return out


def glow_of(mask, colour, radius, strength):
    glow = mask.filter(ImageFilter.GaussianBlur(radius))
    arr = np.clip(np.asarray(glow).astype(np.float32) * strength, 0, 255).astype(np.uint8)
    g = Image.new('RGBA', mask.size, colour + (0,))
    g.putalpha(Image.fromarray(arr, 'L'))
    return g


def star_poly(cx, cy, r_out, r_in=None, points=4, rot=0.0):
    if r_in is None:
        r_in = r_out * 0.24
    pts, n = [], points * 2
    for i in range(n):
        ang = rot + i * (2 * math.pi / n) - math.pi / 2
        rr = r_out if i % 2 == 0 else r_in
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    return pts


def rule_with_star(draw, cx, cy, half_len, gap, star_r, colour=GOLD_LINE, alpha=225, ss=1):
    c = colour + (alpha,)
    k = ss
    draw.rounded_rectangle([(cx - half_len) * k, (cy - 1.2) * k, (cx - gap) * k, (cy + 1.2) * k], radius=1.2 * k, fill=c)
    draw.rounded_rectangle([(cx + gap) * k, (cy - 1.2) * k, (cx + half_len) * k, (cy + 1.2) * k], radius=1.2 * k, fill=c)
    for sx in (cx - half_len - 4, cx + half_len + 4):
        draw.ellipse([(sx - 2.6) * k, (cy - 2.6) * k, (sx + 2.6) * k, (cy + 2.6) * k], fill=c)
    draw.polygon(star_poly(cx * k, cy * k, star_r * k), fill=c)


def night_background(seed=11, glow_center=(0.5, 0.43), glow_rx=0.46, glow_ry=0.30,
                     glow_strength=0.24, stars=360, snow=64, frame=True):
    """Opaque deep-navy night: gradient + warm glow + stars + soft snow + vignette."""
    rng = np.random.default_rng(seed)
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    x = np.linspace(0, 1, W, dtype=np.float32)[None, :]
    stops = [0.0, 0.55, 1.0]
    chans = []
    for c0, c1, c2 in [(4, 7, 16), (9, 16, 36), (15, 26, 54)]:
        chans.append(np.interp(y[:, 0], stops, [c0, c1, c2]).astype(np.float32)[:, None])
    img = np.stack([np.repeat(c[:, :], W, axis=1) for c in chans], axis=2)

    # warm golden glow (elliptical, smooth falloff)
    dx = (x - glow_center[0]) / glow_rx
    dy = (y - glow_center[1]) / glow_ry
    g = np.clip(1.0 - np.sqrt(dx * dx + dy * dy), 0, 1) ** 2.1
    img += g[:, :, None] * np.array(GLOW, np.float32) * glow_strength
    # soft extra bloom low behind the logo
    dx2 = (x - 0.5) / 0.34
    dy2 = (y - 0.92) / 0.16
    g2 = np.clip(1.0 - np.sqrt(dx2 * dx2 + dy2 * dy2), 0, 1) ** 2.4
    img += g2[:, :, None] * np.array((255, 150, 60), np.float32) * 0.08

    # vignette
    rr = np.sqrt(((x - 0.5) / 0.5) ** 2 + ((y - 0.5) / 0.5) ** 2) / math.sqrt(2)
    img *= (1.0 - 0.46 * np.clip(rr, 0, 1) ** 2.0)[:, :, None]

    # dither to kill banding in the dark gradient
    img += rng.uniform(-0.6, 0.6, img.shape).astype(np.float32)
    base = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')

    # stars (2x supersampled for crisp points)
    ss = 2
    sl = Image.new('RGBA', (W * ss, H * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(sl)
    for _ in range(stars):
        px = rng.uniform(0, W * ss)
        py = rng.uniform(0, H * ss * 0.82)
        fade = 1.0 - 0.55 * (py / (H * ss * 0.82))
        r = rng.uniform(0.55, 2.1) * ss * (0.75 + 0.35 * rng.random())
        a = int(rng.uniform(90, 235) * (0.55 + 0.45 * fade))
        tint = rng.choice([0, 1, 2])
        col = (255, 255, 255) if tint == 0 else ((222, 232, 255) if tint == 1 else (255, 236, 196))
        d.ellipse([px - r, py - r, px + r, py + r], fill=col + (a,))
    # a few 4-point sparkles
    for _ in range(9):
        px = rng.uniform(120, W - 120) * ss
        py = rng.uniform(90, H * 0.62) * ss
        r = rng.uniform(7, 13) * ss
        d.polygon(star_poly(px, py, r, r * 0.16), fill=(255, 244, 214, 200))
    sl = sl.resize((W, H), Image.LANCZOS)
    sl = sl.filter(ImageFilter.GaussianBlur(0.45))
    base.alpha_composite(sl)

    # soft snow bokeh
    if snow:
        bl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(bl)
        for i in range(snow):
            px = rng.uniform(0, W)
            py = rng.uniform(0, H)
            r = rng.uniform(2.5, 15) if i % 5 else rng.uniform(14, 30)
            a = int(rng.uniform(16, 58) if r < 16 else rng.uniform(12, 26))
            col = (255, 244, 224) if rng.random() < 0.55 else (255, 214, 150)
            d.ellipse([px - r, py - r, px + r, py + r], fill=col + (a,))
        bl = bl.filter(ImageFilter.GaussianBlur(3.2))
        base.alpha_composite(bl)

    # fine gold frame (2x supersampled)
    if frame:
        fl = Image.new('RGBA', (W * ss, H * ss), (0, 0, 0, 0))
        d = ImageDraw.Draw(fl)
        d.rounded_rectangle([48 * ss, 44 * ss, (W - 48) * ss, (H - 44) * ss], radius=20 * ss,
                            outline=GOLD_LINE + (92,), width=2 * ss)
        d.rounded_rectangle([58 * ss, 54 * ss, (W - 58) * ss, (H - 54) * ss], radius=13 * ss,
                            outline=GOLD_LINE + (40,), width=1 * ss)
        fl = fl.resize((W, H), Image.LANCZOS)
        base.alpha_composite(fl)
    return base


def place_text(canvas, text, fname, size, tracking, baseline, fill, x=W // 2,
               gradient=None, glow=None, wght=None, anchor='ms'):
    """Draw (optionally gradient-filled, glow-backed) text. fill is an RGB tuple."""
    f = load_font(fname, size, wght)
    m = text_mask(canvas.size, text, f, tracking, (x, baseline), anchor)
    if glow:
        colour, radius, strength = glow
        canvas.alpha_composite(glow_of(m, colour, radius, strength))
    if gradient:
        canvas.alpha_composite(gradient_fill(m, *gradient))
    else:
        lay = Image.new('RGBA', canvas.size, tuple(fill) + (0,))
        lay.putalpha(m)
        canvas.alpha_composite(lay)
    return m


def place_logo(canvas, logo, cx, top, height, shadow=True):
    lw = round(logo.width * height / logo.height)
    lg = logo.resize((lw, height), Image.LANCZOS)
    lx = cx - lw // 2
    if shadow:
        sh = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
        sh.paste((0, 0, 0, 150), (lx, top), lg.split()[3])
        sh = sh.filter(ImageFilter.GaussianBlur(9))
        canvas.alpha_composite(sh)
    canvas.alpha_composite(lg, (lx, top))
    return (lx, top, lw, height)


# --- end card ----------------------------------------------------------------

def build_endcard():
    canvas = night_background(seed=11)
    cx = W // 2
    logo = Image.open(os.path.join(ROOT, 'media', 'logo_binance.png')).convert('RGBA')

    # overline
    place_text(canvas, 'BINANCE WALLET GACHA', 'BebasNeue.ttf', 48, 15, 268,
               (244, 214, 150), gradient=((252, 232, 182), (240, 202, 130), (214, 170, 92)),
               glow=(GLOW, 10, 0.30))
    # small sparkles either side of the overline
    ov_w = tracked_width('BINANCE WALLET GACHA', load_font('BebasNeue.ttf', 48), 15)
    sd = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    dd = ImageDraw.Draw(sd)
    for sx in (cx - ov_w / 2 - 34, cx + ov_w / 2 + 34):
        dd.polygon(star_poly(sx, 252, 9, 2.2), fill=(240, 208, 140, 215))
    canvas.alpha_composite(sd)

    # headline
    title = 'A LITTLE CHRISTMAS MAGIC'
    ts = fit_size('AbrilFatface.ttf', title, 1640, 2.0)
    place_text(canvas, title, 'AbrilFatface.ttf', ts, 2.0, 446, None,
               gradient=(GOLD_TOP, GOLD_MID, GOLD_BOT), glow=(GLOW, 22, 0.42))
    print('  title size', ts)

    # divider
    dv = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0))
    rule_with_star(ImageDraw.Draw(dv), cx, 512, 300, 30, 12, ss=2)
    canvas.alpha_composite(dv.resize((W, H), Image.LANCZOS))

    # Merry Christmas (tracked serif caps)
    place_text(canvas, 'MERRY CHRISTMAS', 'PlayfairDisplay.ttf', 48, 18, 610,
               CREAM, wght=500, glow=(GLOW, 9, 0.22))

    # hashtag
    place_text(canvas, '#BinanceWalletChristmas', 'Montserrat.ttf', 31, 2.5, 678,
               (226, 193, 124), wght=600, glow=(GLOW, 8, 0.20))

    # brand lockup
    place_logo(canvas, logo, cx, 862, 76)

    dst = os.path.join(ROOT, 'endcard.png')
    canvas.convert('RGB').save(dst)
    print('endcard', canvas.size, dst)
    return canvas


# --- poster ------------------------------------------------------------------

def build_poster():
    canvas = night_background(seed=29, glow_center=(0.5, 0.50), glow_rx=0.40, glow_ry=0.40,
                              glow_strength=0.26, stars=300, snow=48)
    cx = W // 2
    logo = Image.open(os.path.join(ROOT, 'media', 'logo_binance.png')).convert('RGBA')
    card = Image.open(os.path.join(ROOT, 'media', 'card.png')).convert('RGBA')

    # headline top
    place_text(canvas, 'BINANCE WALLET GACHA', 'BebasNeue.ttf', 40, 14, 112,
               None, gradient=((252, 232, 182), (240, 202, 130), (214, 170, 92)), glow=(GLOW, 9, 0.28))
    title = 'A LITTLE CHRISTMAS MAGIC'
    ts = fit_size('AbrilFatface.ttf', title, 1380, 2.0)
    place_text(canvas, title, 'AbrilFatface.ttf', ts, 2.0, 228, None,
               gradient=(GOLD_TOP, GOLD_MID, GOLD_BOT), glow=(GLOW, 20, 0.42))

    # card with golden halo, centred
    ch = 620
    cw = round(card.width * ch / card.height)
    c = card.resize((cw, ch), Image.LANCZOS)
    card_cx, card_cy = cx, 560
    x0, y0 = card_cx - cw // 2, card_cy - ch // 2

    halo = Image.new('L', (W, H), 0)
    ImageDraw.Draw(halo).rounded_rectangle([x0 - 22, y0 - 22, x0 + cw + 22, y0 + ch + 22], radius=34, fill=255)
    halo = halo.filter(ImageFilter.GaussianBlur(46))
    hl = Image.new('RGBA', (W, H), (255, 176, 78, 0))
    hl.putalpha(Image.fromarray(np.clip(np.asarray(halo).astype(np.float32) * 0.62, 0, 255).astype(np.uint8), 'L'))
    canvas.alpha_composite(hl)

    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sh.paste((0, 0, 0, 170), (x0 + 6, y0 + 14), c.split()[3])
    sh = sh.filter(ImageFilter.GaussianBlur(16))
    canvas.alpha_composite(sh)
    canvas.alpha_composite(c, (x0, y0))

    # caption under the card + brand lockup bottom
    place_text(canvas, 'MERRY CHRISTMAS', 'PlayfairDisplay.ttf', 34, 15, 962, CREAM, wght=500, glow=(GLOW, 8, 0.22))
    place_logo(canvas, logo, cx, 1000, 52)

    dst = os.path.join(ROOT, 'poster.png')
    canvas.convert('RGB').save(dst)
    print('poster', canvas.size, dst)
    return canvas


def main():
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if which in ('inner', 'all'):
        build_inner_card()
    if which in ('slab', 'card', 'all'):
        build_slab()
    if which in ('logo', 'all'):
        build_logo()
    if which in ('endcard', 'all'):
        ec = build_endcard()
        os.makedirs(os.path.join(ROOT, 'out', 'assets'), exist_ok=True)
        ec.convert('RGB').resize((960, 540), Image.LANCZOS).save(
            os.path.join(ROOT, 'tools_py', 'endcard-preview.jpg'), quality=90)
    if which in ('poster', 'all'):
        build_poster()


if __name__ == '__main__':
    main()
