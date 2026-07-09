# POS Kasir

Aplikasi Point of Sale berbasis web desktop dengan role Admin, Kasir, dan Operator Inventaris.

## Menjalankan project

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```

## Akun demo

| Role | Email | Password |
|---|---|---|
| Admin | `admin@poskasir.id` | `admin123` |
| Kasir | `kasir@poskasir.id` | `kasir123` |
| Operator Inventaris | `operator@poskasir.id` | `operator123` |

Auth, shift, keranjang hold, transaksi offline, dan idempotency key disimulasikan menggunakan `localStorage`.
