import { escapeHtml, fetchData, request, showError, state, toast } from '../shared.js';

function checksHtml(selected = []) {
    return state.facilities.map((facility) =>
        `<label class="admin-check"><input type="checkbox" name="facilities" value="${escapeHtml(facility.nama)}" ${selected.includes(facility.nama) ? 'checked' : ''}><span>${escapeHtml(facility.nama)}</span></label>`
    ).join('');
}

function render() {
    document.querySelector('#facility-master-list').innerHTML = state.facilities.map((facility) =>
        `<span class="facility-master-item">${escapeHtml(facility.nama)}<button type="button" class="facility-delete" data-facility-delete="${Number(facility.id)}" aria-label="Hapus fasilitas ${escapeHtml(facility.nama)}" title="Hapus fasilitas">×</button></span>`
    ).join('') || '<span class="cell-secondary">Belum ada fasilitas.</span>';
    document.querySelector('#facility-room-table').innerHTML = state.rooms.map((room) => {
        const items = String(room.fasilitas || '').split(',').filter(Boolean);
        return `<tr><td><strong>Kamar ${escapeHtml(room.nomor_kamar)}</strong></td><td>${items.map((item) => `<span class="facility-table-chip">${escapeHtml(item.trim())}</span>`).join(' ') || '—'}</td><td>${items.length} fasilitas</td></tr>`;
    }).join('');
    const select = document.querySelector('#facility-room-select');
    const previous = select.value;
    select.innerHTML = state.rooms.map((room) =>
        `<option value="${Number(room.id)}">Kamar ${escapeHtml(room.nomor_kamar)} · ${escapeHtml(room.status_kamar)}${room.status_kamar === 'Terisi' ? ' · tidak tersedia untuk alokasi' : ''}</option>`
    ).join('');
    if (state.rooms.some((room) => String(room.id) === previous)) select.value = previous;
    const room = state.rooms.find((item) => Number(item.id) === Number(select.value)) || state.rooms[0];
    const selected = String(room?.fasilitas || '').split(',').map((item) => item.trim()).filter(Boolean);
    document.querySelector('#facility-checkboxes').innerHTML = checksHtml(selected);
}

async function refresh() {
    const [rooms, facilities] = await Promise.all([fetchData('rooms'), fetchData('facilities')]);
    state.rooms = rooms;
    state.facilities = facilities;
    render();
}

let initialized = false;
export async function activate() {
    await refresh();
    if (initialized) return;
    document.querySelector('#facility-room-select').addEventListener('change', () => {
        const room = state.rooms.find((item) => Number(item.id) === Number(document.querySelector('#facility-room-select').value));
        const selected = String(room?.fasilitas || '').split(',').map((item) => item.trim()).filter(Boolean);
        document.querySelector('#facility-checkboxes').innerHTML = checksHtml(selected);
    });
    document.querySelector('#facility-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const roomId = Number(document.querySelector('#facility-room-select').value);
        const facilities = [...document.querySelectorAll('#facility-checkboxes input:checked')].map((input) => input.value);
        try {
            await request('rooms', { method: 'PATCH', id: roomId, body: { fasilitas: facilities.join(', ') } });
            await refresh();
            toast('Fasilitas kamar disimpan ke database.');
        } catch (error) { showError(error); }
    });
    document.querySelector('#facility-add-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const name = String(new FormData(form).get('facility') || '').trim();
        try {
            await request('facilities', { method: 'POST', body: { nama: name } });
            await refresh();
            form.reset();
            toast('Fasilitas ditambahkan ke database.');
        } catch (error) { showError(error); }
    });
    document.querySelector('#facility-master-list').addEventListener('click', async (event) => {
        const button = event.target.closest('[data-facility-delete]');
        if (!button) return;
        const facility = state.facilities.find((item) => Number(item.id) === Number(button.dataset.facilityDelete));
        if (!facility || !window.confirm(`Hapus fasilitas "${facility.nama}" dari master dan semua kamar?`)) return;
        try {
            const result = await request('facilities', { method: 'DELETE', id: facility.id });
            await refresh();
            toast(result.message || 'Fasilitas dihapus.');
        } catch (error) { showError(error); }
    });
    initialized = true;
}
