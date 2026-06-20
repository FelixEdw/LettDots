# 📄 Penjelasan Proyek & Express.js Clean Architecture (LetterDots)

Dokumen ini berisi panduan cara menjalankan proyek **LetterDots** serta penjelasan mendalam mengenai implementasi **Clean Architecture** pada Express.js baik secara analogi maupun teknis.

---

## 🚀 Panduan Menjalankan Proyek

### Prerequisites (Prasyarat)
Pastikan perangkat Anda sudah terinstal:
*   [Node.js](https://nodejs.org/) (Versi LTS direkomendasikan)
*   **MySQL Server** (Misalnya melalui XAMPP, Laragon, Docker, atau instalasi mandiri MySQL)

---

### 🛠️ Langkah-Langkah Menjalankan Aplikasi

#### 1. Konfigurasi Database MySQL
1.  Pastikan MySQL Server Anda telah menyala pada port `3306`.
2.  Buka file konfigurasi environment backend di: **[backend/.env](file:///c:/Users/felix/Downloads/LetterDots/backend/.env)**.
3.  Sesuaikan kredensial MySQL Anda jika berbeda dengan default:
    ```env
    DB_HOST=localhost
    DB_PORT=3306
    DB_USER=root
    DB_PASSWORD=
    DB_NAME=letterdots
    ```

#### 2. Inisialisasi Database (Seeding)
Jalankan skrip inisialisasi untuk membuat database `letterdots` secara otomatis beserta seluruh tabel dan data uji (*dummy seed*):
1.  Buka terminal pada root direktori proyek (`LetterDots/`).
2.  Jalankan perintah berikut:
    ```bash
    cd backend
    npm install
    npm run db:seed
    ```
    *Skrip inisialisasi dapat dilihat pada **[initDb.js](file:///c:/Users/felix/Downloads/LetterDots/backend/database/initDb.js)**.*

#### 3. Menjalankan Backend API Server
Setelah database diinisialisasi, jalankan server Express.js dalam mode development:
```bash
npm run dev
```
*   **Backend** akan berjalan secara lokal di: **`http://localhost:5000`**

#### 4. Menjalankan Frontend Next.js Client
Buka terminal baru di direktori root proyek (`LetterDots/`), lalu jalankan langkah berikut:
```bash
cd frontend
npm install
npm run dev
```
*   **Frontend** akan berjalan secara lokal di: **`http://localhost:3000`**

---

## 🏛️ Express.js Clean Architecture

Proyek **LetterDots** menggunakan prinsip pemisahan tanggung jawab (*Separation of Concerns*) berbasis pola Clean Architecture pada bagian Backend. Struktur ini membagi aplikasi menjadi beberapa lapisan (*layer*) mandiri yang tidak bergantung langsung satu sama lain kecuali melalui jembatan interface data.

---

### 🎭 Analogi Sederhana: Sistem Restoran Bintang Lima

Untuk memahami cara kerja Clean Architecture pada program ini, bayangkan aplikasi Anda sebagai sebuah **Restoran**:

1.  **Pelanggan / Frontend Client**: Tamu yang memesan makanan dari luar.
2.  **Routes & Middleware (Penjaga Pintu & Pelayan)**:
    *   *Penjaga Pintu* mengecek pakaian Anda dan menanyakan apakah Anda memiliki reservasi (Authentication).
    *   *Pelayan* membawakan menu dan mencatat pesanan Anda sesuai menu tertulis (Routing).
    *   *Fungsi*: Menerima request HTTP dari luar, memvalidasi apakah request memiliki izin token JWT yang sah (auth) serta validasi data masukan (validator), lalu mengarahkannya ke dapur yang tepat.
3.  **Controllers (Kepala Koki / Chef)**:
    *   *Kepala Koki* bertugas mengkoordinasikan dapur. Saat pelayan membawa pesanan *"Membuat Artikel Baru"*, Chef tidak langsung pergi ke kulkas untuk mengambil daging. Chef bertugas mengatur langkah memasak, menentukan resep logika bisnis, dan memanggil petugas gudang untuk mengambil bahan-bahan yang dibutuhkan.
    *   *Fungsi*: Memproses alur logika bisnis. Controller menerima request dari Route/Middleware, memanggil Model untuk manipulasi data, dan menyusun format response JSON untuk dikembalikan ke klien.
4.  **Models (Petugas Gudang & Lemari Es)**:
    *   *Petugas khusus gudang bahan baku* yang tahu persis letak laci penyimpanan daging sapi, sayuran, dan bumbu di dalam lemari es besar (Database). Chef tinggal berteriak meminta *"Ambilkan data user Budi"*, dan petugas gudang ini yang tahu bagaimana cara mengambilnya dengan cepat.
    *   *Fungsi*: Berinteraksi langsung dengan database SQL. Model berisi query-query mentah (seperti `SELECT`, `INSERT`, `DELETE`) dan bertugas menerjemahkan operasi database menjadi objek data yang siap diolah oleh Controller.

---

### 💻 Penjelasan Teknis & Alur Aliran Data

Secara teknis di dalam kode, pemisahan lapisan ini disusun ke dalam direktori **`backend/src`** sebagai berikut:

#### 1. Entry Point & Inisialisasi Aplikasi
*   **[index.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/index.js)**: Titik masuk utama aplikasi yang memuat konfigurasi `.env` dan menyalakan server Express pada port tertentu.
*   **[app.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/app.js)**: Mengonfigurasi Express, mengaktifkan CORS, logging parser (`morgan`), dan mendaftarkan router utama `/api`.

#### 2. Lapisan Routing (Router Layer)
Menjadi gerbang utama untuk mendefinisikan URI endpoint dan mengaitkannya dengan middleware serta controller yang sesuai.
*   **[api.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/routes/api.js)**: Induk router yang mendistribusikan request ke `/auth` atau `/articles`.
*   **[authRoutes.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/routes/authRoutes.js)** & **[articleRoutes.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/routes/articleRoutes.js)**:
    Menghubungkan jalur endpoint spesifik ke fungsi controller. Di sinilah middleware disisipkan sebagai gerbang pengaman:
    ```javascript
    router.post('/', requireAuth, createArticle);
    ```
    *(Endpoint membuat artikel diproteksi oleh middleware `requireAuth` sebelum diteruskan ke controller `createArticle`)*.

#### 3. Lapisan Penyaring & Pengaman (Middleware Layer)
Melakukan inspeksi data awal sebelum logika bisnis utama dieksekusi.
*   **[authMiddleware.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/middleware/authMiddleware.js)**: Memeriksa header `Authorization: Bearer <token>`. Jika valid, informasi user disimpan ke dalam objek `req.user`. Jika tidak valid, mengembalikan status `401 Unauthorized` secara instan.
*   **[validationMiddleware.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/middleware/validationMiddleware.js)**: Memastikan input data registrasi atau login memenuhi syarat (seperti memeriksa apakah password memiliki minimal 8 karakter serta kombinasi huruf dan angka).

#### 4. Lapisan Logika Bisnis (Controller Layer)
Mengatur respon alur data aplikasi tanpa perlu tahu bagaimana query database SQL bekerja secara mendalam.
*   **[authController.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/controllers/authController.js)** & **[articleController.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/controllers/articleController.js)**:
    Menangani aksi pengguna. Sebagai contoh, fungsi `toggleLike` pada `articleController`:
    1.  Menerima request parameter ID artikel dari Route.
    2.  Memanggil `ArticleModel.findById` untuk memastikan artikel tersebut ada.
    3.  Memanggil `LikeModel.checkLikeExists` untuk memeriksa status like pengguna saat ini.
    4.  Menjalankan perintah `LikeModel.like` atau `LikeModel.unlike` sesuai kondisi.
    5.  Mengembalikan respon status sukses JSON ke frontend.

#### 5. Lapisan Akses Data & Database Abstraction (Model Layer)
Abstraksi terendah yang memegang kendali atas struktur query SQL dan koneksi database.
*   **[db.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/models/db.js)**: Membuat koneksi pool ke MySQL Server menggunakan library `mysql2/promise`.
*   **[UserModel.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/models/UserModel.js)**, **[ArticleModel.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/models/ArticleModel.js)**, **[CommentModel.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/models/CommentModel.js)**, & **[LikeModel.js](file:///c:/Users/felix/Downloads/LetterDots/backend/src/models/LikeModel.js)**:
    Mendefinisikan fungsi manipulasi data berupa pemanggilan query SQL asinkron seperti:
    ```javascript
    create: async ({ userId, title, content }) => {
      const query = 'INSERT INTO articles (user_id, title, content) VALUES (?, ?, ?)';
      const [result] = await db.execute(query, [userId, title, content]);
      return { id: result.insertId, userId, title, content };
    }
    ```

---

## 🌟 Keuntungan Arsitektur Ini pada Proyek LetterDots
1.  **Mudah Diuji (Testability)**: Anda dapat menguji logika validasi password di middleware secara mandiri tanpa memerlukan database atau server Express berjalan.
2.  **Fleksibilitas Database**: Jika Anda memutuskan bermigrasi dari **MySQL** ke **PostgreSQL** atau **MongoDB**, Anda hanya perlu memodifikasi file di dalam direktori `models/` tanpa menyentuh sebaris kode pun di bagian `controllers/` maupun `routes/`.
3.  **Keterbacaan yang Tinggi**: Developer baru dapat langsung memetakan alur kode dengan mudah karena fungsi routing, logika respons, penyaringan keamanan, dan interaksi data fisik dipisah ke dalam modulnya masing-masing.
