# AETHER — Topshiriq (o'quvchilar uchun)

> Bu mashina **boot2root** turidagi. Maqsad: ikkita flagni topish va topshirish.
> Flaglar `MS{...}` ko'rinishida.

---

## Ssenariy

"**AETHER Analytics**" — kompaniyalar uchun ma'lumot tahlili (data dashboard) sayti.
Analitiklar hisobotlarini `.xlsx` fayl ko'rinishida yuklaydi, tizim esa ularni o'qib
chiroyli "preview" chiqaradi.

Sizni bu kompaniyaga **xavfsizlik auditi** uchun yolladilar. Ruxsat berildi: saytni
sinab ko'ring, serverga kiring va qancha chuqur borishingiz mumkinligini isbotlang.

**Nishon:** `http://<MASHINA_IP>:8080`

---

## Maqsad

| Bosqich | Flag | Qayerda |
|---|---|---|
| 1. Serverga kirish (foothold) | `user.txt` | oddiy foydalanuvchi uyida |
| 2. Root huquqini olish (privesc) | `root.txt` | `/root` ichida |

Ikkala flagni ham topib, o'qituvchiga topshiring.

---

## Nima qilish kerak (umumiy yo'nalish)

1. **Razvedka (recon).** Saytni ko'ring. Qanday texnologiya? Qanday API uchlari bor?
   Ro'yxatdan o'ting, ichkariga kiring, har bir funksiyani sinab ko'ring.
2. **Zaif nuqtani toping.** Sayt foydalanuvchidan **fayl** qabul qiladigan joy bor.
   O'sha fayl serverda qanday qayta ishlanadi? Fayl ichiga nimadir "qo'shib" yuborib
   bo'ladimi? Bu yerda serverda **kod ishga tushirish (RCE)** imkoniyati yashiringan.
3. **Foothold → user flag.** Zaiflikdan foydalanib serverda buyruq ishga tushiring,
   teskari shell (reverse shell) oling va `user.txt` ni o'qing.
4. **Ishorani toping.** Web shell'da qoldirilgan ops yozuvini o'qing — u sizni
   **keyingi foydalanuvchiga** yo'naltiradi.
5. **Lateral (oraliq user).** Saytdagi jamoa ro'yxatidan kerakli foydalanuvchini va
   uning parolining **yarmini** toping; qolganini **hydra** bilan **SSH** orqali toping
   va o'sha userga kiring.
6. **Privesc → root flag.** Oraliq user nimalarni `sudo` bilan ishlata oladi? Kerak
   bo'lsa **o'zingiz kichik exploit yozib**, root sifatida bir faylni o'qing va
   `/root/root.txt` gacha yeting.

---

## Yordam beradigan vositalar (Kali)

- Brauzer + `curl` — API bilan ishlash.
- `nc` (netcat) — reverse shell tinglash.
- `hydra` — SSH parol brute (port 2222).
- `ssh` — oraliq userga kirish. `sudo -l`, `/proc`, `find / -writable` — enumeratsiya.
- `pspy` — root jarayonlarni (cron/loop) kuzatish uchun juda foydali.
- Serverda: `ps -ef`, `ls -la`, `/proc/<pid>/cwd`, `find / -writable` — enumeratsiya.

---

## Ishoralar (kerak bo'lsa ketma-ket oching)

<details><summary>Ishora 1 — kirish roli (import 403 bersa)</summary>
Import "analyst" rolini talab qiladi (<code>GET /api/me</code> rolingizni ko'rsatadi).
Profilni yangilash (<code>PUT /api/settings</code>) faqat ism/zonani qabul qiladimi —
yoki siz yuborgan boshqa maydonlarni ham? (<b>mass assignment</b>).
</details>

<details><summary>Ishora 2 — foothold qayerda?</summary>
"Import dataset" (analyst). <code>.xlsx</code> ichida "sozlama" (<code>__settings__</code>)
varag'i ham bo'lishi mumkin; server uni obyektga <b>birlashtiradi</b>.
</details>

<details><summary>Ishora 3 — zaiflik sinfi (va BLIND)</summary>
<b>Prototype Pollution</b> → <b>EJS template RCE</b>. Javob natijani ko'rsatmaydi
(<b>blind</b> — <code>{status:queued}</code>): <b>teskari shell</b> oling, keyin
<code>id</code> yozing. Kutubxona versiyalarini tekshiring (ExcelJS, EJS).
</details>

<details><summary>Ishora 4 — lateral (SSH)</summary>
Web shell'da <code>ops-notes.md</code>ni o'qing → ilovaning <b>Team</b> sahifasida
<code>infra</code> tagli user bor; uning profilida SSH parolining <b>yarmi</b>
(<code>Str4tusCloud</code>) va 3-xonali PIN haqida yozilgan. Qolgan PIN'ni
<b>hydra</b> bilan SSH (port <b>2222</b>) orqali toping, keyin <code>ssh</code> qiling.
</details>

<details><summary>Ishora 5 — root</summary>
Oraliq user sifatida <code>sudo -l</code> qiling. Root ishlatadigan
<code>python3 .../maintenance.py</code> qaysi papkadan <b>modul import</b> qiladi va
siz (<code>ops</code> guruhi) o'sha papkaga yoza olasizmi? O'sha modulni (exploit)
yozing → u root sifatida <code>/root/.master.cred</code>ni o'qiydi → <code>su root</code>.
</details>

---

## Topshirish

```
user flag: MS{......}
root flag: MS{......}
+ qisqa hisobot: qanday topdingiz (qadamlar, buyruqlar, skrinshot).
```

Omad! 🛩️
