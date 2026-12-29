# Uch Qahramon

Namangandagi uchta top restoran (Zamin, Istanbul, Al-Mashriq) uchun lending sahifa. Oddiy HTML, CSS va JS, yig'ish kerak emas: `python3 -m http.server 8123`.

- `data.js`: manzil, ish vaqti, telefon, fikrlar, menyu. **Menyu va narxlar namuna.** `SITE.telegram` bo'sh bo'lsa, buyurtma hech qayerga yuborilmaydi.
- `style.css`: sayt ranglari eng yuqoridagi `:root` ichida.
- `app.js`: sahifa, viktorina, bron, menyu va savat.
- `img/taom/`: menyu suratlari, `img/taom/k/` kichik nusxasi, `img/lagan/` katta laganlar.

## Vercel

Statik sayt, build yo'q; sozlama `vercel.json` da. `main` yoki `master` branch bo'lmasa, Vercel GitHub'dagi asosiy (default) branchni chiqaradi. Menyu va narxlar haqiqiy bo'lguncha qidiruv tizimlariga yopiq: ochish uchun `vercel.json` dan `X-Robots-Tag` qatorini o'chiring.

## Suratlar

Suratlar restoranlarniki emas, namuna. Hammasi Unsplash litsenziyasi bilan (bepul, tijoratda ham mumkin). Restoranning o'z surati kelsa, shu nomli faylni almashtirish kifoya. `tools/photos.py` asl suratlardan sayt rasmlarini kesib beradi.

| Fayl | images.unsplash.com | Muallif |
|---|---|---|
| palov, salat | photo-1671048116858-e8ef69175b2d | Otabek Xatipov |
| kabob, barg1, barg2 | photo-1633436375795-12b3b339712f | Parnis Azimi |
| shorva | photo-1648455320791-a667c8aab7e4 | Elena Leya |
| mercimek | photo-1781332152758-8cb1d61f2192 | Zayed Ahmed Zadu |
| pitsa | photo-1777891257674-36c5532e6654 | Husien Bisky |
| lagmon | photo-1659948754009-7cd47619a550 | Alexandra Tran |
| mastava | photo-1527976746453-f363eac4d889 | Artiom Vallat |
| pide, iskandar | photo-1653982960203-c8361d7bed96, photo-1653983194833-7a10838b12f4 | Mahsa Shamshiri Fard |
| adana | photo-1644364935906-792b2245a2c0 | Vitaly Mazur |
| joy/stol | photo-1788529933261-06dda639e214 | Clay Banks |
| joy/non | photo-1672478694242-f95b5a4b21ab | Evgeny Matveev |
| choy | photo-1606377695906-236fdfcef767 | Na Visky |
| manti, somsa | photo-1616895427217-5318221a3e79, photo-1616895428423-3b19cdbc8943 | Tamara Malaniy |
| baklava | photo-1598110750624-207050c4f28c | Syed F Hashemi |
| ziravor | photo-1716816211590-c15a328a5ff0 | Anju Ravindranath |

Shriftlar: Dela Gothic One, Rubik, Marck Script (OFL, `fonts/`). Avvalgi 3D sahnali versiya git tarixida: `18f8edf`.
