# LetterDots 🎯

LetterDots adalah aplikasi *interactive particle canvas typography* dan *typing match game* yang dibuat menggunakan **Next.js (Frontend)**, **Express.js (Backend)**, dan **Vanilla CSS**.

Aplikasi ini me-rasterisasi teks menjadi grid partikel (titik) dinamis berbasis canvas HTML5 dengan fisika interaktif (reaksi saat disentuh kursor mouse) dan mendukung mode permainan mengetik cepat yang terhubung dengan papan peringkat skor (leaderboard) yang disimpan secara dinamis di backend.

## Struktur Project

```text
LetterDots/
├── frontend/             # Next.js App Router (Port 3000)
│   ├── src/
│   │   ├── app/
│   │   │   ├── globals.css      # Styling CSS global bertema gelap modern
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx         # Halaman utama playground & game
│   │   │   └── page.module.css  # CSS Modular
│   │   └── components/
│   │       └── ParticleCanvas.tsx # Engine partikel fisika berbasis Canvas
├── backend/              # Express.js REST API (Port 5000)
│   ├── src/
│   │   ├── app.js
│   │   ├── index.js      # Titik masuk backend server
│   │   ├── controllers/
│   │   │   └── apiController.js # Logika data & file persistence scores
│   │   └── routes/
│   │       └── api.js    # Endpoint REST API (/api/health, /api/words, /api/scores)
│   └── data/
│       └── scores.json   # Penyimpanan database skor lokal (persistent)
└── package.json          # Root orchestration scripts
```

## Cara Menjalankan Project

### Prerequisites
Pastikan Anda sudah menginstal [Node.js](https://nodejs.org/).

### Menjalankan Frontend & Backend Bersamaan
Di direktori utama (`LetterDots/`), jalankan perintah berikut untuk memulai server frontend dan backend secara bersamaan:

```bash
# 1. Install semua package dependency (frontend, backend, root workspace)
npm run install:all

# 2. Jalankan server dev secara paralel
npm run dev
```

- **Frontend** akan berjalan di: [http://localhost:3000](http://localhost:3000)
- **Backend API** akan berjalan di: [http://localhost:5000](http://localhost:5000)

### Menjalankan Secara Terpisah

#### Backend
```bash
cd backend
npm install
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Fitur Utama

1. **Interactive Physics Canvas**: Partikel dot akan terpental menjauh dari kursor mouse dan kembali ke posisi asal secara mulus.
2. **Customization Sandbox**: Ubah ukuran partikel, aktifkan garis penghubung antar partikel terdekat, dan ganti palet warna tema (*Cyberpunk Neon*, *Neon Ocean*, *Golden Sunset*, *Emerald Aurora*).
3. **Type Challenge Game**: Uji kecepatan mengetik Anda! Anda diberi waktu 30 detik untuk mengetik kata yang dirender pada canvas secepat mungkin. Skor dihitung berdasarkan panjang kata.
4. **Persistent Leaderboard**: Kirim skor akhir Anda ke database JSON backend. Papan skor akan otomatis diperbarui dan disortir berdasarkan skor tertinggi.
