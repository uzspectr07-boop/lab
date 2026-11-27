# 🛠️ AETHER LAB — qurilish yo'li (devlog)

Bu hujjat labni g'oyadan to hozirgi holatgacha qanday qurganimizning yozuvi:
qaror va iteratsiyalar, nega shunday qilingani, va yakuniy dizayn.

---

## 0. Boshlanishi — mentor topshirig'i

Mentor: *"bizga zaif sayt qurib kelinglar"*. Men (foydalanuvchi) tayyor saytni lab
ichiga qo'yib ishlatmoqchi bo'ldim. Birinchi: `~/Downloads` dagi **AeroType — Samolyotlar
Jangi** (React/Express/Firebase typing-game) ni o'rganib chiqdik.

**AeroType tahlili:** admin email tasdiqsiz beriladigan kritik kamchilik, reytingни aldash,
`uid` leak va h.k. topildi. Lekin u **Firebase'ga bog'liq** (offline lab uchun noqulay) va
foothold'i client-side edi. Shuning uchun qaror: **tayyor saytni emas, noldan zaif sayt
quramiz** — to'liq o'zini ushlaydigan, Docker'da ko'tariladigan boot2root.

---

## 1. CVE tadqiqi (sentabr–noyabr 2026)

Noyabr oyidagi zaifliklardan lab g'oyalarini qidirdik (10 → 5 → 1):

- **ExcelJS ≤4.4.0 prototype pollution** — `CVE-2026-128337` / `CVE-2026-128336` (noyabr 2026)
- Vite fayl-o'qish (CVE-2026-112947), Laravel object injection (CVE-2026-128083),
  ASP.NET deserializatsiya (CVE-2026-131914), Node Nov CVE'lar, PapaParse ReDoS...

**Tanlov:** `CVE-2026-128337` — chunki (a) `exceljs@4.4.0` haqiqatan ishlatiladigan fayl-yuklash
yuzasiga ulanadi, (b) noyabr oyida, (c) prototype pollution → RCE'ga toza zanjir beradi.

---

## 2. v1 — AETHER (foothold + oddiy privesc)

**Sayt:** "AETHER Analytics" — zamonaviy dark data-dashboard (Express + EJS + ExcelJS).

**Foothold zanjiri (asosiy kashfiyot):**
```
.xlsx (__settings__ varag'i) → exceljs 4.4.0 parse → deepSet (deep-merge) → Object.prototype IFLOSLANADI
→ ejs.render(tpl, data, {}) → RCE
```
**Muhim texnik nuqta:** EJS 3.1.9 eski `outputFunctionName` gadjetini **yamagan** ("not a valid
JS identifier"). Manbani o'qib (`ejs.js` ~636-satr) ishlaydigan gadjetni topdik:
`opts.client=true` bo'lsa EJS `escapeFunction` **satrini** kompilyatsiya funksiyasiga qo'yadi →
`__proto__.client=true` + `__proto__.escapeFunction="1; return <kod>"` orqali RCE. Jonli test bilan tasdiqlandi.

**Privesc v1:** root har ~30s `tar -czf ... *` ni upload papkasidan ishga tushiradi →
**tar wildcard injection** (`--checkpoint-action`) → suid bash → root. Jonli konteynerda ikkala flag olindi.

---

## 3. Qiyinlashtirish (v2)

Lab "juda oson/chiziqli" edi. Uch o'zgarish:
1. **Mass assignment** (CWE-915): import `analyst` rolini talab qiladi; `PUT /api/settings`
   yuborilgan `role` ni ham qabul qiladi → viewer→analyst.
2. **BLIND foothold:** import endi natija qaytarmaydi (`{status:queued}`) → teskari shell shart
   ("nimadir yozsa — `id` — keyin ko'rinadi").
3. **Privesc'ni yashirish:** tar loop `/srv/exchange` ga ko'chdi, ~60s, pspy bilan topiladi;
   chalg'ituvchi suid qo'shildi.

---

## 4. Ko'p sahifali sayt

Faqat login ko'rinayotgani uchun sayt **11 ko'rinishli** haqiqiy mahsulotga aylantirildi:
Home · Product · Pricing · Docs · Changelog · Login + dashboard (Overview · Datasets · Reports ·
Audience · Team · Settings). Zaiflik (import) ko'p funksiya ichiga **ko'mildi**; Docs/Changelog
recon ishoralari berdi.

---

## 5. v3 — 3 bosqichli redesign (asosiy yakuniy versiya)

Lab tez o'tib ketayotgani uchun **oraliq user** qo'shildi va **web→root yorlig'i (tar) olib
tashlandi**. Yagona yo'l — 3 bosqich:

```
STAGE 1 (web → user flag)
  register(viewer) → import 403 → PUT /api/settings {"role":"analyst"} [MASS ASSIGNMENT]
  → .xlsx(__settings__) → ExcelJS PP → EJS RCE [BLIND] → teskari shell (web) → user.txt
  + ops-notes.md (keyingi bosqich ishorasi)

STAGE 2 (web → oraliq user: SSH + hydra)
  Team sahifasi (20 user) → `infra` = nsaidov → profilida parol YARMI "Str4tusCloud" + 3-xonali PIN
  → hydra ssh brute → Str4tusCloud729 → ssh nsaidov@T:2222

STAGE 3 (oraliq user → root)
  sudo -l → python3 /usr/local/sbin/maintenance.py → /opt/aether/plugins import HIJACK (exploit yoziladi)
  → aether_plugin.py root sifatida /root/.master.cred ni o'qiydi → su root → root.txt
```

**Nega shunday:** foydalanuvchi aynan shuni so'radi — yo'lni cho'zish, oraliq SSH user, hydra bilan
parolning yarmini topish (yarmi brauzer profilidan, yarmi brute), va root uchun **o'zi exploit yozishi**.

Barcha bosqichlar haqiqiy konteynerda tasdiqlandi (SSH login, sudo plugin hijack → root cred, `su root` → root.txt).

---

## 6. GitHub + yashirin izlar + qo'llanmalar

- **GitHub:** repo `https://github.com/uzspectr07-boop/lab` ga push qilindi.
- **Yashirin CVE izlari:** `#/docs` (CVE-2026-128337) va `#/pricing` (CVE-2026-128336) sahifa
  manbasida (DevTools bilan topiladi) — recon easter-egg.
- **Yashirin repo havolasi:** har ochiq sahifa footer'ida "lab mirror" (`opacity:0`), hover/select
  bilan chiqadi — ko'rinmaydigan, lekin topilsa ishlaydi.
- **Qo'llanmalar:** `TOPSHIRIQ.md` (o'quvchi), `MENTOR.md` (o'qituvchi), `QOLLANMA.md` (birlashgan),
  `WALKTHROUGH.md` (to'liq yechim), `README.md` (CVE bo'limi bilan).

---

## 7. Yakuniy holat

**Stack:** Node.js 24 · Express · EJS 3.1.9 · ExcelJS 4.4.0 · OpenSSH · sudo/python3 · Docker.
**Portlar:** 8080 (web), 2222 (ssh). **Qiyinlik:** Hard.

**Asoslangan zaifliklar:** 1 CVE + 4 CWE
- **CVE-2026-128337** (+128336) — ExcelJS prototype pollution (anchor)
- CWE-915 (mass assignment), CWE-1321 (EJS gadjet/PP→RCE), CWE-521/200 (SSH brute/info leak),
  CWE-426/250 (sudo Python module hijack)

**Flaglar/credlar:** `flags/` va `WALKTHROUGH.md` da. SSH `nsaidov:Str4tusCloud729`, root `/root/.master.cred`.

**Fayllar:** `app/` (sayt), `box/` + `Dockerfile` + `entrypoint.sh` (infratuzilma),
`exploit/` (make_xlsx.py+run.sh, stage2_hydra.sh, stage3_plugin.py), `flags/`, hujjatlar.

**Ishga tushirish:**
```bash
docker compose up -d --build     # web :8080, ssh :2222
docker compose down              # to'xtatish
```

---

*Devlog tugadi. Bu hujjat labning g'oyadan yakuniy 3-bosqichli versiyagacha bo'lgan yo'lini qamraydi.*
