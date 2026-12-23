# FitCraft

Brauzerda to'liq ishlaydigan aqlli garderob va virtual stilist. Kiyimlaringiz rasmlarini qo'shing, holat va ob-havoni tanlang — FitCraft o'zingizdagi buyumlardan uchta libos tuzadi. Tanlangan lookni **3D da odam ustida kiyib** ham ko'rish mumkin.

React, Tailwind CSS, Vite va Three.js bilan qurilgan. Backend yo'q: rasmlar, teglar va saqlangan looklar `localStorage` da saqlanadi.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ papkasiga statik sayt
npm test         # stilist va rang qoidalari testlari
```

## Ilova nimalar qiladi

- **Garderob** — rasmlarni tortib tashlash yoki tanlab qo'shish; toifa, uslub, mavsum va rang bo'yicha filtrlar. O'nta tayyor namuna buyum bilan boshlash mumkin.
- **Look yaratish** — holat (har kuni, ish, uchrashuv, kechki chiqish, sport) va ob-havo (issiq, mo'tadil, sovuq) tanlanadi, uchta tayyor libos sarlavha, izoh va rang uyg'unligi chizig'i bilan ko'rsatiladi.
- **3D kiyib ko'rish** — har bir look ostidagi tugma orqali libos odam modelida (ayol yoki erkak) uch o'lchovda ochiladi: kiyimlar garderobdagi ranglari bilan bo'yaladi, modelni sichqoncha bilan aylantirish mumkin. Yuklangan rasmdagi buyumlar eng yaqin kiyim shaklida ko'rsatiladi.
- **Saqlanganlar** — yoqqan looklar shu yerda saqlanadi.

## Liboslar qanday tanlanadi

Stilist qoidalarga asoslanadi — hech qanday AI xizmatiga so'rov yuborilmaydi.

1. Holat yoki ob-havoga mos kelmaydigan buyumlar chetlab o'tiladi (`src/lib/stylist.ts`).
2. Qolgan har bir ustki/pastki/poyabzal juftligi uslub, mavsum, rang uyg'unligi va ochiq-to'q kontrast bo'yicha baholanadi.
3. Rang uyg'unligi rassomlarning qizil-sariq-ko'k g'ildiragiga tayanadi: neytral ranglar, bitta urg'u, bitta rang, yaqin ranglar, qo'shimcha ranglar (`src/lib/color.ts`).
4. Uchta look bir-biridan farq qiladigan qilib tanlanadi; almashtirishda hali ko'rilmagan kombinatsiyalar afzal ko'riladi.

## Bilish kerak

- Rasmlar saqlashdan oldin 640 pikselga kichraytiriladi. Brauzerlar har bir saytga ~5 MB ajratadi — taxminan 50–100 ta rasm sig'adi.
- Brauzer sayt ma'lumotlarini tozalash garderobni o'chiradi.
- O'nta boshlang'ich buyum `src/lib/samples.ts` da, rasmlari `src/assets/samples` da.
- 3D modellar (`public/models/male.glb`, `female.glb`) MakeHuman CC0 bazaviy tana va kiyimlaridan yasalgan; kiyimlar ranglari ilovada buyum rangiga bo'yaladi.
