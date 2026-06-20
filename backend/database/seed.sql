-- Dummy Data for LetterDots Blog
-- Passwords are all bcrypt hashes of 'password123' (contains letters and numbers, length 11)

INSERT INTO users (email, password, full_name, birth_place, birth_date, domicile) VALUES
('budi@example.com', '$2a$10$wN9aA75u9Rk8qV51t9Mh.e5k3GgH1B8h1gU7Jt9V8W.Z5X.rY1W.y', 'Budi Santoso', 'Jakarta', '1995-05-12', 'Bandung'),
('siti@example.com', '$2a$10$wN9aA75u9Rk8qV51t9Mh.e5k3GgH1B8h1gU7Jt9V8W.Z5X.rY1W.y', 'Siti Rahma', 'Surabaya', '1998-11-23', 'Yogyakarta'),
('felix@example.com', '$2a$10$wN9aA75u9Rk8qV51t9Mh.e5k3GgH1B8h1gU7Jt9V8W.Z5X.rY1W.y', 'Felix Kurniawan', 'Medan', '2001-08-05', 'Jakarta');

INSERT INTO articles (user_id, title, content) VALUES
(1, 'Belajar Clean Architecture di Node.js', 'Clean architecture membantu memisahkan tanggung jawab kode menjadi lapisan-lapisan terpisah seperti model, controller, dan routes. Ini membuat aplikasi lebih mudah dipelihara dan diuji.'),
(2, 'Menyelami Keindahan Yogyakarta', 'Yogyakarta menawarkan pesona budaya yang kental dan pemandangan alam yang menakjubkan. Dari Malioboro hingga candi-candi megah, selalu ada tempat untuk dijelajahi.'),
(3, 'Mengapa Memilih SQLite untuk Project Kecil?', 'SQLite adalah database relasional yang sangat ringan, tanpa server, dan mudah dikonfigurasi. Sangat cocok untuk proyek kecil hingga menengah atau aplikasi desktop.'),
(1, 'Tips Produktivitas Developer di Tahun 2026', 'Menjadi produktif bukan berarti bekerja terus-menerus. Penting untuk mengelola waktu, menggunakan tools yang tepat, dan beristirahat yang cukup agar terhindar dari burnout.');

INSERT INTO comments (article_id, user_id, content) VALUES
(1, 2, 'Artikel yang sangat bermanfaat! Penjelasannya sangat jelas.'),
(1, 3, 'Saya setuju, dengan clean architecture proyek jadi jauh lebih rapi.'),
(2, 1, 'Wah jadi kangen liburan ke Jogja lagi setelah baca ini.'),
(3, 1, 'Betul sekali, SQLite sangat praktis untuk mockup dan testing.');

INSERT INTO likes (article_id, user_id) VALUES
(1, 2),
(1, 3),
(2, 1),
(2, 3),
(3, 1),
(3, 2),
(4, 1);
