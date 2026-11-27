# Analisa Saham — Futuristic AI Quant Terminal

Platform analisa saham **IDX & Global Equities / Crypto** berbasis Next.js 14 App Router, Tailwind CSS, dan mesin kuantitatif multi-agen yang siap langsung di-deploy ke **Vercel**.

## Fitur Utama
- **Command Center (`/`)**: Radar pasar IDX & Global dengan sparkline neon, status AI consensus, dan Neural Core 3D Canvas.
- **AI Analyzer (`/analyze` & `/analyze/[jobId]`)**: Grafik Candlestick interaktif + EMA-20 / EMA-50 + Volume + garis TP/SL otomatis, matriks teknikal (RSI-14, MACD, ATR-14, Support/Resistance), dan konsensus 4 agen AI.
- **Active Positions (`/positions`)**: Pantau posisi aktif, eksposur portofolio, dan unrealized P&L.
- **Trade & Scan Ledger (`/history`)**: Riwayat eksekusi dan hasil pemindaian AI dengan filter status.
- **Zero-Config Vercel Deployment**: Menggunakan Next.js API Routes (`/api/market` dan `/api/analyze`) tanpa membutuhkan backend terpisah.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```

## Deploy ke Vercel
1. Hubungkan repository GitHub ini ke [Vercel](https://vercel.com/new).
2. Biarkan framework preset sebagai **Next.js** dan klik **Deploy**.
