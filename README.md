# AETHER — vulnerable web lab (boot2root)

Zamonaviy "AETHER Analytics" nomli data-dashboard sayti. Maqsad: **user** va **root** flaglarini qo'lga kiritish.

```
MS{...}   # user.txt  — /home/web/user.txt
MS{...}   # root.txt  — /root/root.txt
```

## Ishga tushirish

```bash
cd aether-lab
docker compose up -d --build
# sayt: http://localhost:8080
```

To'xtatish / tozalash:

```bash
docker compose down
```

## Qoidalar

- Faqat o'z mashinangizda, o'rganish uchun. Flaglar `MS{...}` ko'rinishida.
- **Foothold:** sayt stackidagi bitta zaiflikni toping va undan foydalaning (hint: dataset import).
- **User flag** ichida keyingi bosqich (root) uchun ishora bor.
- **Privesc:** mexanizmi sodda, lekin ko'rish/tushunish oson emas. Enumeratsiya qiling.

Qiyinlik: **Medium**. Yechim va to'liq tahlil `WALKTHROUGH.md` da (spoiler).
