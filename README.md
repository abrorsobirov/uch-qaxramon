# Uch Qahramon

Namangandagi uchta top restoran (Zamin, Istanbul, Al-Mashriq) uchun 3D lending sahifa.

Build kerak emas. Mahalliy ko'rish: `python3 -m http.server`, keyin `http://localhost:8000`.

- `data.js`: restoranlar, menyu, fikrlar, savollar. Menyu va narxlar hozircha namuna.
- `SITE.telegram` (`data.js`): bot yoki akkaunt nomi yozilsa, buyurtma va bron Telegramda ochiladi. Bo'sh bo'lsa, hech narsa yuborilmaydi.
- Ranglar: `style.css` boshidagi `:root` ichida 6 ta o'zgaruvchi. 3D sahna foni ham shulardan olinadi.
- `scene.js`: 3D sahna va kamera. `food.js`: taomlar va PBR materiallar. `world.js`: kino rangi, aylanuvchi restoranlar, mangal, orqa fon. `art.js`: menyudagi chizilgan taomlar.
- `tex/`: `tools/bake.py` yasagan teksturalar (1024 kompyuter, 512 telefon). `img/`: 3D ochilmaganda chiqadigan rasm.
- Shriftlar: Dela Gothic One va Rubik (OFL). three.js: MIT.
- HDRI: Poly Haven "apartment" (`@pmndrs/assets` orqali), CC0.

## Taom rasmlari

`img/taom/` dagi tepadan ko'ringan taomlar fotosurat emas, `tools/dishes.js` dagi 3D modellardan tayyorlangan. Qayta chiqarish: `python3 -m http.server 8123`, keyin `node tools/render.mjs palov` va `python3 tools/dishes.py palov`. Haqiqiy surat kelsa, shu nomli faylni (va `img/taom/k/` dagi kichigini) almashtirish kifoya.
