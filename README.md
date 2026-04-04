# Sistem Kasir Madura Makmur

Sistem Kasir Madura Makmur adalah aplikasi manajemen penjualan dan inventaris berbasis web yang dirancang untuk UMKM. Aplikasi ini memfasilitasi pencatatan barang, pemrosesan transaksi penjualan, hingga pelaporan pendapatan secara real-time.

---

## Fitur Utama

- **Dashboard Statistik**  
  Menampilkan total barang, total transaksi, total pendapatan, dan sisa stok secara ringkas.

- **Manajemen Inventaris**  
  Menambah barang baru serta memperbarui harga dan stok barang.

- **Pencarian Barang**  
  Pencarian dinamis berdasarkan kode atau nama barang.

- **Sistem Kasir (Transaksi)**  
  Keranjang belanja, validasi stok otomatis, dan perhitungan subtotal.

- **Riwayat Transaksi**  
  Menyimpan seluruh data transaksi yang telah dilakukan.

- **Rekapitulasi Pendapatan**  
  Laporan otomatis harian, mingguan, dan bulanan.

---

## Arsitektur Teknologi

| Komponen   | Teknologi |
|------------|----------|
| Backend    | Python 3 + Flask |
| Frontend   | HTML5, CSS3, Vanilla JavaScript |
| Database   | JSON (barang), CSV (transaksi) |
| Library    | FontAwesome 6.4.0 |

---

## Struktur Direktori

```
.
│
├── main.py              # Server Flask dan Logika API
├── data/                # Penyimpanan data persisten
│   ├── barang.json      # Database barang (JSON)
│   └── transaksi.csv    # Database riwayat transaksi (CSV)
├── static/
│   ├── script.js        # Logika frontend
│   └── style.css        # Desain ui
└── templates/
    └── index.html       # ui utama
```

---

## Instalasi & Menjalankan

1. Pastikan Python 3 sudah terinstall  
2. Install Flask:
   ```
   pip install flask
   ```
3. Pastikan struktur folder sesuai  
4. Jalankan aplikasi:
   ```
   python main.py
   ```
5. Buka browser:
   ```
   http://127.0.0.1:5000
   ```

---

## Dokumentasi API

| Method | Endpoint | Deskripsi |
|--------|--------|----------|
| GET | `/api/barang` | Ambil semua data barang |
| POST | `/api/barang` | Tambah barang baru |
| POST | `/api/update_barang` | Update harga atau stok |
| POST | `/api/transaksi` | Simpan transaksi & update stok |
| GET | `/api/transaksi/rekap` | Ambil rekap pendapatan |

---

## Catatan Teknis

- Sistem akan menolak transaksi jika stok tidak mencukupi  
- Pastikan folder `data/` punya izin tulis  
- Belum ada sistem autentikasi (jangan deploy ke publik)  
- Pagination: 20 item per halaman
