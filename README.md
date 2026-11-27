# AETHER — vulnerable web lab (3-stage boot2root)

Zamonaviy **"AETHER Analytics"** nomli data-dashboard sayti ko'rinishidagi, ataylab
zaif qilingan **boot2root** mashina. Maqsad: **user** va **root** flaglarini qo'lga kiritish.

```
MS{...}   # user.txt  — /home/web/user.txt
MS{...}   # root.txt  — /root/root.txt
```

Qiyinlik: **Hard** · 3 bosqich: **web foothold → SSH lateral → root**.

## Ishga tushirish

```bash
cd aether-lab
docker compose up -d --build
# web: http://localhost:8080      ssh: localhost:2222
```

To'xtatish: `docker compose down` · Reset: `docker compose restart`

## Asoslangan zaifliklar (CVE / CWE)

Lab **bitta CVE ustiga qurilgan**, u RCE'gacha va root'gacha klassik zaiflik
sinflari bilan bog'langan:

| # | Bosqich | Zaiflik | CVE / CWE |
|---|---------|---------|-----------|
| 1 | Rol ko'tarish | **Mass assignment** (`PUT /api/settings` `role` ni qabul qiladi) | CWE-915 |
| 2 | Foothold | **Prototype pollution** (`.xlsx` import, `exceljs@4.4.0`) → **EJS RCE** (blind) | **CVE-2026-128337** / **CVE-2026-128336** (ExcelJS ≤4.4.0, noyabr 2026); EJS gadjeti CWE-1321 |
| 3 | Lateral | Info leak + **SSH parol brute** (hydra) | CWE-200 / CWE-521 |
| 4 | Privesc | **sudo + Python module hijack** → root parolни o'qish | CWE-426 / CWE-250 |

**Asosiy (anchor) CVE:** `CVE-2026-128337` — ExcelJS ≤ 4.4.0 prototype pollution
(noyabr 2026). Loyihada `exceljs@4.4.0` haqiqatan o'rnatilgan (`app/package.json`).
Qolgan bosqichlar — alohida CVE emas, real zaiflik sinflari/usullari.

## Qoidalar

- Faqat izolyatsiya qilingan lab tarmog'ida ishlating; 8080/2222 ni internetga **ochmang**.
- Flaglar `MS{...}` ko'rinishida.
- **Foothold:** dataset import funksiyasini toping (avval analyst roli kerak).
- **User flag → Lateral:** ops yozuvi sizni keyingi foydalanuvchiga yo'naltiradi.
- **Root:** oraliq user `sudo` bilan nimani ishlata oladi? Kerak bo'lsa o'zingiz exploit yozing.

## Fayllar

- `app/` — sayt (Express + EJS + ExcelJS), `box/` + `Dockerfile` — boot2root infratuzilma.
- `TOPSHIRIQ.md` — o'quvchiga beriladigan topshiriq (spoilersiz).
- `WALKTHROUGH.md` — to'liq yechim (**spoiler**). `MENTOR.md` / `QOLLANMA.md` — o'qituvchi uchun.
- `exploit/` — `make_xlsx.py`+`run.sh` (Stage 1), `stage2_hydra.sh` (Stage 2), `stage3_plugin.py` (Stage 3).

> ⚠️ Repo'da yechim va flaglar bor — o'quvchilarga berishdan oldin repo'ni **private** qiling
> yoki yechim fayllarini olib tashlang.
