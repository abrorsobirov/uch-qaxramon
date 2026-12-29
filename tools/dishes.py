"""render.mjs dan keyin bir marta: soya chetini yumshatadi va menyu uchun kichik nusxa (img/taom/k) chiqaradi."""
import glob, os, sys
import numpy as np
from PIL import Image
os.makedirs('img/taom/k', exist_ok=True)
names = sys.argv[1:] or [os.path.basename(p)[:-5] for p in glob.glob('img/taom/*.webp')]
for n in names:
    p = f'img/taom/{n}.webp'; a = np.asarray(Image.open(p).convert('RGBA')).astype(float); s = a.shape[0]
    i = np.minimum(np.arange(s), np.arange(s)[::-1]) / (s * .13); e = np.clip(np.minimum.outer(i, i), 0, 1); e = e * e * (3 - 2 * e)
    al = a[..., 3]; shade = np.clip((.8 - al / 255) / .12, 0, 1)
    a[..., 3] = al * (1 - shade * (1 - e)); m = Image.fromarray(a.round().astype('uint8'))
    m.save(p, quality=86, method=6)
    if not n.startswith(('barg', 'zir')): m.resize((220, 220), Image.LANCZOS).save(f'img/taom/k/{n}.webp', quality=84, method=6)
