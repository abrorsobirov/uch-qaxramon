"""Unsplash suratlaridan sayt rasmlarini tayyorlaydi. Manbalar: README.md. Ishlatish: python3 tools/photos.py <asl suratlar papkasi>
Har natija kvadrat, lagan uning ichiga aniq aylana bo'lib tushadi; burchaklarini CSS (border-radius:50%) kesadi."""
import os, sys, cv2, numpy as np
S = sys.argv[1]
# nom: fayl, markaz x, markaz y, radius x, radius y (surat kengligiga nisbatan)
C = {'palov': ('palov1', .4792, .7993, .3952, .3979), 'kabob': ('kabob', .5575, .7531, .4096, .4112), 'shorva': ('shorva', .5614, 1.0079, .3079, .3079),
     'mercimek': ('mercimek', .527, .26, .225, .225), 'pitsa': ('pitsa', .4849, .3775, .2943, .2927), 'lagmon': ('lagmon', .492, .335, .185, .18),
     'mastava': ('mastava', .478, .284, .148, .148), 'salat': ('palov1', .148, .232, .13, .13), 'pide': ('pide', .625, .36, .25, .25),
     'iskandar': ('iskandar', .47, .43, .115, .115), 'adana': ('adana', .5, .36, .29, .29), 'choy': ('choy', .48, .43, .2, .2), 'manti': ('manti', .545, .33, .175, .175),
     'baklava': ('baklava', .47, .38, .24, .24), 'somsa': ('somsa', .48, .44, .21, .21)}
COOL = {'lagmon': .55, 'choy': .8, 'pide': .8, 'manti': .8}
def grade(m, blue=1.):
    m = m.astype(np.float32) / 255; h = cv2.cvtColor(m, cv2.COLOR_BGR2HSV)
    b = np.clip(1 - np.abs(h[..., 0] - 212) / 45, 0, 1); h[..., 1] *= 1 - b * (1 - blue)
    m = cv2.cvtColor(h, cv2.COLOR_HSV2BGR) * np.array([.93, .985, 1.02], np.float32)
    return (np.clip(m, 0, 1) * 255).round().astype(np.uint8)
def save(p, m, q): cv2.imwrite(p, m, [cv2.IMWRITE_WEBP_QUALITY, q])
for n, (f, x, y, rx, ry) in C.items():
    im = cv2.imread(f'{S}/{f}.jpg'); W = im.shape[1]; k = .992
    def cut(s):
        g = (np.arange(s) + .5) / s * 2 - 1; X, Y = np.meshgrid((x + g * rx * k) * W, (y + g * ry * k) * W); z = 2 * rx * W / s
        src = cv2.GaussianBlur(im, (0, 0), z / 2.6) if z > 1.4 else im
        return grade(cv2.remap(src, X.astype(np.float32), Y.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT), COOL.get(n, 1))
    save(f'img/taom/{n}.webp', cut(560), 80); save(f'img/taom/k/{n}.webp', cut(200), 82)
    if n in ('palov', 'kabob', 'shorva', 'mercimek'): save(f'img/lagan/{n}.webp', cut(1400), 78); save(f'img/lagan/{n}-m.webp', cut(800), 76)
# petrushka: kabob laganidan yashil rang bo'yicha ajratiladi
im = cv2.imread(f'{S}/kabob.jpg'); w = im.shape[1]
for n, (a, b, c, d) in {'barg1': (.445, .935, .69, 1.17), 'barg2': (.15, .60, .345, 1.0)}.items():
    m = im[int(b * w):int(d * w), int(a * w):int(c * w)]; h = cv2.cvtColor(m.astype(np.float32) / 255, cv2.COLOR_BGR2HSV)
    v = np.clip((h[..., 0] - 62) / 14, 0, 1) * np.clip((150 - h[..., 0]) / 20, 0, 1) * np.clip((h[..., 1] - .3) / .15, 0, 1) * np.clip((h[..., 2] - .1) / .12, 0, 1)
    k = cv2.morphologyEx((v > .4).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))); nn, lab, st, _ = cv2.connectedComponentsWithStats(k); big = lab == 1 + st[1:, 4].argmax()
    al = cv2.GaussianBlur((big * np.maximum(v, cv2.erode(k, np.ones((7, 7))) * 1.)).astype(np.float32), (0, 0), 1); o = np.dstack([m, (al * 255).astype(np.uint8)])
    ys, xs = np.where(al > .1); o = o[ys.min():ys.max(), xs.min():xs.max()]; r = 420 / max(o.shape); save(f'img/lagan/{n}.webp', cv2.resize(o, None, fx=r, fy=r, interpolation=cv2.INTER_AREA), 84)
# ziravorlar: to'q taxta olib tashlanadi, faqat ziravorlar qoladi, chetlari so'nadi
m = cv2.resize(cv2.imread(f'{S}/ziravor.jpg'), (1200, 846), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
mx, mn = m.max(2), m.min(2); al = np.clip((np.maximum(mx - .3, (mx - mn - .08) * 1.6)) / .16, 0, 1); al = cv2.GaussianBlur(al, (0, 0), .8)
X, Y = np.meshgrid(np.linspace(-1, 1, 1200), np.linspace(-1, 1, 846)); al *= np.clip((1.02 - np.maximum(np.abs(X), np.abs(Y))) / .12, 0, 1)
save('img/lagan/ziravor.webp', np.dstack([(m * 255).astype(np.uint8), (al * 255).astype(np.uint8)]), 62)

# keng suratlar
for n, w in {'stol': 1700, 'non': 1500}.items():
    m = cv2.imread(f'{S}/{n}.jpg'); os.makedirs('img/joy', exist_ok=True)
    for t, v in (('', w), ('-m', 800)): save(f'img/joy/{n}{t}.webp', grade(cv2.resize(m, (v, round(m.shape[0] * v / m.shape[1])), interpolation=cv2.INTER_AREA), .5), 74)
