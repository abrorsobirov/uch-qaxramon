"""PBR teksturalarni yasaydi: python3 tools/bake.py  ->  tex/1024 (kompyuter), tex/512 (telefon)."""
import numpy as np
from PIL import Image, ImageDraw
from pathlib import Path
N = 1024
R = np.random.default_rng(7)
out = Path(__file__).parent.parent / 'tex'
y, x = np.mgrid[0:N, 0:N] / N
fy, fx = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N, indexing='ij')

def noise(scale, sx=1, sy=1, power=1.8):
    """Chetlari ulanadigan (tileable) shovqin, 0..1"""
    f = np.sqrt((fx * sx) ** 2 + (fy * sy) ** 2) / scale
    n = np.fft.ifft2(np.fft.fft2(R.standard_normal((N, N))) * (1 / (1 + f ** 2) ** power)).real
    lo, hi = np.percentile(n, [.5, 99.5])
    return np.clip((n - lo) / (hi - lo), 0, 1)
def blur(a, s): return np.fft.ifft2(np.fft.fft2(a) * np.exp(-(fx ** 2 + fy ** 2) * (s / N) ** 2 * 19.7)).real
def step(a, lo, hi): t = np.clip((a - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return np.asarray(a) * (1 - t[..., None]) + np.asarray(b) * t[..., None]
def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def save(name, a, q=88):
    a = np.repeat(a[..., None], 3, 2) if a.ndim == 2 else a
    im = Image.fromarray((np.clip(a, 0, 1) * 255).round().astype('uint8'))
    for s in (1024, 512): im.resize((s, s), Image.LANCZOS).save(out / str(s) / f'{name}.webp', quality=q, method=6)
def normal(name, h, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    n = np.dstack([-dx, dy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    save(name, n * .5 + .5, 84)
def scratches(count, lo, hi, width=1):
    im = Image.new('L', (N, N)); d = ImageDraw.Draw(im)
    for _ in range(count):
        a, l = R.uniform(0, 6.28), R.uniform(lo, hi); p, q = R.uniform(0, N, 2)
        for ox in (-N, 0, N):
            for oy in (-N, 0, N): d.line([p + ox, q + oy, p + ox + np.cos(a) * l, q + oy + np.sin(a) * l], fill=int(R.uniform(60, 255)), width=width)
    return np.asarray(im) / 255

# MIS: bolg'a izlari (Voronoi chuqurchalari) va mayda chiziqlar
g = 15; pts = [((i + R.uniform(.12, .88)) / g, (j + R.uniform(.12, .88)) / g) for i in range(g) for j in range(g)]
d1 = np.full((N, N), 9.); d2 = d1.copy()
for px, py in pts:
    dx = np.abs(x - px); dy = np.abs(y - py); d = np.hypot(np.minimum(dx, 1 - dx), np.minimum(dy, 1 - dy)) * g
    d2 = np.where(d < d1, d1, np.minimum(d2, d)); d1 = np.minimum(d1, d)
dent = np.minimum(d1, .8) ** 2; scr = scratches(900, 20, 190); soft = noise(5)
normal('mis_n', blur(dent, 3) * 1.0 - scr * .012 + noise(160) * .006, 13)
save('mis_r', .25 + .15 * np.clip(soft * .55 + scr * .5 + noise(60) * .25, 0, 1), 90)
patina = step(noise(6) * .6 + d1 * .35, .45, .95)
save('mis_c', mix(rgb('#f0a578'), rgb('#b9643c'), patina * .75) * (1 - .1 * scr[..., None]))

# YOG'OCH: taxtalar, tola, yog' tekkan joylar
planks = 4; pid = np.floor(y * planks).astype(int); edge = np.abs((y * planks) % 1 - .5) * 2
warp = noise(3, 1, .35); fine = noise(220, .035, 1, 1.1); mid = noise(60, .05, 1)
sh = np.array([.0, .37, .71, .19])[pid]; ring = .5 + .5 * np.sin(((y * planks) % 1 * 5 + warp * 6.5 + sh * 9) * 6.28)
grain = np.clip(ring ** 1.6 * .5 + fine * .38 + mid * .3, 0, 1); gap = step(edge, .972, .995)
tone = np.array([.0, .16, .06, .22])[pid]
c = mix(rgb('#e3ae74'), rgb('#9a5a2c'), np.clip(grain * .85 + tone, 0, 1)); save('yogoch_c', c * (1 - .72 * gap[..., None]))
normal('yogoch_n', -grain * .22 - fine * .12 - blur(gap, 2) * 1.2, 5)
oil = step(noise(5), .6, .8); spots = step(noise(22), .8, .9)
save('yogoch_r', np.clip(.86 - .1 * noise(90) - .56 * np.maximum(oil, spots * .8), .2, 1), 90)

# GO'SHT: tola, qovurilgan joylar, har xil namlik
fib = noise(120, .16, 1, 1.2); sear = step(noise(7), .42, .78)
save('gosht_c', mix(mix(rgb('#a4512b'), rgb('#6f2c17'), fib), rgb('#34120a'), sear * .8))
normal('gosht_n', fib * .5 + noise(28) * 1.3 + noise(90) * .3, 6)
save('gosht_r', np.clip(.2 + .5 * noise(9) + .22 * noise(50) * sear, .16, .85), 90)
# SOUS: yuzasi mayin to'lqin, yog' halqalari
fat = step(noise(26), .74, .8)
save('sous_c', mix(mix(rgb('#8f2a0d'), rgb('#5a1606'), noise(7)), rgb('#e0701a'), fat * .75))
normal('sous_n', noise(9) * 1.2 + fat * .12, 5)
save('sous_r', np.clip(.12 + .4 * noise(10) - .1 * fat, .06, .6), 90)

# NON: qizargan joylar, chekich naqshi (yuqoridan ko'rinish)
r = np.hypot(x - .5, y - .5) * 2; a = np.arctan2(y - .5, x - .5)
puff = np.exp(-((r - .74) / .17) ** 2); brown = np.clip(puff * .85 + step(noise(9), .5, .9) * .5 * step(r, .25, .6) + noise(40) * .16, 0, 1)
stamp = np.zeros((N, N))
for ring_r, n in ((.08, 6), (.17, 12), (.26, 18), (.35, 24)):
    for i in range(n): stamp += np.exp(-(((x - .5 - np.cos(i / n * 6.283) * ring_r / 1.6) ** 2 + (y - .5 - np.sin(i / n * 6.283) * ring_r / 1.6) ** 2) / .0052 ** 2))
stamp = np.clip(stamp, 0, 1); pale = mix(rgb('#f3d49a'), rgb('#e0a350'), noise(30))
nc = mix(pale, rgb('#b5611d'), step(brown, .15, .95)); nc = mix(nc, rgb('#6e2f0c'), step(brown * noise(12), .5, .85) * .8); save('non_c', nc * (1 - .42 * stamp[..., None]))
normal('non_n', noise(26) * .8 + noise(120) * .3 - blur(stamp, 1.5) * 1.6, 5)
save('non_r', np.clip(.92 - .22 * step(brown, .5, 1), 0, 1), 90)
# sir va mato uchun mayda notekislik
normal('sir_n', noise(12) * 1.0 + noise(50) * .1, 3)
