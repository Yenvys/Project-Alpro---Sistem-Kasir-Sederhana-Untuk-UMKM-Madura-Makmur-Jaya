>Sistem Kasir Madura Makmur

Sistem Kasir Madura Makmur adalah aplikasi manajemen penjualan dan inventaris berbasis web yang dirancang untuk UMKM. Aplikasi ini memfasilitasi pencatatan barang, pemrosesan transaksi penjualan, hingga pelaporan pendapatan secara real-time.

>Fitur Utama
    1. Dashboard Statistik: Menampilkan total barang, total transaksi, total pendapatan, dan sisa stok secara ringkas.
    2. Manajemen Inventaris: Mendukung penambahan barang baru serta pembaruan harga atau stok pada barang yang sudah terdaftar.
    3. Pencarian Barang: Fitur pencarian dinamis berdasarkan kode atau nama barang.
    4. Sistem Kasir (Transaksi): Pemrosesan transaksi dengan fitur keranjang belanja, validasi stok otomatis, dan perhitungan subtotal.
    5. Riwayat Transaksi: Pencatatan rincian setiap transaksi yang telah berhasil dilakukan.
    6. Rekapitulasi Pendapatan: Laporan otomatis untuk periode harian, mingguan, dan bulanan.
    
Arsitektur TeknologiAplikasi ini dibangun menggunakan tatanan teknologi sebagai berikut:
>   Komponen            Teknologi
    Backend             Python 3 dengan Flask Framework
    Frontend            HTML5, CSS3, Vanilla JavaScript
    Database            Local Storage (JSON untuk data barang, CSV untuk transaksi)
    Library             IkonFontAwesome 6.4.0

>Struktur Direktori
│
├── main.py              # Server Flask dan Logika API
├── data/                # Penyimpanan data persisten
│   ├── barang.json      # Database barang
│   └── transaksi.csv    # Database riwayat transaksi
├── static/              # Asset statis
│   ├── script.js        # Logika frontend
│   └── style.css        # Desain antarmuka
└── templates/           # File template HTML
    └── index.html       # Antarmuka utama

Instruksi Instalasi
 > Pastikan Python 3.x telah terinstal pada sistem operasi anda.
 > Instal library Flask dengan perintah : pip install flask
 > Pastikan struktur folder telah sesuai dengan direktori yang dijelaskan di atas.
 > Jalankan aplikasi dengan perintah:python main.py
 > Buka peramban dan akses alamat:http://127.0.0.1:5000
 
  Dokumentasi API
    Sistem ini menyediakan beberapa endpoint API internal:
    GET /api/barang: Mengambil seluruh data barang.
    POST /api/barang: Mendaftarkan barang baru ke sistem.
    POST /api/update_barang: Memperbarui nilai harga atau stok barang tertentu.
    POST /api/transaksi: Menyimpan data transaksi dan memperbarui stok inventaris.
    GET /api/transaksi/rekap: Mengambil ringkasan pendapatan berdasarkan rentang waktu.

    Catatan Teknis
1. Validasi Stok: Sistem menolak transaksi jika jumlah beli melebihi stok tersedia.
2. Izin Akses: Pastikan aplikasi memiliki write permission pada folder data/.
3. Keamanan: Dirancang untuk penggunaan Localhost; belum dilengkapi sistem autentikasi.
4. Pagination: Daftar barang ditampilkan dengan sistem halaman (20 item per halaman).