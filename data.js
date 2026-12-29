/* Restoran ma'lumotlari. Manbalar 2026-yil 29-dekabrda ko'rilgan. */
const SITE = {
  // Buyurtma va bron qayerga borishini shu yerda yoqing. Bo'sh bo'lsa, hech narsa yuborilmaydi (namuna rejimi).
  telegram: '',            // masalan: 'uchqahramon_bot'
  checked: '29-dekabr 2026'
};

const PLACES = {
  zamin: {
    name: 'Zamin', dish: 'Palov', kitchen: 'Milliy va turk taomlari', line: 'Oila bilan bamaylixotir o‘tiriladigan oqshom uchun.',
    about: 'Shahar markazidagi oilaviy restoran. Mehmonlar palovini, yumshoq go‘shtini va katta porsiyasini maqtaydi.',
    address: 'Istiqlol ko‘chasi, 25', area: 'Chamanzor mahallasi', lat: 41.0063, lon: 71.6718,
    map: 'https://yandex.com/maps/org/zamin/241445171824/', open: 600, close: 1320, closeGuess: true,
    phones: [['+998692287270', '+998 69 228 72 70']], rate: '5,0', count: '1 360', food: 88, mood: 90, staff: 71,
    know: 'Ba’zi mehmonlar narxi va kutish vaqtidan norozi bo‘lgan.',
    reviews: [
      ['Mayin mol go‘shti, manti, shashlik… Hammasi zo‘r! Zaminni yaxshi ko‘raman.', ''],
      ['Go‘shti mazali, og‘izda eriydi. Tavsiya qilaman!', ''],
      ['Do‘stlar! Bu restoran emas, mo‘jiza! Taomlari nihoyatda mazali!', '']
    ],
    menu: [['Palov', 'palov', 'Mol go‘shti, sariq sabzi, no‘xat, sarimsoq', 45000], ['Kabob', 'kabob', 'Ko‘mirda pishgan uch six, piyoz', 54000], ['Manti', 'manti', 'Yetti dona, bug‘da pishgan', 42000], ['Lag‘mon', 'lagmon', 'Cho‘zma xamir, sabzavot, go‘sht', 40000], ['Achchiq-chuchuk', 'salat', 'Pomidor, piyoz, achchiq qalampir', 18000], ['Ko‘k choy', 'choy', 'Bir choynak', 8000]]
  },
  istanbul: {
    name: 'Istanbul', dish: 'Kabob', kitchen: 'Turk taomlari', line: 'Do‘stlar davrasi va uzoq nonushta uchun.',
    about: 'Turk oshxonasi, shirinliklari va bolalar maydonchasi bor. Nonushta 7:00 dan 12:00 gacha beriladi.',
    address: 'Islom Karimov ko‘chasi, 4A', area: 'Mingchinor mahallasi', lat: 41.0077, lon: 71.6274,
    map: 'https://yandex.com/maps/org/istanbul/104705314437/', open: 420, close: 1380,
    phones: [['+998953030888', '+998 95 303 08 88'], ['+998953070888', '+998 95 307 08 88']], rate: '5,0', count: '1 079', food: 83, mood: 94, staff: 77,
    know: 'Kutish vaqti haqida fikrlar bo‘lingan, tig‘iz paytda oldindan qo‘ng‘iroq qiling.',
    reviews: [
      ['Shahardagi eng yaxshi turk restoranlaridan biri. Hammasi doim mazali, xizmat a’lo.', 'Kamil Latipov'],
      ['Bu restoranni juda yaxshi ko‘raman: taomlari mazali, hammasi yangi. Xodimlari xushmuomala.', 'Diana Azizova'],
      ['Eng sevimli joyim, doim shu yerda dam olaman va sizga ham tavsiya qilaman.', 'Bobur Bozorov']
    ],
    menu: [['Adana kabob', 'kabob', 'Qiyma go‘sht, lavash, sumaxli piyoz', 62000], ['Iskandar kabob', 'iskandar', 'Yupqa go‘sht, pomidor sousi, qatiq', 72000], ['Pide', 'pide', 'Go‘shtli va pishloqli, ikki dona', 48000], ['Istanbul pitsa', 'pitsa', 'Pishloq, kolbasa, ko‘kat', 69000], ['Yasmiq sho‘rva', 'mercimek', 'Qizil yasmiq, limon', 28000], ['Baklava', 'baklava', 'Pistali, to‘qqiz bo‘lak', 45000]]
  },
  mashriq: {
    name: 'Al-Mashriq', dish: 'Sho‘rva', kitchen: 'Milliy taomlar', line: 'Tez, to‘yimli va hamyonbop tushlik uchun.',
    about: 'Ko‘p yillik milliy taomlar oshxonasi. Mehmonlar sho‘rvasini, kabobini va tanlovi kengligini aytadi.',
    address: 'Diyonat ko‘chasi, 26', area: '2-kichik nohiya', lat: 40.9965, lon: 71.5909,
    map: 'https://yandex.com/maps/org/almashriq/229070893207/', open: 480, close: 1320, closeGuess: true,
    phones: [], rate: '5,0', count: '1 591', food: 89, mood: 87, staff: 64,
    know: 'Xizmat haqida fikrlar har xil: maqtaganlar ham, norozilar ham bor.',
    reviews: [
      ['Taomlari mazali. Tanlov shunchalik kengki, tushlikka nima olishni bilmay qolasiz.', 'Dilya Abdullayeva'],
      ['Ajoyib! Qatirma, salat, non: hammasi juda mazali va yangi.', 'Sergey K.'],
      ['Taomlari yaxshi, narxlari ma’qul.', 'Bektosh Abduhamidov']
    ],
    menu: [['Qaynatma sho‘rva', 'shorva', 'Go‘sht, kartoshka, sabzi, ko‘kat', 32000], ['Mastava', 'mastava', 'Guruchli sho‘rva, qatiq', 26000], ['Palov', 'palov', 'Bir kishilik porsiya', 35000], ['Somsa', 'somsa', 'Tandirda pishgan, uch dona', 27000], ['Manti', 'manti', 'Yetti dona, bug‘da pishgan', 35000], ['Ko‘k choy', 'choy', 'Bir choynak', 5000]]
  }
};

// Har javob uchun ball: [Zamin, Istanbul, Al-Mashriq] va tavsiyada aytiladigan sabab
const QUIZ = [
  ['Kim bilan borasiz?', [
    ['Oilam bilan', [3, 2, 1], 'oila bilan borasiz'],
    ['Do‘stlar bilan', [1, 3, 1], 'do‘stlar bilan yig‘ilasiz'],
    ['Yolg‘iz yoki hamkasb bilan', [0, 1, 3], 'qisqa tanaffusga chiqasiz']]],
  ['Nima yegingiz kelyapti?', [
    ['Palov va go‘shtli taom', [4, 0, 2], 'palov va go‘sht tusadi'],
    ['Turkcha kabob, shirinlik', [1, 4, 0], 'turk taomi tusadi'],
    ['Issiq sho‘rva, milliy taom', [1, 0, 4], 'issiq sho‘rva tusadi']]],
  ['Kayfiyat qanday bo‘lsin?', [
    ['Bamaylixotir oqshom', [3, 2, 0], 'shoshilmoqchi emassiz'],
    ['Gavjum, quvnoq davra', [1, 3, 1], 'gavjum davrani xohlaysiz'],
    ['Tez va hamyonbop', [0, 0, 3], 'tez va hamyonbop bo‘lsin deysiz']]]
];
