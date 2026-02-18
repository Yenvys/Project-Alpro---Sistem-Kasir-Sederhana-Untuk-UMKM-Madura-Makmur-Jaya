import json
import csv
import os
from datetime import datetime, timedelta
from flask import Flask, render_template, jsonify, request

app = Flask(__name__)

DATA_DIR = "data"
BARANG_FILE = os.path.join(DATA_DIR, "barang.json")
TRANSAKSI_FILE = os.path.join(DATA_DIR, "transaksi.csv")

def init_files():
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(TRANSAKSI_FILE):
        with open(TRANSAKSI_FILE, "w", newline="", encoding="utf-8") as f:
            csv.writer(f).writerow(["waktu", "id_transaksi", "kode", "nama", "qty", "harga", "subtotal", "total_transaksi"])

def load_barang():
    init_files()
    try:
        with open(BARANG_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return []

def save_barang(data):
    init_files()
    with open(BARANG_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

def parse_date(date_str):
    try:
        return datetime.strptime(date_str, "%Y-%m-%d %H:%M:%S")
    except:
        return None

def get_time_ranges():
    now = datetime.now()
    return {
        "hari_ini": now.replace(hour=0, minute=0, second=0, microsecond=0),
        "minggu_ini": (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0),
        "bulan_ini": now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    }

def validate_barang(data):
    if any(field not in data for field in ['kode', 'nama', 'harga', 'stok']):
        return False, "Data tidak lengkap"
    if not isinstance(data['harga'], (int, float)) or data['harga'] <= 0:
        return False, "Harga harus angka positif"
    if not isinstance(data['stok'], int) or data['stok'] < 0:
        return False, "Stok harus bilangan bulat positif"
    return True, "OK"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/barang', methods=['GET', 'POST'])
def barang():
    if request.method == 'GET':
        return jsonify(load_barang())
    
    data = request.json
    valid, msg = validate_barang(data)
    if not valid:
        return jsonify({"success": False, "message": msg}), 400
    
    barang_list = load_barang()
    if any(b['kode'] == data['kode'] for b in barang_list):
        return jsonify({"success": False, "message": "Kode barang sudah ada"}), 400
    
    barang_list.append(data)
    save_barang(barang_list)
    return jsonify({"success": True, "message": "Barang berhasil ditambahkan"})

@app.route('/api/update_barang', methods=['POST'])
def update_barang():
    data = request.json
    if 'kode' not in data or 'type' not in data or 'value' not in data:
        return jsonify({"success": False, "message": "Data tidak lengkap"}), 400
    
    barang_list = load_barang()
    for b in barang_list:
        if b['kode'] == data['kode']:
            if data['type'] not in ['harga', 'stok']:
                return jsonify({"success": False, "message": "Tipe update tidak valid"}), 400
            
            value = data['value']
            if (data['type'] == 'harga' and (not isinstance(value, (int, float)) or value <= 0)) or \
               (data['type'] == 'stok' and (not isinstance(value, int) or value < 0)):
                return jsonify({"success": False, "message": f"{data['type'].title()} tidak valid"}), 400
            
            b[data['type']] = value
            save_barang(barang_list)
            return jsonify({"success": True, "message": "Barang berhasil diupdate"})
    
    return jsonify({"success": False, "message": "Barang tidak ditemukan"}), 400

@app.route('/api/transaksi', methods=['POST'])
def save_transaksi():
    data = request.json
    if 'keranjang' not in data or 'total_bayar' not in data:
        return jsonify({"success": False, "message": "Data tidak lengkap"}), 400

    init_files()

    trx_id = datetime.now().strftime("TRX%Y%m%d%H%M%S")
    waktu = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    barang_list = load_barang()
    barang_map = {b['kode']: b for b in barang_list}

    for item in data['keranjang']:
        kode = item['kode']
        qty = item['qty']

        if kode not in barang_map:
            return jsonify({
                "success": False,
                "message": f"Barang dengan kode {kode} tidak ditemukan"
            }), 400

        if barang_map[kode]['stok'] < qty:
            return jsonify({
                "success": False,
                "message": f"Stok tidak cukup untuk {barang_map[kode]['nama']}"
            }), 400

    try:
        for item in data['keranjang']:
            kode = item['kode']
            qty = item['qty']
            barang_map[kode]['stok'] -= qty
    
        save_barang(barang_list)
    
        with open(TRANSAKSI_FILE, "a", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            for item in data['keranjang']:
                writer.writerow([
                    waktu,
                    trx_id,
                    item["kode"],
                    item["nama"],
                    item["qty"],
                    item["harga"],
                    item["subtotal"],
                    data['total_bayar']
                ])
    
    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Terjadi kesalahan sistem"
        }), 500

    return jsonify({
        "success": True,
        "trx_id": trx_id
    })


@app.route('/api/transaksi/stats', methods=['GET'])
def get_transaction_stats():
    init_files()
    total_transaksi = total_pendapatan = 0
    
    if os.path.exists(TRANSAKSI_FILE):
        with open(TRANSAKSI_FILE, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            next(reader, None)
            unique_transactions = set()
            for row in reader:
                if len(row) >= 8:
                    unique_transactions.add(row[1])
                    total_pendapatan += float(row[7]) if row[7] else 0
            total_transaksi = len(unique_transactions)
    
    return jsonify({"total_transaksi": total_transaksi, "total_pendapatan": int(total_pendapatan)})

@app.route('/api/transaksi/history', methods=['GET'])
def get_transaction_history():
    init_files()
    transactions = {}
    
    if os.path.exists(TRANSAKSI_FILE):
        with open(TRANSAKSI_FILE, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            next(reader, None)
            for row in reader:
                if len(row) >= 8:
                    transactions[row[1]] = {
                        "waktu": row[0],
                        "id_transaksi": row[1],
                        "total": float(row[7]) if row[7] else 0
                    }
    
    riwayat = list(transactions.values())
    riwayat.sort(key=lambda x: x["waktu"], reverse=True)
    return jsonify(riwayat[:50])

@app.route('/api/transaksi/detail/<trx_id>', methods=['GET'])
def get_transaction_detail(trx_id):
    init_files()
    items = []
    total = 0
    
    if os.path.exists(TRANSAKSI_FILE):
        with open(TRANSAKSI_FILE, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            next(reader, None)
            for row in reader:
                if len(row) >= 8 and row[1] == trx_id:
                    items.append({
                        "kode": row[2],
                        "nama": row[3],
                        "qty": int(row[4]),
                        "harga": int(row[5]),
                        "subtotal": int(row[6])
                    })
                    total = int(row[7])
    
    return jsonify({"id_transaksi": trx_id, "items": items, "total": total})

@app.route('/api/transaksi/rekap', methods=['GET'])
def get_rekap():
    init_files()
    ranges = get_time_ranges()
    rekap = {k: {"transaksi": 0, "pendapatan": 0} for k in ranges.keys()}
    processed = {k: set() for k in ranges.keys()}
    
    if os.path.exists(TRANSAKSI_FILE):
        with open(TRANSAKSI_FILE, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            next(reader, None)
            for row in reader:
                if len(row) >= 8:
                    waktu = parse_date(row[0])
                    if not waktu:
                        continue
                    
                    trx_id, total = row[1], float(row[7]) if row[7] else 0
                    
                    for period, start_date in ranges.items():
                        if waktu >= start_date:
                            if trx_id not in processed[period]:
                                rekap[period]["transaksi"] += 1
                                processed[period].add(trx_id)
                            rekap[period]["pendapatan"] += total
    
    return jsonify(rekap)

if __name__ == '__main__':
    app.run(debug=True, port=5000)