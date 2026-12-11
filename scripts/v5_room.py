"""V5 inside-Claude room background: a warm centre glow and a dark vignette, computed in float
and quantised with triangular dither (+-1 level), so the dark gradient has no 8-bit bands.
(Chrome draws CSS gradients in 8-bit steps; on near-black those steps show as rings, and the
encoder sharpens them.) Writes public/fx/v5-room.png (1080x1920).

    python3 -I scripts/v5_room.py public/fx/v5-room.png
"""
import sys

import numpy as np
from PIL import Image

W, H = 1080, 1920
out = sys.argv[1]
y, x = np.mgrid[0:H, 0:W].astype(np.float64) + 0.5
base = np.array([19, 13, 10], np.float64)  # the room
peak = np.array([45, 27, 17], np.float64)  # warm light behind the content
# soft elliptical glow centred where the content sits (540, 1010)
d = np.sqrt(((x - 540) / 640) ** 2 + ((y - 1010) / 860) ** 2)
glow = np.exp(-(d**2) * 1.6)
img = base + (peak - base) * glow[..., None]
# vignette: darken towards the corners
e = np.sqrt(((x - 540) / 540) ** 2 + ((y - 960) / 960) ** 2)
v = np.clip((e - 0.6) / 0.75, 0, 1)
v = v * v * (3 - 2 * v)
img *= (1 - 0.42 * v)[..., None]
rng = np.random.default_rng(5)
img = img + rng.random(img.shape) - rng.random(img.shape)
img = np.clip(np.round(img), 0, 255).astype(np.uint8)
Image.fromarray(img, "RGB").save(out, optimize=True)
print(out, img.min(), img.max())
