"""V6 "Built Different" background: dark warm stone with soft mottling, a faint warm light where the
drawings sit, and a vignette. Computed in float and quantised with triangular dither (+-1 level), so
the dark gradient shows no 8-bit bands (Chrome draws CSS gradients in 8-bit steps; on near-black they
show as rings). Writes public/fx/v6-stone.png (1080x1920).

    python3 -I scripts/v6_stone.py public/fx/v6-stone.png
"""
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

W, H = 1080, 1920
out = sys.argv[1]
rng = np.random.default_rng(7)
y, x = np.mgrid[0:H, 0:W].astype(np.float64) + 0.5
base = np.array([17, 12, 8], np.float64)  # dark stone
warm = np.array([40, 27, 15], np.float64)  # warm light behind the drawings
d = np.sqrt(((x - 540) / 700) ** 2 + ((y - 840) / 900) ** 2)
glow = np.exp(-(d**2) * 1.7)
img = base + (warm - base) * glow[..., None]
# stone mottling: two octaves of smoothed noise, +-3 levels, slightly warm
m = gaussian_filter(rng.standard_normal((H, W)), 38) * 9.0 + gaussian_filter(rng.standard_normal((H, W)), 7) * 3.2
img += np.stack([m * 1.0, m * 0.78, m * 0.55], axis=-1)
# vignette
e = np.sqrt(((x - 540) / 540) ** 2 + ((y - 900) / 1000) ** 2)
v = np.clip((e - 0.55) / 0.8, 0, 1)
v = v * v * (3 - 2 * v)
img *= (1 - 0.45 * v)[..., None]
img = img + rng.random(img.shape) - rng.random(img.shape)
img = np.clip(np.round(img), 0, 255).astype(np.uint8)
Image.fromarray(img, "RGB").save(out, optimize=True)
print(out, img.min(), img.max(), img.reshape(-1, 3).mean(axis=0))
