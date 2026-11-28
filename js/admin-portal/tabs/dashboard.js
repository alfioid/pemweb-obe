import { escapeHtml, initials, dateText, moneyText, fetchData, state } from '../shared.js';

function render() {
    const summary = state.summary;
    document.querySelector('#stat-residents').textContent = summary.residents ?? 0;
    document.querySelector('#stat-occupied').textContent = summary.occupied ?? 0;
    document.querySelector('#stat-rooms').textContent = summary.rooms ?? 0;
    document.querySelector('#stat-vacant').textContent = summary.vacant ?? 0;
    document.querySelector('#stat-pending').textContent = summary.pending ?? 0;
    document.querySelector('#stat-income').textContent = moneyText(summary.income_month);
    document.querySelector('#admin-period').textContent = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date());
    document.querySelector('#pending-nav-count').textContent = String(summary.pending ?? 0);
    document.querySelector('#reports-nav-count').textContent = String(summary.open_reports ?? 0);
    document.querySelector('#payments-nav-count').textContent = String(state.payments.filter((item) => item.status === 'Menunggu Verifikasi').length);
    document.querySelector('#dashboard-pending').innerHTML = state.pending.length
        ? state.pending.slice(0, 3).map((person) => `<div class="admin-mini-row"><span class="mini-avatar">${escapeHtml(initials(person.nama))}</span><div class="mini-copy"><strong>${escapeHtml(person.nama)}</strong><small>Permohonan · ${escapeHtml(dateText(person.created_at))}</small></div><a class="mini-action" href="#verifikasi">Tinjau</a></div>`).join('')
        : '<div class="empty-message">Tidak ada pendaftaran yang menunggu.</div>';
    const openReports = state.reports.filter((report) => report.status !== 'Selesai');
    document.querySelector('#dashboard-reports').innerHTML = openReports.length
        ? openReports.slice(0, 3).map((report) => `<div class="admin-mini-row"><span class="mini-avatar">⚑</span><div class="mini-copy"><strong>${escapeHtml(report.judul)}</strong><small>${escapeHtml(report.nama_penghuni)} · Kamar ${escapeHtml(report.nomor_kamar || '—')}</small></div><a class="mini-action" href="#laporan">Buka</a></div>`).join('')
        : '<div class="empty-message">Tidak ada laporan aktif.</div>';
}

export async function activate() {
    const [summary, pending, reports, payments] = await Promise.all([
        fetchData('admin-dashboard'),
        fetchData('registrations'),
        fetchData('reports'),
        fetchData('admin-payments')
    ]);
    state.summary = summary;
    state.pending = pending;
    state.reports = reports;
    state.payments = payments;
    render();
}
