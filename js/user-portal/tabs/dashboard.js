import { dateText, escapeHtml, money } from '../../portal-runtime.js';

export async function init({ request, state }) {
    const root = document.querySelector('#view-dashboard');
    const result = await request('me');
    const user = result.data;
    state.user = user;
    const room = user.kamar;
    const resident = user.penghuni;
    root.querySelectorAll('[data-rent]').forEach((element) => { element.textContent = money.format(Number(room?.harga_per_bulan || 0)); });
    const period = root.querySelector('#summary-period');
    if (period) period.textContent = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date());
    const dueDate = root.querySelector('#due-date');
    if (dueDate) dueDate.textContent = dateText(resident?.tanggal_bayar);
    const features = root.querySelector('.detail-list div:last-child strong');
    if (features) features.textContent = room?.fasilitas || 'Belum ada data fasilitas';

    const activeReports = (result.reports || []).filter((report) => report.status !== 'Selesai');
    root.querySelector('#active-reports').textContent = String(activeReports.length);
    const latestReport = result.reports?.[0];
    const reportContainer = root.querySelector('#dashboard-latest-report');
    if (latestReport) {
        reportContainer.innerHTML = `<span class="empty-icon" aria-hidden="true">⚑</span><strong>${escapeHtml(latestReport.judul)}</strong><p>${escapeHtml(latestReport.status)} · ${escapeHtml(dateText(latestReport.created_at))}</p><a class="text-link" href="#laporan">Lihat laporan <span aria-hidden="true">→</span></a>`;
    }

    const latestPayment = result.payments?.[0];
    root.querySelector('#payment-status').textContent = latestPayment?.status || 'Belum ada konfirmasi';
}
