# Arzon Ticket — raqamli vizitka

Avia kassa (arzon aviachiptalar) kanali uchun 3D raqamli vizitka.
Qorong'i fon, brend ko'k (`#2080E0`) va yashil (`#90F000`) ranglarda, logotipga mos.

## Fayllar
- `index.html` — kartaning o'zi (barcha matn va tugmalar shu yerda)
- `logo.png` — kanal logotipi (3D aylanuvchi logo sifatida ishlatiladi)

## Ochish / ishlatish
- Oddiy: `index.html` faylini brauzerda oching.
- Lokal server: `python3 -m http.server 8080` → http://localhost:8080

## Tuzilishi (tepada 4 ta bo'lim tugmasi — tablar)
Sahifa ramkasiz. Fonda REAL FOTOGRAFIYALAR (4 bosqich: takeoff -> climb -> descent -> landing), bo'lim almashganda bulutli o'tish (cloud wipe) effekti. Rasmlar `public/assets/` papkasida (fayl nomlari o'sha papkadagi README da).
Tepadaagi tugmalar bo'limlarni almashtiradi (har bo'limda 1 "epizod"):
2. **Xizmatlar** — Arzon chiptalar, Bron va kassa, Visa yordami, Transfer
4. **Sharhlar** — chat ko'rinishidagi mijozlar fikri

3D effektlar: katta aylanuvchi 3D logo (18 qatlamli), sichqoncha/telefon harakatida egiladigan sahna.

## O'zgartirish (qayerda nima bor)
`index.html` ichida:
- **Ism / handle / tavsif** — `.name`, `.handle`, `.title` qismlarida.
- **Fon rasmlari** — `public/assets/flight-1-takeoff.jpg` ... `flight-4-landing.jpg`, o'tish uchun `clouds-wipe.jpg` (topilmasa zaxira onlayn havola ishlaydi).
- **Xizmatlar** — `.services` blokidagi `.svc` kartalar.
- **Tugmalar / havolalar** — `class="actions"` ichidagi `href` manzillari:
  - `@arzon_ticket_admin`, `@nuriddinovv_48` — Telegram havolalari
  - Kanal havolasi (`https://t.me/arzon_ticket`) — o'z kanal linkiga almashtiring
- **Mijozlar fikri** — `.chat` ichidagi `.msg` bloklari (matnni o'z sharhlaringizga almashtiring).
- **Ranglar** — fayl boshidagi `:root` ichidagi CSS o'zgaruvchilar.

## Deploy (Railway / Vercel / Netlify / GitHub Pages)
Bu papka statik sayt. Butun `avia-card/` papkasini yuklang — boshqa hech narsa kerak emas.
- **Railway:** "Deploy from repo" → root directory `avia-card`, static build.
- **Netlify / Vercel:** papkani sudrab tashlang.
- **GitHub Pages:** `avia-card/` ni repo ga push qiling va Pages manzilini shu papkaga yo'naltiring.

Logotipni almashtirish uchun `logo.png` faylini yangi rasm bilan almashtiring
(o'lchami 640x640 kvadrat bo'lsa yaxshi).
