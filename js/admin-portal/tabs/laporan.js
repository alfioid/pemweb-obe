import { dateText, escapeHtml, fetchData, request, showError, state, toast } from '../shared.js';

function render() {
    const query = document.querySelector('#report-search').value.trim().toLowerCase();
    const status = document.querySelector('#report-status-filter').value;
    const openReports = state.reports.filter((report) => report.status !== 'Selesai');
    document.querySelector('#open-report-count').textContent = openReports.length;
    document.querySelector('#reports-nav-count').textContent = openReports.length;
    const reports = state.reports.filter((report) =>
        `${report.judul} ${report.kategori} ${report.nama_penghuni} ${report.nomor_kamar}`.toLowerCase().includes(query)
        && (status === 'all' || status === report.status));
    document.querySelector('#report-list').innerHTML = reports.length ? reports.map((report) =>
        `<article class="report-card" data-report-id="${Number(report.id)}"><div class="report-card-head"><div><h2>${escapeHtml(report.judul)}</h2><p class="report-card-sub">${escapeHtml(report.nama_penghuni)} · Kamar ${escapeHtml(report.nomor_kamar || '—')}</p></div><span class="admin-status ${report.status === 'Selesai' ? 'admin-status-green' : report.status === 'Sedang Dikerjakan' ? 'admin-status-amber' : 'admin-status-gray'}">${escapeHtml(report.status)}</span></div><p class="report-card-description">${escapeHtml(report.deskripsi)}</p>${report.foto_url ? `<a class="report-photo-link" href="../api/portal.php?resource=report-image&id=${Number(report.id)}" target="_blank" rel="noopener"><img class="report-photo" src="../api/portal.php?resource=report-image&id=${Number(report.id)}" alt="Foto pendukung laporan ${escapeHtml(report.judul)}" loading="lazy"></a>` : ''}<div class="report-card-meta"><span>${escapeHtml(report.kategori)}</span><span>Urgensi: ${escapeHtml(report.urgensi)}</span><span>${escapeHtml(dateText(report.created_at))}</span></div>${report.tanggapan_admin ? `<div class="admin-report-reply"><strong>Tanggapan:</strong> ${escapeHtml(report.tanggapan_admin)}</div>` : ''}<div class="report-card-actions"><select aria-label="Status laporan ${escapeHtml(report.judul)}"><option ${report.status === 'Menunggu' ? 'selected' : ''}>Menunggu</option><option ${report.status === 'Sedang Dikerjakan' ? 'selected' : ''}>Sedang Dikerjakan</option><option ${report.status === 'Selesai' ? 'selected' : ''}>Selesai</option></select><button data-report-save="${Number(report.id)}" type="button">Simpan status</button></div></article>`
    ).join('') : '<div class="empty-message">Tidak ada laporan yang cocok.</div>';
}

let initialized = false;
export async function activate() {
    state.reports = await fetchData('reports');
    if (!initialized) {
        document.querySelector('#report-search').addEventListener('input', render);
        document.querySelector('#report-status-filter').addEventListener('change', render);
        document.querySelector('#report-list').addEventListener('click', async (event) => {
            const button = event.target.closest('[data-report-save]');
            if (!button) return;
            const card = button.closest('[data-report-id]');
            const status = card.querySelector('select').value;
            const reply = window.prompt('Tanggapan untuk penghuni:', status === 'Selesai' ? 'Laporan telah selesai ditangani.' : 'Laporan sedang ditindaklanjuti.');
            if (reply === null) return;
            try {
                await request('reports', { method: 'PATCH', id: button.dataset.reportSave, body: { status, tanggapan_admin: reply.trim() } });
                state.reports = await fetchData('reports');
                render();
                toast('Laporan diperbarui.');
            } catch (error) { showError(error); }
        });
        initialized = true;
    }
    render();
}
