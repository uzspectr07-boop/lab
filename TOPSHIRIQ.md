# 🛩️ AETHER — Topshiriq (o'quvchilar uchun)

> Bu **boot2root** turidagi mashina. Maqsad — ikkita flagni topish.
> Flaglar `MS{...}` ko'rinishida.

---

## Ssenariy

**AETHER Analytics** — kompaniyalar uchun ma'lumot tahlili (data-dashboard) sayti.
Analitiklar hisobotlarini `.xlsx` ko'rinishida yuklaydi, tizim ularni o'qib "preview" chiqaradi.

Sizni bu kompaniyaga **xavfsizlik auditi** uchun yolladilar. Ruxsat berilgan: saytni
sinang, serverga kiring va qancha chuqur borishingizni isbotlang.

**Nishon:** `http://<IP>:8080` · SSH: `<IP>:2222`

---

## Maqsad — 2 ta flag, 3 bosqich

| Flag | Qayerda | Bosqich |
|------|---------|---------|
| `user.txt` | oddiy foydalanuvchi uyida | 1. Web foothold |
| `root.txt` | `/root` ichida | 2–3. Lateral → Root |

Ikkala flagni ham topib, qisqa hisobot bilan topshiring.

---

## Umumiy yo'nalish

1. **Recon.** Saytni to'liq kezing (Home · Product · Pricing · **Docs** · Changelog).
   Ro'yxatdan o'ting, ichkariga kiring, har bir bo'limni sinang. Sahifalarni
   **diqqat bilan** ko'ring — ba'zi narsalar birinchi qarashda ko'rinmaydi.
2. **Foothold.** Sayt foydalanuvchidan **fayl** qabul qiladigan joyni toping. O'sha
   fayl serverda qanday qayta ishlanadi? Ichiga nimadir "qo'shib" yuborib bo'ladimi?
   Bu yerda serverda **kod ishga tushirish (RCE)** imkoniyati bor.
3. **User flag.** Shell oling, `user.txt`ni o'qing va ichidagi/yondagi **ishorani** toping.
4. **Lateral.** Ishora sizni **keyingi foydalanuvchiga** olib boradi — uni **SSH** orqali oling.
5. **Root.** Oraliq user nimani `sudo` bilan ishlata oladi? Kerak bo'lsa **o'zingiz
   kichik exploit yozib**, root bo'ling va `root.txt`ni o'qing.

---

## Ishoralar (kerak bo'lganda ketma-ket oching)

<details><summary>Ishora 1 — kirish roli (import 403 bersa)</summary>
Import "analyst" rolini talab qiladi (<code>GET /api/me</code> rolingizni ko'rsatadi).
Profilni yangilash (<code>PUT /api/settings</code>) faqat ism/zonani qabul qiladimi —
yoki siz yuborgan boshqa maydonlarni ham? (<b>mass assignment</b>).
</details>

<details><summary>Ishora 2 — foothold va BLIND</summary>
"Import dataset" (analyst). <code>.xlsx</code> ichida <code>__settings__</code> varag'i
ham bo'lishi mumkin; server uni obyektga <b>birlashtiradi</b> → <b>Prototype Pollution →
EJS RCE</b>. Javob natijani ko'rsatmaydi (<b>blind</b>): <b>teskari shell</b> oling,
keyin <code>id</code> yozing. Qaysi kutubxona versiyasi zaif — buni sahifalar ham "shivirlaydi".
</details>

<details><summary>Ishora 3 — lateral (SSH + hydra)</summary>
Web shell'da qolgan ops yozuvini (<code>ops-notes.md</code>) o'qing → ilovaning <b>Team</b>
sahifasida <code>infra</code> tagli user bor; profilida SSH parolining <b>yarmi</b>
(<code>Str4tusCloud</code>) va 3-xonali PIN haqida yozilgan. Qolgan PIN'ni <b>hydra</b>
bilan SSH (port <b>2222</b>) orqali toping, keyin <code>ssh</code> qiling.
</details>

<details><summary>Ishora 4 — root (sudo + exploit)</summary>
Oraliq user sifatida <code>sudo -l</code> qiling. Root ishlatadigan
<code>python3 .../maintenance.py</code> qaysi papkadan <b>modul import</b> qiladi va
siz (<code>ops</code> guruhi) o'sha papkaga yoza olasizmi? O'sha modulni (exploit) yozing →
u root sifatida bir maxfiy faylni o'qiydi → <code>su root</code>.
</details>

---

## Vositalar (Kali)

- Brauzer + **DevTools (F12)** — sahifalarni "kavlash" uchun.
- `curl` — API bilan ishlash · `nc` — reverse shell tinglash.
- `hydra` — SSH parol brute (port 2222) · `ssh` — oraliq userga kirish.
- Serverda: `sudo -l`, `ps -ef`, `/proc`, `find / -writable` — enumeratsiya.

---

## Topshirish

```
user flag: MS{......}
root flag: MS{......}
+ qisqa hisobot: har bosqichni qanday o'tdingiz (buyruqlar, skrinshot).
```

Omad! 🛩️  Qiyinlik: **Hard**.
