import json
import csv
import os
from datetime import datetime

# Konfigurasi Path Penyimpanan
DATA_DIR = "data"
BARANG_FILE = os.path.join(DATA_DIR, "barang.json")
TRANSAKSI_FILE = os.path.join(DATA_DIR, "transaksi.csv")

# =========================
# UTILITIES
# =========================
def ensure_data_dir():
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR, exist_ok=True)

def input_non_empty(prompt: str) -> str:
    while True:
        s = input(prompt).strip()
        if s:
            return s
        print("Input tidak boleh kosong.")

def input_int(prompt: str, min_val=None, max_val=None) -> int:
    while True:
        try:
            val = int(input(prompt).strip())
            if min_val is not None and val < min_val:
                print(f"Nilai minimal adalah {min_val}.")
                continue
            if max_val is not None and val > max_val:
                print(f"Nilai maksimal adalah {max_val}.")
                continue
            return val
        except ValueError:
            print("Harus berupa bilangan bulat.")

def input_float(prompt: str, min_val=None) -> float:
    while True:
        try:
            val = float(input(prompt).strip())
            if min_val is not None and val < min_val:
                print(f"Nilai minimal adalah {min_val}.")
                continue
            return val
        except ValueError:
            print("Harus berupa angka (contoh: 12000 atau 12000.5).")

def format_rupiah(x: float) -> str:
    return f"{int(round(x)):,}".replace(",", ".")

# =========================
# DATA BARANG (JSON)
# =========================
def load_barang() -> list[dict]:
    ensure_data_dir()
    if not os.path.exists(BARANG_FILE):
        save_barang([])
        return []
    with open(BARANG_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def save_barang(barang_list: list[dict]) -> None:
    ensure_data_dir()
    with open(BARANG_FILE, "w", encoding="utf-8") as f:
        json.dump(barang_list, f, ensure_ascii=False, indent=2)

def find_barang_by_kode(barang_list: list[dict], kode: str) -> dict | None:
    kode = kode.strip().lower()
    for b in barang_list:
        if b["kode"].lower() == kode:
            return b
    return None

def tampil_barang(barang_list: list[dict]) -> None:
    if not barang_list:
        print("\n[!] Data barang masih kosong.\n")
        return
    print("\n=== DAFTAR BARANG ===")
    print(f"{'No':<4} {'Kode':<10} {'Nama':<25} {'Harga':>12} {'Stok':>6}")
    print("-" * 65)
    for i, b in enumerate(barang_list, start=1):
        print(f"{i:<4} {b['kode']:<10} {b['nama']:<25} {format_rupiah(b['harga']):>12} {b['stok']:>6}")
    print("-" * 65)

def tambah_barang(barang_list: list[dict]) -> None:
    print("\n=== TAMBAH BARANG ===")
    kode = input_non_empty("Kode barang: ").upper()
    if find_barang_by_kode(barang_list, kode) is not None:
        print("[!] Kode sudah ada. Gunakan menu update.")
        return
    nama = input_non_empty("Nama barang: ")
    harga = input_float("Harga (angka): ", min_val=0)
    stok = input_int("Stok awal: ", min_val=0)
    barang_list.append({"kode": kode, "nama": nama, "harga": harga, "stok": stok})
    save_barang(barang_list)
    print("[✓] Barang berhasil ditambahkan.")

def update_barang(barang_list: list[dict]) -> None:
    print("\n=== UPDATE BARANG ===")
    kode = input_non_empty("Masukkan kode barang: ").upper()
    b = find_barang_by_kode(barang_list, kode)
    if b is None:
        print("[!] Barang tidak ditemukan.")
        return
    print(f"Barang ditemukan: {b['kode']} - {b['nama']} (Harga {format_rupiah(b['harga'])}, Stok {b['stok']})")
    print("1) Update harga")
    print("2) Update stok (tambah/kurang)")
    pilih = input_int("Pilih (1/2): ", min_val=1, max_val=2)
    if pilih == 1:
        b["harga"] = input_float("Harga baru: ", min_val=0)
        save_barang(barang_list)
        print("[✓] Harga berhasil diupdate.")
    else:
        delta = input_int("Masukkan perubahan stok (contoh: 5 atau -3): ")
        if b["stok"] + delta < 0:
            print("[!] Stok tidak boleh negatif.")
            return
        b["stok"] += delta
        save_barang(barang_list)
        print("[✓] Stok berhasil diupdate.")

def cari_barang(barang_list: list[dict]) -> None:
    print("\n=== CARI BARANG ===")
    keyword = input_non_empty("Masukkan kode/nama (keyword): ").lower()
    hasil = [b for b in barang_list if keyword in b["kode"].lower() or keyword in b["nama"].lower()]
    if not hasil:
        print("[!] Tidak ada hasil pencarian.")
        return
    tampil_barang(hasil)

# =========================
# TRANSAKSI (CSV)
# =========================
def init_transaksi_file_if_needed():
    ensure_data_dir()
    if not os.path.exists(TRANSAKSI_FILE):
        with open(TRANSAKSI_FILE, "w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(["waktu", "id_transaksi", "kode", "nama", "qty", "harga", "subtotal", "total_transaksi"])

def generate_id_transaksi() -> str:
    return datetime.now().strftime("TRX%Y%m%d%H%M%S")

def rollback_stok(barang_list: list[dict], keranjang: list[dict]) -> None:
    for item in keranjang:
        b = find_barang_by_kode(barang_list, item["kode"])
        if b: b["stok"] += item["qty"]
    save_barang(barang_list)

def tampil_struk(keranjang: list[dict], total: float, diskon: float, total_bayar: float) -> None:
    print("\n" + "="*21 + " STRUK " + "="*22)
    print(f"{'Kode':<8} {'Nama':<20} {'Qty':>3} {'Harga':>10} {'Sub':>12}")
    print("-" * 60)
    for item in keranjang:
        print(f"{item['kode']:<8} {item['nama']:<20} {item['qty']:>3} {format_rupiah(item['harga']):>10} {format_rupiah(item['subtotal']):>12}")
    print("-" * 60)
    print(f"{'Total':<35} Rp{format_rupiah(total):>12}")
    print(f"{'Diskon':<35} Rp{format_rupiah(diskon):>12}")
    print(f"{'Total Bayar':<35} Rp{format_rupiah(total_bayar):>12}")
    print("="*50 + "\n")

def simpan_transaksi_csv(keranjang: list[dict], total_transaksi: float) -> None:
    init_transaksi_file_if_needed()
    trx_id = generate_id_transaksi()
    waktu = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(TRANSAKSI_FILE, "a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        for item in keranjang:
            writer.writerow([waktu, trx_id, item["kode"], item["nama"], item["qty"], item["harga"], item["subtotal"], total_transaksi])

def proses_transaksi(barang_list: list[dict]) -> None:
    if not barang_list:
        print("\n[!] Data barang kosong.\n")
        return
    print("\n=== TRANSAKSI PENJUALAN (Ketik 'SELESAI' untuk mengakhiri) ===")
    keranjang = []
    while True:
        kode = input("Kode barang: ").strip().upper()
        if kode == "SELESAI": break
        if not kode: continue
        b = find_barang_by_kode(barang_list, kode)
        if not b:
            print("[!] Kode tidak ditemukan.")
            continue
        if b["stok"] <= 0:
            print("[!] Stok habis.")
            continue
        qty = input_int(f"Qty ({b['nama']}, Stok {b['stok']}): ", min_val=1)
        if qty > b["stok"]:
            print("[!] Qty melebihi stok.")
            continue
        b["stok"] -= qty
        keranjang.append({"kode": b["kode"], "nama": b["nama"], "qty": qty, "harga": b["harga"], "subtotal": qty * b["harga"]})
        print("[✓] Masuk keranjang.")
    
    if not keranjang: return
    total = sum(i["subtotal"] for i in keranjang)
    diskon = 0.0
    if input("Pakai diskon? (y/n): ").lower() == 'y':
        persen = input_float("Persen (0-100): ", min_val=0)
        diskon = total * (min(persen, 100) / 100)
    
    total_bayar = total - diskon
    tampil_struk(keranjang, total, diskon, total_bayar)
    
    bayar = input_float("Uang bayar: ", min_val=0)
    if bayar < total_bayar:
        print("[!] Uang kurang. Batalkan transaksi...")
        rollback_stok(barang_list, keranjang)
    else:
        print(f"Kembalian: Rp{format_rupiah(bayar - total_bayar)}")
        simpan_transaksi_csv(keranjang, total_bayar)
        save_barang(barang_list)
        print("[✓] Transaksi berhasil.")

def tampil_riwayat_transaksi():
    init_transaksi_file_if_needed()
    with open(TRANSAKSI_FILE, "r", encoding="utf-8") as f:
        reader = list(csv.DictReader(f))
        if not reader:
            print("\n[!] Belum ada transaksi.\n")
            return
        print("\n=== RIWAYAT TRANSAKSI (TERAKHIR) ===")
        print(f"{'Waktu':<19} {'ID':<16} {'Kode':<8} {'Qty':>3} {'Subtotal':>12}")
        print("-" * 75)
        for r in reader[-20:]:
            print(f"{r['waktu']:<19} {r['id_transaksi']:<16} {r['kode']:<8} {r['qty']:>3} {format_rupiah(float(r['subtotal'])):>12}")

def rekap_total_pendapatan():
    init_transaksi_file_if_needed()
    totals = {}
    with open(TRANSAKSI_FILE, "r", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            totals[r["id_transaksi"]] = float(r["total_transaksi"])
    if not totals:
        print("\n[!] Belum ada data.\n")
        return
    print(f"\n=== REKAP ===\nJumlah Transaksi: {len(totals)}\nTotal Pendapatan: Rp{format_rupiah(sum(totals.values()))}\n")

# =========================
# MENU
# =========================
def menu():
    while True:
        barang_list = load_barang()
        print("=== SISTEM KASIR UMKM MADURA MAKMUR JAYA CIREBON ===")
        print("1) Tampilkan barang\n2) Tambah barang\n3) Update barang\n4) Cari barang")
        print("5) Transaksi penjualan\n6) Riwayat transaksi\n7) Rekap pendapatan\n0) Keluar")
        pilih = input("Pilih menu: ")
        if pilih == "1": tampil_barang(barang_list)
        elif pilih == "2": tambah_barang(barang_list)
        elif pilih == "3": update_barang(barang_list)
        elif pilih == "4": cari_barang(barang_list)
        elif pilih == "5": proses_transaksi(barang_list)
        elif pilih == "6": tampil_riwayat_transaksi()
        elif pilih == "7": rekap_total_pendapatan()
        elif pilih == "0": break
        else: print("[!] Menu tidak valid.")

if __name__ == "__main__":
    menu()