import { escapeHtml, fetchData, moneyText, request, roomImageUrl, showError, state, toast } from '../shared.js';

function statusClass(status) {
    return status === 'Terisi' ? 'admin-status-green' : status === 'Perbaikan' ? 'admin-status-red' : 'admin-status-gray';
}

function render() {
    const query = document.querySelector('#room-search').value.trim().toLowerCase();
    const status = document.querySelector('#room-status-filter').value;
    const counts = { Terisi: 0, Tersedia: 0, Perbaian: 0, Perbaikan: 0 };
    state.rooms.forEach((room) => { counts[room.status_kamar] = (counts[room.status_kamar] || 0) + 1; });
    document.querySelector('#room-count-total').textContent = state.rooms.length;
    document.querySelector('#room-count-occupied').textContent = counts.Terisi || 0;
    document.querySelector('#room-count-vacant').textContent = counts.Tersedia || 0;
    document.querySelector('#room-count-repair').textContent = counts.Perbaikan || 0;
    const rooms = state.rooms.filter((room) =>
        `${room.nomor_kamar} ${room.fasilitas || ''}`.toLowerCase().includes(query)
        && (status === 'all' || status === room.status_kamar));
    document.querySelector('#room-grid').innerHTML = rooms.length ? rooms.map((room) => {
        const resident = state.residents.find((item) => Number(item.kamar_id) === Number(room.id));
        const facilities = String(room.fasilitas || '').split(',').map((item) => item.trim()).filter(Boolean);
        const statusOptions = room.status_kamar === 'Terisi' ? ['Terisi', 'Perbaikan'] : ['Tersedia', 'Perbaikan'];
        const photo = roomImageUrl(room);
        return `<article class="admin-room-card">${photo ? `<img class="admin-room-photo" src="${escapeHtml(photo)}" alt="Foto kamar ${escapeHtml(room.nomor_kamar)}" loading="lazy">` : ''}<div class="room-card-top"><div><span class="room-card-icon">▦</span><div><strong>Kamar ${escapeHtml(room.nomor_kamar)}</strong></div></div><span class="admin-status ${statusClass(room.status_kamar)}">${escapeHtml(room.status_kamar)}</span></div><div class="room-card-price"><span>Harga sewa per bulan</span><strong>${escapeHtml(moneyText(room.harga_per_bulan))}</strong></div><div class="room-card-occupant">${room.status_kamar === 'Terisi' ? `Penghuni: ${escapeHtml(resident?.nama_lengkap || resident?.nama || 'Penghuni aktif')}` : 'Belum ada penghuni'}</div><div class="room-facility-pills">${facilities.map((item) => `<span>${escapeHtml(item)}</span>`).join('') || '<span>Belum diatur</span>'}</div><div class="room-card-footer"><label class="cell-secondary" for="room-status-${Number(room.id)}">Status</label><select id="room-status-${Number(room.id)}" data-room-status="${Number(room.id)}" aria-label="Status kamar ${escapeHtml(room.nomor_kamar)}">${statusOptions.map((item) => `<option ${room.status_kamar === item ? 'selected' : ''}>${item}</option>`).join('')}</select></div><div class="room-card-actions"><button type="button" class="table-action" data-room-edit="${Number(room.id)}">Edit</button><button type="button" class="table-action table-action-danger" data-room-delete="${Number(room.id)}">Hapus</button></div></article>`;
    }).join('') : '<div class="empty-message">Tidak ada kamar yang cocok.</div>';
}

async function refresh() {
    const [rooms, residents] = await Promise.all([fetchData('rooms'), fetchData('residents')]);
    state.rooms = rooms;
    state.residents = residents;
    render();
}

let initialized = false;
export async function activate() {
    await refresh();
    if (initialized) return;
    document.querySelector('#room-search').addEventListener('input', render);
    document.querySelector('#room-status-filter').addEventListener('change', render);
    document.querySelector('#room-grid').addEventListener('change', async (event) => {
        const select = event.target.closest('[data-room-status]');
        if (!select) return;
        try {
            await request('rooms', { method: 'PATCH', id: select.dataset.roomStatus, body: { status_kamar: select.value } });
            await refresh();
            toast('Status kamar diperbarui.');
        } catch (error) { showError(error); }
    });
    document.querySelector('#room-grid').addEventListener('click', async (event) => {
        const editButton = event.target.closest('[data-room-edit]');
        if (editButton) {
            state.editingRoomId = Number(editButton.dataset.roomEdit);
            window.location.hash = 'tambah-kamar';
            return;
        }
        const button = event.target.closest('[data-room-delete]');
        if (!button) return;
        const room = state.rooms.find((item) => Number(item.id) === Number(button.dataset.roomDelete));
        if (!room || !window.confirm(`Hapus Kamar ${room.nomor_kamar}? Kamar yang memiliki penghuni, riwayat pembayaran, atau laporan tidak dapat dihapus.`)) return;
        try {
            const result = await request('rooms', { method: 'DELETE', id: room.id });
            await refresh();
            toast(result.message || 'Kamar dihapus.');
        } catch (error) { showError(error); }
    });
    initialized = true;
}
