// ==================== UTILITAS DAN KONSTAN ====================
const RUPIAH_FORMAT = { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 };
const TOAST_ICONS = {
    success: 'fa-check-circle',
    error: 'fa-times-circle',
    warning: 'fa-exclamation-triangle',
    info: 'fa-info-circle'
};

// ==================== VARIABEL GLOBAL ====================
let dataBarang = [];
let keranjang = [];
let currentPage = 1;
const ITEMS_PER_PAGE = 20;
let totalPages = 1;

// ==================== FUNGSI UTILITAS ====================
const formatRupiah = angka => {
    if (!angka || isNaN(angka)) return 'Rp 0';
    return 'Rp ' + angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const showToast = (type, title, message, duration = 3000) => {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-icon"><i class="fas ${TOAST_ICONS[type]}"></i></div>
        <div class="toast-content"><h4>${title}</h4><p>${message}</p></div>
        <button class="toast-close" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;

    container.appendChild(toast);
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, duration);
};

const showModal = (title, content, buttons = []) => {
    document.getElementById('custom-modal')?.remove();
    
    const modal = document.createElement('div');
    modal.id = 'custom-modal';
    modal.className = 'custom-modal';
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-exclamation-circle"></i> ${title}</h3>
                <button class="modal-close" id="modal-close-btn"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">${content}</div>
            ${buttons.length ? `<div class="modal-footer">${
                buttons.map((btn, i) => 
                    `<button class="btn btn-${btn.type || 'primary'}" id="${btn.id || `modal-btn-${i}`}">${btn.text}</button>`
                ).join('')
            }</div>` : ''}
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('active'), 10);
    
    modal.addEventListener('click', e => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    document.getElementById('modal-close-btn').onclick = closeModal;
    
    buttons.forEach((btn, i) => {
        const button = document.getElementById(btn.id || `modal-btn-${i}`);
        if (button && btn.onclick) {
            button.addEventListener('click', () => {
                btn.onclick();
            });
        }
    });
    
    return modal;
};

const closeModal = () => {
    const modal = document.getElementById('custom-modal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            if (modal.parentElement) {
                modal.remove();
            }
        }, 300);
    }
};

const showAlert = (type, title, message) => {
    return showModal(title, `
        <div class="modal-alert">
            <div class="modal-icon ${type}"><i class="fas ${TOAST_ICONS[type]}"></i></div>
            <h3>${title}</h3>
            <p>${message}</p>
        </div>
    `, [{ text: 'OK', type: 'primary', onclick: closeModal }]);
};

const showConfirm = (title, message, onConfirm, onCancel = closeModal) => {
    return showModal(title, `
        <div class="modal-alert">
            <div class="modal-icon warning"><i class="fas fa-question-circle"></i></div>
            <h3>${title}</h3>
            <p>${message}</p>
        </div>
    `, [
        { text: 'Batal', type: 'secondary', onclick: onCancel },
        { text: 'Ya, Lanjutkan', type: 'primary', onclick: () => { 
            if (onConfirm) onConfirm(); 
            closeModal(); 
        }}
    ]);
};

// ==================== API FUNCTIONS ====================
const api = {
    get: async (url) => {
        try {
            const response = await fetch(url);
            return await response.json();
        } catch (error) {
            console.error('API GET Error:', error);
            throw error;
        }
    },
    
    post: async (url, data) => {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error('API POST Error:', error);
            throw error;
        }
    }
};

// ==================== PAGINATION FUNCTIONS ====================
const updatePaginationInfo = (start, end) => {
    const pageInfo = document.getElementById('page-info');
    const totalItems = document.getElementById('total-items');
    
    if (pageInfo) {
        pageInfo.textContent = `${start + 1}-${end}`;
    }
    
    if (totalItems) {
        totalItems.textContent = dataBarang.length;
    }
};

const renderPaginationControls = () => {
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    const pageNumbers = document.getElementById('page-numbers');
    
    if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
    }
    
    if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages;
    }
    
    if (pageNumbers) {
        let pagesHTML = '';
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        // Tombol pertama
        if (startPage > 1) {
            pagesHTML += `<button class="page-number" onclick="goToPage(1)">1</button>`;
            if (startPage > 2) {
                pagesHTML += `<span class="page-ellipsis">...</span>`;
            }
        }
        
        // Nomor halaman
        for (let i = startPage; i <= endPage; i++) {
            pagesHTML += `
                <button class="page-number ${i === currentPage ? 'active' : ''}" 
                        onclick="goToPage(${i})">
                    ${i}
                </button>
            `;
        }
        
        // Tombol terakhir
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                pagesHTML += `<span class="page-ellipsis">...</span>`;
            }
            pagesHTML += `<button class="page-number" onclick="goToPage(${totalPages})">${totalPages}</button>`;
        }
        
        pageNumbers.innerHTML = pagesHTML;
    }
};

// Fungsi global untuk navigasi halaman
window.goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    renderDataBarang();
    
    // Scroll ke atas tabel
    const tableElement = document.getElementById('data-barang');
    if (tableElement) {
        const scrollableContent = document.querySelector('.scrollable-content');
        if (scrollableContent) {
            scrollableContent.scrollTop = 0;
        }
    }
};

// ==================== DATA MANAGEMENT ====================
const loadData = async () => {
    try {
        dataBarang = await api.get('/api/barang');
        renderDataBarang();
        updateDashboard();
        
        const stats = await api.get('/api/transaksi/stats');
        if (stats) {
            document.getElementById('total-transaksi').innerText = stats.total_transaksi || 0;
            document.getElementById('total-pendapatan').innerText = formatRupiah(stats.total_pendapatan || 0);
        }
        
        await loadRekapData();
    } catch (error) {
        console.error('Error loading data:', error);
        showToast('error', 'Error', 'Gagal memuat data');
    }
};

const loadRekapData = async () => {
    try {
        const rekap = await api.get('/api/transaksi/rekap');
        
        if (rekap) {
            const setRekap = (prefix, data) => {
                const hariIniEl = document.getElementById(`${prefix}-hari-ini`);
                const mingguIniEl = document.getElementById(`${prefix}-minggu-ini`);
                const bulanIniEl = document.getElementById(`${prefix}-bulan-ini`);
                
                if (hariIniEl) hariIniEl.innerText = formatRupiah(data?.hari_ini?.pendapatan || 0);
                if (mingguIniEl) mingguIniEl.innerText = formatRupiah(data?.minggu_ini?.pendapatan || 0);
                if (bulanIniEl) bulanIniEl.innerText = formatRupiah(data?.bulan_ini?.pendapatan || 0);
            };
            
            setRekap('pendapatan', rekap);
            
            const transaksiHariIni = document.getElementById('transaksi-hari-ini');
            const transaksiMingguIni = document.getElementById('transaksi-minggu-ini');
            const transaksiBulanIni = document.getElementById('transaksi-bulan-ini');
            
            if (transaksiHariIni) transaksiHariIni.innerText = `${rekap?.hari_ini?.transaksi || 0} transaksi`;
            if (transaksiMingguIni) transaksiMingguIni.innerText = `${rekap?.minggu_ini?.transaksi || 0} transaksi`;
            if (transaksiBulanIni) transaksiBulanIni.innerText = `${rekap?.bulan_ini?.transaksi || 0} transaksi`;
        }
    } catch (error) {
        console.error('Error loading rekap:', error);
        showToast('error', 'Error', 'Gagal memuat data rekap');
    }
};

const renderDataBarang = () => {
    const body = document.getElementById('data-barang-body');
    if (!body) return;
    
    if (dataBarang.length === 0) {
        body.innerHTML = '<tr><td colspan="4" class="empty-state"><i class="fas fa-box-open"></i><p>Belum ada data barang</p></td></tr>';
        return;
    }
    
    // Hitung pagination
    totalPages = Math.ceil(dataBarang.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, dataBarang.length);
    const pageData = dataBarang.slice(startIndex, endIndex);
    
    // Render data untuk halaman saat ini
    body.innerHTML = pageData.map(b => `
        <tr>
            <td>${b.kode || ''}</td>
            <td>${b.nama || ''}</td>
            <td>${formatRupiah(b.harga)}</td>
            <td>${b.stok || 0}</td>
        </tr>
    `).join('');
    
    // Update pagination info
    updatePaginationInfo(startIndex, endIndex);
    renderPaginationControls();
};

const updateDashboard = () => {
    document.getElementById('total-barang').innerText = dataBarang.length || 0;
    const totalStok = dataBarang.reduce((total, b) => total + (b.stok || 0), 0);
    document.getElementById('stok-tersedia').innerText = totalStok;
};

//CHART
function loadChart() {
    fetch('/api/transaksi/rekap')
    .then(res => res.json())
    .then(data => {

        const ctx = document.getElementById('salesChart');

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Hari Ini', 'Minggu Ini', 'Bulan Ini'],
                datasets: [{
                    label: 'Pendapatan',
                    data: [
                        data.hari_ini.pendapatan,
                        data.minggu_ini.pendapatan,
                        data.bulan_ini.pendapatan
                    ]
                }]
            }
        });
    });
}

document.addEventListener("DOMContentLoaded", loadChart);


// ==================== FORM HANDLERS ====================
// Handler untuk form tambah barang
const formTambahBarang = document.getElementById('form-tambah-barang');
if (formTambahBarang) {
    formTambahBarang.onsubmit = async (e) => {
        e.preventDefault();
        
        const item = {
            kode: document.getElementById('kode-barang').value.trim(),
            nama: document.getElementById('nama-barang').value.trim(),
            harga: parseInt(document.getElementById('harga-barang').value) || 0,
            stok: parseInt(document.getElementById('stok-barang').value) || 0
        };
        
        // Validasi input
        if (!item.kode || !item.nama || item.harga <= 0 || item.stok < 0) {
            return showAlert('error', 'Data Tidak Lengkap', 'Harap isi semua field dengan benar.');
        }
        
        try {
            const result = await api.post('/api/barang', item);
            if (result.success) {
                showAlert('success', 'Berhasil', 'Barang berhasil ditambahkan!');
                loadData();
                e.target.reset();
            } else {
                showAlert('error', 'Error', result.message || 'Gagal menambahkan barang');
            }
        } catch (error) {
            console.error('Error adding item:', error);
            showAlert('error', 'Error', 'Terjadi kesalahan saat menambahkan barang');
        }
    };
}

// ==================== UPDATE BARANG ====================
const updateFieldLabel = () => {
    const selectedRadio = document.querySelector('input[name="update-type"]:checked');
    if (!selectedRadio) return;
    
    const type = selectedRadio.value;
    const label = document.getElementById('update-label');
    const hint = document.getElementById('update-hint');
    
    if (type === 'harga') {
        label.textContent = 'Harga Baru';
        hint.textContent = 'Masukkan harga baru (angka tanpa titik/koma)';
    } else {
        label.textContent = 'Stok Baru';
        hint.textContent = 'Masukkan jumlah stok baru';
    }
    
    const updateValueInput = document.getElementById('update-value');
    if (updateValueInput) {
        updateValueInput.focus();
    }
};

// Event listener untuk radio button update
document.querySelectorAll('input[name="update-type"]').forEach(r => {
    r.addEventListener('change', updateFieldLabel);
});

// Pencarian barang untuk update
const cariKodeUpdate = document.getElementById('cari-kode-update');
if (cariKodeUpdate) {
    cariKodeUpdate.onkeypress = async (e) => {
        if (e.key !== 'Enter') return;
        
        const kode = e.target.value.trim();
        if (!kode) {
            showToast('warning', 'Peringatan', 'Masukkan kode barang');
            return;
        }
        
        const barang = dataBarang.find(b => b.kode === kode);
        const updateForm = document.getElementById('update-form');
        
        if (barang) {
            document.getElementById('update-info').innerHTML = `
                <p><strong>Kode:</strong> ${barang.kode}</p>
                <p><strong>Nama:</strong> ${barang.nama}</p>
                <p><strong>Harga Saat Ini:</strong> ${formatRupiah(barang.harga)}</p>
                <p><strong>Stok Saat Ini:</strong> ${barang.stok}</p>
            `;
            
            updateForm.style.display = 'block';
            updateForm.scrollIntoView({ behavior: 'smooth' });
            showToast('success', 'Berhasil', `Barang "${barang.nama}" ditemukan`);
        } else {
            showAlert('error', 'Barang Tidak Ditemukan', `Barang dengan kode "${kode}" tidak ditemukan.`);
            updateForm.style.display = 'none';
        }
    };
}

// Tombol batal update
const btnCancelUpdate = document.getElementById('btn-cancel-update');
if (btnCancelUpdate) {
    btnCancelUpdate.onclick = () => {
        document.getElementById('update-form').style.display = 'none';
        document.getElementById('cari-kode-update').value = '';
        showToast('info', 'Dibatalkan', 'Update barang dibatalkan');
    };
}

// Tombol simpan update
const btnSaveUpdate = document.getElementById('btn-save-update');
if (btnSaveUpdate) {
    btnSaveUpdate.onclick = async () => {
        const kode = document.getElementById('cari-kode-update').value.trim();
        const selectedRadio = document.querySelector('input[name="update-type"]:checked');
        
        if (!selectedRadio) {
            showAlert('error', 'Error', 'Pilih tipe update terlebih dahulu');
            return;
        }
        
        const type = selectedRadio.value;
        const value = document.getElementById('update-value').value;
        
        if (!value || isNaN(value) || parseInt(value) < 0) {
            return showAlert('error', 'Input Tidak Valid', 
                `Masukkan nilai ${type === 'harga' ? 'harga' : 'stok'} yang valid (angka positif).`);
        }
        
        showConfirm(
            'Konfirmasi Update',
            type === 'harga' ? `Ubah harga menjadi ${formatRupiah(parseInt(value))}?` : `Ubah stok menjadi ${value} unit?`,
            async () => {
                try {
                    const result = await api.post('/api/update_barang', { 
                        kode, 
                        type, 
                        value: parseInt(value) 
                    });
                    
                    if (result.success) {
                        showAlert('success', 'Berhasil', 'Barang berhasil diupdate!');
                        loadData();
                    } else {
                        showAlert('error', 'Error', result.message || 'Gagal mengupdate barang');
                    }
                } catch (error) {
                    console.error('Error updating item:', error);
                    showAlert('error', 'Error', 'Terjadi kesalahan saat mengupdate barang');
                }
            }
        );
    };
}

// ==================== CARI BARANG ====================
const inputCari = document.getElementById('input-cari');
if (inputCari) {
    inputCari.oninput = (e) => {
        const keyword = e.target.value.toLowerCase();
        const hasilDiv = document.getElementById('hasil-cari');
        
        if (keyword.length < 2) {
            hasilDiv.innerHTML = '<p class="empty-state">Masukkan minimal 2 karakter untuk pencarian</p>';
            return;
        }
        
        const hasil = dataBarang.filter(b => 
            (b.kode && b.kode.toLowerCase().includes(keyword)) || 
            (b.nama && b.nama.toLowerCase().includes(keyword)));
        
        if (hasil.length === 0) {
            hasilDiv.innerHTML = '<p class="empty-state">Tidak ditemukan barang dengan kata kunci tersebut</p>';
            return;
        }
        
        hasilDiv.innerHTML = hasil.map(b => `
            <div class="search-result-item">
                <h4>${b.nama} (${b.kode})</h4>
                <p>Harga: ${formatRupiah(b.harga)}</p>
                <p>Stok: ${b.stok}</p>
            </div>
        `).join('');
    };
}

// ==================== TRANSAKSI ====================
const renderCart = () => {
    const body = document.getElementById('cart-body');
    const total = keranjang.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    
    if (keranjang.length === 0) {
        body.innerHTML = `
            <tr>
                <td colspan="4" class="cart-empty">
                    <i class="fas fa-shopping-cart"></i>
                    <h4>Keranjang Kosong</h4>
                    <p>Tambahkan barang dengan memasukkan kode di atas</p>
                </td>
            </tr>
        `;
    } else {
        body.innerHTML = keranjang.map(item => `
            <tr>
                <td>${item.nama}</td>
                <td>
                    <div class="qty-control">
                        <button onclick="updateQty('${item.kode}', -1)" class="qty-btn minus">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="qty-value">${item.qty}</span>
                        <button onclick="updateQty('${item.kode}', 1)" class="qty-btn plus">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </td>
                <td>${formatRupiah(item.subtotal)}</td>
                <td>
                    <button onclick="removeItem('${item.kode}')" class="btn-remove">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    document.getElementById('total-belanja').innerText = formatRupiah(total);
};

// Fungsi global agar bisa dipanggil dari HTML
window.updateQty = (kode, delta) => {
    const item = keranjang.find(i => i.kode === kode);
    if (!item) return;
    
    const barangAsli = dataBarang.find(b => b.kode === kode);
    if (!barangAsli) return;
    
    const newQty = item.qty + delta;
    if (newQty < 1) {
        removeItem(kode);
        return;
    }
    if (newQty > barangAsli.stok) {
        showToast('warning', 'Stok Terbatas', `Stok tersedia hanya ${barangAsli.stok}`);
        return;
    }
    
    item.qty = newQty;
    item.subtotal = newQty * item.harga;
    renderCart();
};

window.removeItem = (kode) => {
    const item = keranjang.find(i => i.kode === kode);
    if (!item) return;
    
    showConfirm('Hapus Item', `Hapus "${item.nama}" dari keranjang?`, 
        () => {
            keranjang = keranjang.filter(i => i.kode !== kode);
            renderCart();
            showToast('info', 'Dihapus', 'Item telah dihapus dari keranjang');
        }
    );
};

// Input kode transaksi
const kodeTrx = document.getElementById('kode-trx');
if (kodeTrx) {
    kodeTrx.onkeypress = (e) => {
        if(e.key !== 'Enter') return;
        
        const kode = e.target.value.toUpperCase().trim();
        if (!kode) {
            showToast('warning', 'Peringatan', 'Masukkan kode barang');
            return;
        }
        
        const item = dataBarang.find(b => b.kode === kode);
        if (!item) {
            showToast('error', 'Error', `Barang dengan kode "${kode}" tidak ditemukan`);
            return;
        }
        
        const existingItem = keranjang.find(i => i.kode === kode);
        if (existingItem) {
            if (existingItem.qty >= item.stok) {
                showToast('warning', 'Stok Terbatas', `Stok ${item.nama} hanya ${item.stok} unit`);
                return;
            }
            existingItem.qty += 1;
            existingItem.subtotal = existingItem.qty * existingItem.harga;
        } else {
            keranjang.push({ 
                ...item, 
                qty: 1, 
                subtotal: item.harga 
            });
        }
        
        renderCart();
        e.target.value = '';
        showToast('success', 'Ditambahkan', `${item.nama} telah ditambahkan ke keranjang`);
    };
}

// Tombol checkout
const btnCheckout = document.getElementById('btn-checkout');
if (btnCheckout) {
    btnCheckout.onclick = () => {
        if(keranjang.length === 0) {
            showAlert('warning', 'Keranjang Kosong', 'Tambahkan barang terlebih dahulu sebelum checkout.');
            return;
        }
        
        const total = keranjang.reduce((sum, item) => sum + (item.subtotal || 0), 0);
        const detailHTML = `
            <div class="transaction-detail">
                <h4>Detail Transaksi</h4>
                <div class="detail-header">
                    ${keranjang.map(item => `
                        <div class="detail-row">
                            <span>${item.nama} (${item.qty}x)</span>
                            <span>${formatRupiah(item.subtotal)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="detail-row" style="font-weight: bold; font-size: 1.1rem;">
                    <span>Total Belanja:</span>
                    <span>${formatRupiah(total)}</span>
                </div>
            </div>
        `;
        
        showModal('Konfirmasi Pembayaran', detailHTML, [
            { text: 'Batal', type: 'secondary', onclick: closeModal },
            { text: 'Bayar Sekarang', type: 'success', onclick: processCheckout }
        ]);
    };
}

const processCheckout = async () => {
    const total = keranjang.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    
    try {
        const result = await api.post('/api/transaksi', { 
            keranjang, 
            total_bayar: total 
        });
        
        if (result.success) {
            const strukHTML = `
                <div class="transaction-detail">
                    <div class="text-center mb-4">
                        <i class="fas fa-check-circle" style="font-size: 3rem; color: #28a745;"></i>
                        <h3>Transaksi Berhasil!</h3>
                    </div>
                    <div class="detail-header">
                        <div class="detail-row"><span>ID Transaksi:</span><span>${result.trx_id || 'N/A'}</span></div>
                        <div class="detail-row"><span>Waktu:</span><span>${new Date().toLocaleString('id-ID')}</span></div>
                        <div class="detail-row"><span>Total:</span><span>${formatRupiah(total)}</span></div>
                    </div>
                    <h5>Items:</h5>
                    <div style="max-height: 200px; overflow-y: auto;">
                        ${keranjang.map(item => `
                            <div class="detail-row" style="border-bottom: 1px dashed #eee; padding: 5px 0;">
                                <span>${item.nama}</span>
                                <span>${item.qty} x ${formatRupiah(item.harga)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            
            showModal('Struk Pembayaran', strukHTML, [
                { text: 'Tutup', type: 'primary', onclick: () => {
                    closeModal();
                    keranjang = [];
                    renderCart();
                    loadData();
                    showToast('success', 'Sukses', 'Transaksi berhasil, keranjang telah dikosongkan');
                }}
            ]);
        } else {
            showAlert('error', 'Error', result.message || 'Gagal memproses transaksi');
        }
    } catch (error) {
        console.error('Error during checkout:', error);
        showAlert('error', 'Error', 'Terjadi kesalahan saat memproses transaksi');
    }
};

// ==================== RIWAYAT TRANSAKSI ====================
const loadRiwayatTransaksi = async () => {
    try {
        const riwayat = await api.get('/api/transaksi/history');
        const body = document.getElementById('riwayat-body');
        
        if (riwayat.length === 0) {
            body.innerHTML = `
                <tr>
                    <td colspan="4" class="empty-state">
                        <i class="fas fa-history"></i>
                        <p>Belum ada transaksi</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        body.innerHTML = riwayat.map(t => `
            <tr>
                <td>${t.waktu || 'N/A'}</td>
                <td>${t.id_transaksi || 'N/A'}</td>
                <td>${formatRupiah(t.total || 0)}</td>
                <td>
                    <button onclick="lihatDetailTransaksi('${t.id_transaksi}')" class="btn btn-primary">
                        <i class="fas fa-eye"></i> Detail
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading riwayat:', error);
        showToast('error', 'Error', 'Gagal memuat riwayat transaksi');
    }
};

window.lihatDetailTransaksi = async (id) => {
    try {
        const detail = await api.get(`/api/transaksi/detail/${id}`);
        const detailHTML = `
            <div class="transaction-detail">
                <div class="text-center mb-4">
                    <i class="fas fa-receipt" style="font-size: 3rem; color: #2a5298;"></i>
                    <h3>Detail Transaksi</h3>
                </div>
                <div class="detail-header">
                    <div class="detail-row"><span>ID Transaksi:</span><span>${detail.id_transaksi || 'N/A'}</span></div>
                    <div class="detail-row"><span>Total:</span><span>${formatRupiah(detail.total || 0)}</span></div>
                </div>
                <h5>Items:</h5>
                <div style="max-height: 300px; overflow-y: auto;">
                    <table style="width: 100%;">
                        <thead>
                            <tr>
                                <th>Barang</th>
                                <th>Qty</th>
                                <th>Harga</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${(detail.items || []).map(item => `
                                <tr>
                                    <td>${item.nama} (${item.kode})</td>
                                    <td>${item.qty}</td>
                                    <td>${formatRupiah(item.harga)}</td>
                                    <td>${formatRupiah(item.subtotal)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        showModal('Detail Transaksi', detailHTML, [
            { text: 'Tutup', type: 'primary', onclick: closeModal }
        ]);
    } catch (error) {
        console.error('Error loading transaction details:', error);
        showAlert('error', 'Error', 'Gagal memuat detail transaksi');
    }
};

// ==================== NAVIGASI MENU ====================
document.querySelectorAll('.menu-list a').forEach(a => {
    a.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Hapus kelas active dari semua menu
        document.querySelectorAll('.menu-list a').forEach(link => {
            link.classList.remove('active');
        });
        
        // Tambahkan kelas active ke menu yang diklik
        a.classList.add('active');
        
        // Sembunyikan semua section
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Tampilkan section yang sesuai
        const targetId = a.getAttribute('href').substring(1);
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        // Reset ke halaman 1 saat masuk ke data barang
        if (targetId === 'data-barang') {
            currente = 1;
            renderDataBarang();
        }
        
        // Load data khusus untuk section tertentu
        if (targetId === 'riwayat') {
            loadRiwayatTransaksi();
        } else if (targetId === 'rekap') {
            loadRekapData();
        } else if (targetId === 'update-barang') {
            document.getElementById('update-form').style.display = 'none';
            document.getElementById('cari-kode-update').value = '';
        }
        
        // Scroll ke atas konten
        const scrollableContent = document.querySelector('.scrollable-content');
        if (scrollableContent) {
            scrollableContent.scrollTop = 0;
        }
    });
});

// ==================== INISIALISASI ====================
window.onload = () => {
    loadData();
    updateFieldLabel();
    
    // Reset halaman ke 1
    currentPage = 1;
    
    // Event listeners untuk tombol next/prev pagination
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                goToPage(currentPage - 1);
            }
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentPage < totalPages) {
                goToPage(currentPage + 1);
            }
        });
    }
    
    // Buat container toast jika belum ada
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
};