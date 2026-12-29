# Uch Qahramon

Namangandagi uchta top restoran (Zamin, Istanbul, Al-Mashriq) uchun 3D lending sahifa.

Build kerak emas. Mahalliy ko'rish: `python3 -m http.server`, keyin `http://localhost:8000`.

- `data.js`: restoranlar, menyu, fikrlar, savollar. Menyu va narxlar hozircha namuna.
- `SITE.telegram` (`data.js`): bot yoki akkaunt nomi yozilsa, buyurtma va bron Telegramda ochiladi. Bo'sh bo'lsa, hech narsa yuborilmaydi.
- `scene.js`: 3D sahna (three.js). `art.js`: chizilgan taom va qahramonlar, 3D ochilmasa ham ishlaydi.
- Shriftlar: Dela Gothic One va Rubik (OFL). three.js: MIT.
