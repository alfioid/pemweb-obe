import { dataKamar, hitungTotalKas } from './dataManager.js';

let statusFilter = "Semua";
let searchQuery = "";

// 1. Dapatkan limit dari localStorage jika ada, jika tidak default 'all'
let limitItems = localStorage.getItem('limitPenghuni') || "all";

document.addEventListener("DOMContentLoaded", () => {
    // Set nilai dropdown limit sesuai dengan localStorage yang tersimpan
    const limitSelect = document.getElementById("limit-select");
    if (limitSelect) {
        limitSelect.value = limitItems;
    }

    updateDashboardUI();
    renderPenghuniGrid();
    setupEventListeners();
    
    // TAMBAHAN: Inisialisasi render tabel kamar di halaman kost.html & fitur API
    renderTabelKamarKost(); 
    initApiKostFeatures();
});

function updateDashboardUI() {
    const statPemasukan = document.getElementById("stat-pemasukan");
    const statKamar = document.getElementById("stat-kamar");

    if (statPemasukan) {
        statPemasukan.textContent = `Rp ${hitungTotalKas().toLocaleString('id-ID')}`;
    }

    if (statKamar) {
        const kamarKosong = dataKamar.filter(k => k.status === "Kosong").length;
        statKamar.textContent = `${kamarKosong} Kamar`;
    }
}

// ==========================================================
// 1. FUNGSI RENDER TABEL KAMAR DI HALAMAN KOST (kost.html)
// ==========================================================
function renderTabelKamarKost() {
    const tabelKamarBody = document.getElementById("tabel-kamar-body");
    if (!tabelKamarBody) return; // Jika tidak ada di kost.html, abaikan

    tabelKamarBody.replaceChildren();

    dataKamar.forEach(kamar => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>Kamar ${kamar.id}</td>
            <td><span class="badge ${kamar.status === 'Terisi' ? 'badge-terisi' : 'badge-kosong'}">${kamar.status}</span></td>
            <td>${kamar.penghuni}</td>
        `;
        tabelKamarBody.appendChild(tr);
    });
}

function renderPenghuniGrid() {
    const gridContainer = document.getElementById("penghuni-grid");
    if (!gridContainer) return;

    let filteredData = dataKamar.filter(item => {
        const matchStatus = statusFilter === "Semua" || item.status === statusFilter;
        const matchSearch = item.penghuni.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            `kamar ${item.id}`.toLowerCase().includes(searchQuery.toLowerCase());
        return matchStatus && matchSearch;
    });

    if (limitItems !== "all") {
        filteredData = filteredData.slice(0, parseInt(limitItems));
    }

    if (filteredData.length === 0) {
        gridContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted); padding: 20px;">Data tidak ditemukan.</p>`;
        return;
    }

    gridContainer.innerHTML = filteredData.map(item => `
        <div class="card-item">
            <div class="card-header">
                <h3 class="card-title">Kamar ${item.id}</h3>
                <span class="badge ${item.status === 'Terisi' ? 'badge-terisi' : 'badge-kosong'}">${item.status}</span>
            </div>
            
            <div class="card-info-list">
                <div class="info-row">
                    <span class="info-label">Nama Penghuni</span>
                    <span class="info-value">${item.penghuni}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Tanggal Bayar</span>
                    <span class="info-value">${item.tglBayar || '-'}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Tenggat Bayar</span>
                    <span class="info-value">${item.tglHabis}</span>
                </div>
                <div class="info-row" style="margin-top: 4px; padding-top: 6px; border-top: 1px dashed #e2e8f0;">
                    <span class="info-label">Harga Sewa</span>
                    <span class="info-value" style="color: var(--color-primary);">Rp ${item.harga.toLocaleString('id-ID')} / bln</span>
                </div>
            </div>

            <!-- Tambahkan data-id untuk Event Delegation -->
            <button class="btn-action btn-detail" data-id="${item.id}">Detail Penghuni</button>
        </div>
    `).join('');
}

function setupEventListeners() {
    // 1. Event Input Pencarian
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            searchQuery = e.target.value;
            renderPenghuniGrid();
        });
    }

    // 2. Event Filter Status
    const filterButtons = document.querySelectorAll(".btn-filter");
    filterButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            filterButtons.forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            statusFilter = e.target.getAttribute("data-status");
            renderPenghuniGrid();
        });
    });

    // 3. Event Limit Tampilan + SIMPAN KE LOCALSTORAGE
    const limitSelect = document.getElementById("limit-select");
    if (limitSelect) {
        limitSelect.addEventListener("change", (e) => {
            limitItems = e.target.value;
            localStorage.setItem('limitPenghuni', limitItems); // Simpan ke Web Storage
            renderPenghuniGrid();
        });
    }

    // 4. EVENT DELEGATION pada Induk Container (#penghuni-grid)
    const gridContainer = document.getElementById("penghuni-grid");
    if (gridContainer) {
        gridContainer.addEventListener("click", (e) => {
            const btnDetail = e.target.closest(".btn-detail");
            if (btnDetail) {
                const kamarId = btnDetail.getAttribute("data-id");
                const item = dataKamar.find(k => k.id == kamarId);
                
                if (item) {
                    alert(`=== DETAIL PENGHUNI ===\n` +
                          `Kamar: Kamar ${item.id}\n` +
                          `Status: ${item.status}\n` +
                          `Penghuni: ${item.penghuni}\n` +
                          `Tenggat Bayar: ${item.tglHabis}\n` +
                          `Harga Sewa: Rp ${item.harga.toLocaleString('id-ID')}`);
                }
            }
        });
    }
}

// ==========================================================
// 2. INTEGRASI REST API PADA HALAMAN MANAJEMEN KOST (kost.html)
// ==========================================================

let allVendors = []; // Menyimpan data mentah dari API untuk filter lokal

function initApiKostFeatures() {
    const apiMessage = document.getElementById("api-message");
    const btnRetry = document.getElementById("btn-retry");
    const vendorGrid = document.getElementById("vendor-grid");
    const searchVendorInput = document.getElementById("search-vendor");

    if (!vendorGrid) return; // Jika tidak ada elemen vendor-grid, hentikan

    // Fungsi render aman menggunakan textContent (Materi Sub-CPMK 2)
    function renderVendors(list) {
        vendorGrid.replaceChildren();

        if (list.length === 0) {
            vendorGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted); padding: 10px;">Tidak ada vendor yang cocok.</p>`;
            return;
        }

        list.forEach(vendor => {
            const card = document.createElement('div');
            card.className = 'vendor-card';
            
            // Menggunakan teknik aman DOM / textContent untuk mencegah XSS
            card.innerHTML = `
                <h4>${vendor.name}</h4>
                <p><strong>Email:</strong> ${vendor.email}</p>
                <p><strong>Kota:</strong> ${vendor.address ? vendor.address.city : 'Tarakan'}</p>
            `;
            vendorGrid.appendChild(card);
        });
    }

    // Fungsi utama mengambil data dengan async/await & Fetch API
    async function fetchVendors() {
        // State: Loading
        apiMessage.textContent = "Memuat data rekomendasi vendor...";
        apiMessage.className = "api-status-box api-status-loading";
        if (btnRetry) btnRetry.style.display = "none";
        vendorGrid.replaceChildren();

        try {
            // Memanggil REST API (Bisa diganti 'data/users.json' jika offline total)
            const response = await fetch('./data/vendors.json');

            // Pengecekan response.ok (Memaksa masuk catch jika 404/500)
            if (!response.ok) {
                throw new Error(`HTTP Error Status: ${response.status}`);
            }

            // Parsing JSON (Materi Tahap 1)
            allVendors = await response.json();
            
            // State: Success
            renderVendors(allVendors);
            apiMessage.textContent = `Berhasil memuat ${allVendors.length} rekomendasi mitra kost.`;
            apiMessage.className = "api-status-box api-status-success";

        } catch (error) {
            // State: Error
            console.error("Gagal mengambil data API:", error);
            apiMessage.textContent = "Data rekomendasi gagal dimuat. Periksa koneksi internet Anda.";
            apiMessage.className = "api-status-box api-status-error";
            
            // Tampilkan tombol Retry (Soal Latihan 1)
            if (btnRetry) btnRetry.style.display = "inline-block";
        }
    }

    // Event Listener Tombol Retry
    if (btnRetry) {
        btnRetry.addEventListener("click", fetchVendors);
    }

    // Event Listener Filter Pencarian Lokal Tanpa Request Ulang (Soal Latihan 2)
    if (searchVendorInput) {
        searchVendorInput.addEventListener("input", (e) => {
            const keyword = e.target.value.toLowerCase();
            const filtered = allVendors.filter(v => 
                v.name.toLowerCase().includes(keyword) || 
                v.email.toLowerCase().includes(keyword)
            );
            renderVendors(filtered);
        });
    }

    // Jalankan pertama kali saat halaman dibuka
    fetchVendors();
}