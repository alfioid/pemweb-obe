import { byId, dateText, escapeHtml, initials, loadResidentsAndRooms, moneyText, state } from '../shared.js';

export async function activate() {
    await loadResidentsAndRooms();
    const resident = byId(state.residents, state.selectedResidentId) || state.residents[0];
    if (!resident) return;
    state.selectedResidentId = Number(resident.id);
    const room = byId(state.rooms, resident.kamar_id);
    document.querySelector('#detail-avatar').textContent = initials(resident.nama);
    document.querySelector('#detail-name').textContent = resident.nama;
    document.querySelector('#detail-email').textContent = resident.email || '—';
    document.querySelector('#detail-status').textContent = resident.status;
    const values = [
        ['Nama lengkap', resident.nama], ['Alamat email', resident.email], ['Nomor telepon', resident.nomor_telepon],
        ['Alamat asal', resident.alamat], ['Kontak darurat', resident.kontak_darurat],
        ['Kamar', room ? `Kamar ${room.nomor_kamar}` : '—'],
        ['Harga sewa', room ? moneyText(room.harga_per_bulan) : '—'],
        ['Mulai sewa', dateText(resident.tanggal_masuk)], ['Jatuh tempo', dateText(resident.tanggal_habis)]
    ];
    document.querySelector('#resident-detail-list').innerHTML = values
        .map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || '—')}</strong></div>`).join('');
}
