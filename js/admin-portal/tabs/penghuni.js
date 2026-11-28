import { byId, dateText, escapeHtml, initials, loadResidentsAndRooms, normalizeResident, request, showError, state, toast } from '../shared.js';

function render() {
    const query = document.querySelector('#resident-search').value.trim().toLowerCase();
    const status = document.querySelector('#resident-status-filter').value;
    const list = state.residents.map(normalizeResident).filter((resident) =>
        `${resident.name} ${resident.email} ${resident.roomNumber} ${resident.phone}`.toLowerCase().includes(query)
        && (status === 'all' || resident.status === status));
    document.querySelector('#resident-result-count').textContent = `${list.length} data`;
    document.querySelector('#resident-table').innerHTML = list.length ? list.map((resident) =>
        `<tr><td><div class="person-cell"><span class="mini-avatar">${escapeHtml(initials(resident.name))}</span><div><strong>${escapeHtml(resident.name)}</strong><small>${escapeHtml(resident.email)}</small></div></div></td><td>${resident.roomNumber ? `Kamar ${escapeHtml(resident.roomNumber)}` : 'Belum ditetapkan'}</td><td>${escapeHtml(resident.phone || '—')}</td><td>${escapeHtml(dateText(resident.start))}<div class="cell-secondary">Tempo ${escapeHtml(dateText(resident.due))}</div></td><td><span class="admin-status ${resident.status === 'Aktif' ? 'admin-status-green' : 'admin-status-amber'}">${escapeHtml(resident.status)}</span></td><td><button class="table-action" data-resident-detail="${Number(resident.id)}">Detail</button> <button class="table-action table-action-danger" data-resident-delete="${Number(resident.id)}">Hapus</button></td></tr>`
    ).join('') : '<tr><td class="table-empty" colspan="6">Data penghuni tidak ditemukan.</td></tr>';
}

let initialized = false;
export async function activate() {
    await loadResidentsAndRooms();
    if (!initialized) {
        document.querySelector('#resident-search').addEventListener('input', render);
        document.querySelector('#resident-status-filter').addEventListener('change', render);
        document.querySelector('#resident-table').addEventListener('click', async (event) => {
            const detail = event.target.closest('[data-resident-detail]');
            if (detail) {
                state.selectedResidentId = Number(detail.dataset.residentDetail);
                window.location.hash = 'detail-penghuni';
                return;
            }
            const button = event.target.closest('[data-resident-delete]');
            const resident = button && byId(state.residents, button.dataset.residentDelete);
            if (!resident || !window.confirm(`Hapus permanen akun ${resident.nama}? Data akun dan profil penghuni akan dihapus. Riwayat pembayaran dan laporan tetap disimpan.`)) return;
            try {
                const result = await request('residents', { method: 'DELETE', id: resident.id });
                if (state.selectedResidentId === Number(resident.id)) state.selectedResidentId = 0;
                await loadResidentsAndRooms();
                render();
                toast(result.message || 'Akun penghuni dihapus.');
            } catch (error) { showError(error); }
        });
        initialized = true;
    }
    render();
}
