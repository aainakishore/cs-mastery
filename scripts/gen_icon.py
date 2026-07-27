"""
Generates CS Mastery app icons (192x192 and 512x512).

Design: Dark navy hexagon with indigo gradient fill,
        stylised "</>" code brackets in white, and
        six circuit-node dots at the hex vertices.
"""
import math, struct, zlib, os
from PIL import Image, ImageDraw

PUBLIC = os.path.join(os.path.dirname(__file__), '..', 'public')

# ── Brand colours ──────────────────────────────────────────────────────────
BG       = (2,   6,  23)        # #020617  near-black navy
HEX_DARK = (15,  23,  42)       # #0F172A  hex fill
INDIGO   = (79,  70, 229)       # #4F46E5  primary indigo
INDIGO_L = (99,  102, 241)      # #6366F1  lighter indigo
PURPLE   = (124,  58, 237)      # #7C3AED  violet accent
WHITE    = (255, 255, 255)
SLATE    = (148, 163, 184)      # #94A3B8  muted

def hexagon_points(cx, cy, r, angle_offset=0):
    """Return the 6 (x,y) vertices of a regular hexagon."""
    pts = []
    for i in range(6):
        a = math.radians(60 * i + angle_offset)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def draw_rounded_hexagon(draw, cx, cy, r, fill, outline=None, outline_width=2, angle_offset=0):
    """Draw a hexagon with rounded corners by drawing polygon + 6 rounded arcs."""
    pts = hexagon_points(cx, cy, r, angle_offset)
    draw.polygon(pts, fill=fill, outline=outline, width=outline_width)

def draw_circuit_dot(draw, x, y, r, color):
    draw.ellipse([x-r, y-r, x+r, y+r], fill=color)

def generate(size):
    img  = Image.new('RGBA', (size, size), BG + (255,))
    draw = ImageDraw.Draw(img)

    cx, cy = size // 2, size // 2
    s = size / 192          # scale factor relative to 192-px master

    hex_r = int(85 * s)     # outer hex radius
    inner_r = int(72 * s)   # inner fill radius

    # ── Background hex (indigo gradient approximated in two layers) ────────
    draw_rounded_hexagon(draw, cx, cy, hex_r,
                         fill=INDIGO, angle_offset=90)
    draw_rounded_hexagon(draw, cx, cy, inner_r,
                         fill=(30, 27, 75),   # deep indigo fill
                         angle_offset=90)

    # ── Six circuit nodes at hex vertices ──────────────────────────────────
    node_r = max(3, int(5 * s))
    for px, py in hexagon_points(cx, cy, hex_r - int(7 * s), angle_offset=90):
        draw_circuit_dot(draw, int(px), int(py), node_r, INDIGO_L)

    # ── Inner ring dots (alternate accent) ────────────────────────────────
    small_r = max(2, int(3 * s))
    for px, py in hexagon_points(cx, cy, int(40 * s), angle_offset=0):
        draw_circuit_dot(draw, int(px), int(py), small_r, PURPLE)

    # ── Circuit lines from centre to nodes ────────────────────────────────
    lw = max(1, int(2 * s))
    for px, py in hexagon_points(cx, cy, hex_r - int(7 * s), angle_offset=90):
        # line from centre to halfway
        mx, my = cx + (px - cx) * 0.45, cy + (py - cy) * 0.45
        draw.line([cx, cy, int(mx), int(my)], fill=INDIGO_L, width=lw)

    # ── "</>" text (using draw.text with a truetype font if available, ─────
    #    otherwise manual polygon glyphs) ──────────────────────────────────
    font_size = int(52 * s)
    try:
        from PIL import ImageFont
        # Try to load a system monospace font
        for candidate in [
            '/System/Library/Fonts/Menlo.ttc',
            '/System/Library/Fonts/Monaco.ttf',
            '/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf',
            '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',
        ]:
            if os.path.exists(candidate):
                font = ImageFont.truetype(candidate, font_size)
                break
        else:
            font = ImageFont.load_default(size=font_size)
    except Exception:
        font = None

    label = "</>"
    if font:
        # Get bounding box to centre text
        bbox = draw.textbbox((0, 0), label, font=font)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        tx = cx - tw // 2 - bbox[0]
        ty = cy - th // 2 - bbox[1]
        # Drop shadow
        draw.text((tx + int(2*s), ty + int(2*s)), label, font=font, fill=(0, 0, 0, 120))
        # Main text
        draw.text((tx, ty), label, font=font, fill=WHITE)
    else:
        # Fallback: draw a simple star/cross
        hw = int(20 * s)
        draw.rectangle([cx - hw//4, cy - hw, cx + hw//4, cy + hw], fill=WHITE)
        draw.rectangle([cx - hw, cy - hw//4, cx + hw, cy + hw//4], fill=WHITE)

    # ── Centre node ───────────────────────────────────────────────────────
    centre_r = max(2, int(4 * s))
    draw.ellipse([cx - centre_r, cy - centre_r,
                  cx + centre_r, cy + centre_r], fill=WHITE)

    return img

if __name__ == '__main__':
    for size, name in [(192, 'icon-192.png'), (512, 'icon-512.png'), (180, 'apple-touch-icon.png')]:
        out = os.path.join(PUBLIC, name)
        img = generate(size)
        img.save(out, 'PNG')
        print(f'✓  {name}  ({size}×{size})')

    # Also generate a simple square favicon for browsers
    fav = generate(64)
    fav.save(os.path.join(PUBLIC, 'favicon-64.png'), 'PNG')
    print('✓  favicon-64.png  (64×64)')

