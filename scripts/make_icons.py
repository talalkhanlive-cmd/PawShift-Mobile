"""
make_icons.py — draws the PawShift app icon (development tool, not part of the app)
-----------------------------------------------------------------------------------
Symbol: a warm-white calendar sheet (with two binder tabs) holding a forest-green
paw print, on a forest-green background — "shifts" + "cats".

Requires Python 3 and Pillow (pip install pillow). Run from the project root:
    python3 scripts/make_icons.py assets

Creates:
  icon.png                     1024x1024, no transparency (iOS + general icon)
  android-icon-foreground.png  transparent layer of the Android adaptive icon; the
                               symbol is scaled to 0.66 so it stays inside Android's
                               66dp "safe zone" circle under every launcher mask
  android-icon-monochrome.png  one-colour version for Android 13+ themed icons
  favicon.png                  48x48 (web build only)
The adaptive icon BACKGROUND is a plain colour set in app.json (#34594B).
"""
import sys
from PIL import Image, ImageDraw

GREEN = (0x34, 0x59, 0x4B, 255)
WARM = (0xF7, 0xF6, 0xF2, 255)
CLEAR = (0, 0, 0, 0)
SS = 4  # supersampling factor

def symbol(draw, scale, fg, cut):
    """Calendar + paw centred on the canvas. `scale` shrinks it around the centre.
    fg = sheet colour, cut = colour of the paw and divider line."""
    c = 512
    def P(x, y):  # design grid -> supersampled pixels, scaled around centre
        return ((c + (x - c) * scale) * SS, (c + (y - c) * scale) * SS)
    def rect(x0, y0, x1, y1, r, col):
        (a, b), (d, e) = P(x0, y0), P(x1, y1)
        draw.rounded_rectangle((a, b, d, e), radius=r * scale * SS, fill=col)
    def ellipse(cx, cy, w, h, col):
        (a, b), (d, e) = P(cx - w / 2, cy - h / 2), P(cx + w / 2, cy + h / 2)
        draw.ellipse((a, b, d, e), fill=col)
    # binder tabs (only the part above the sheet is visible)
    rect(352, 222, 408, 330, 26, fg)
    rect(616, 222, 672, 330, 26, fg)
    # calendar sheet
    rect(232, 286, 792, 806, 64, fg)
    # header divider line
    rect(232, 396, 792, 420, 0, cut)
    # paw: main pad + four toes
    ellipse(512, 684, 224, 156, cut)
    ellipse(394, 566, 74, 96, cut)
    ellipse(463, 508, 74, 100, cut)
    ellipse(561, 508, 74, 100, cut)
    ellipse(630, 566, 74, 96, cut)

def render(bg, scale, fg, cut, size, mode):
    img = Image.new('RGBA', (1024 * SS, 1024 * SS), bg)
    symbol(ImageDraw.Draw(img), scale, fg, cut)
    img = img.resize((size, size), Image.LANCZOS)
    return img.convert(mode) if mode != 'RGBA' else img

out = sys.argv[1]
# iOS / general icon: full-bleed, no transparency (App Store requirement)
render(GREEN, 1.0, WARM, GREEN, 1024, 'RGB').save(f'{out}/icon.png')
# Android adaptive foreground: transparent, symbol inside the 66dp safe circle
render(CLEAR, 0.66, WARM, GREEN, 1024, 'RGBA').save(f'{out}/android-icon-foreground.png')
# Android 13+ themed (monochrome) icon: one opaque colour, paw cut out
render(CLEAR, 0.66, (0, 0, 0, 255), CLEAR, 1024, 'RGBA').save(f'{out}/android-icon-monochrome.png')
# Browser favicon (only used by the web build)
render(GREEN, 1.0, WARM, GREEN, 48, 'RGB').save(f'{out}/favicon.png')
