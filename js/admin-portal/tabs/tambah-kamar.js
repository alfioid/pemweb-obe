import { escapeHtml, fetchData, request, roomImageUrl, showError, state, toast } from '../shared.js';

let initialized = false;
let photoInput;
let preview;
let previewUrl = '';
let storedPhotoUrl = '';

function setPreview(source) {
    const image = preview.querySelector('img');
    preview.hidden = !source;
    if (source) image.src = source;
    else image.removeAttribute('src');
}

function clearPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = '';
    storedPhotoUrl = '';
    setPreview('');
}

function fillFacilities(selected = []) {
    document.querySelector('#room-facility-checks').innerHTML = state.facilities.map((facility) =>
        `<label class="admin-check"><input type="checkbox" name="facilities" value="${escapeHtml(facility.nama)}" ${selected.includes(facility.nama) ? 'checked' : ''}><span>${escapeHtml(facility.nama)}</span></label>`
    ).join('');
}

function resetForm() {
    state.editingRoomId = 0;
    document.querySelector('#room-form').reset();
    clearPreview();
    fillFacilities();
    document.querySelector('#room-form-title').textContent = 'Informasi kamar';
    document.querySelector('#room-form-submit').textContent = 'Simpan kamar';
    document.querySelector('#room-form-cancel').hidden = true;
    document.querySelector('#room-form [name="status"] option[value="Terisi"]').disabled = true;
}

function prepareEdit() {
    const room = state.rooms.find((item) => Number(item.id) === Number(state.editingRoomId));
    if (!room) return;
    const form = document.querySelector('#room-form');
    form.elements.namedItem('number').value = room.nomor_kamar || '';
    form.elements.namedItem('price').value = room.harga_per_bulan || '';
    form.elements.namedItem('status').value = room.status_kamar || 'Tersedia';
    form.elements.namedItem('status').querySelector('option[value="Terisi"]').disabled = false;
    storedPhotoUrl = roomImageUrl(room);
    setPreview(storedPhotoUrl);
    fillFacilities(String(room.fasilitas || '').split(',').map((item) => item.trim()));
    document.querySelector('#room-form-title').textContent = `Edit kamar ${room.nomor_kamar}`;
    document.querySelector('#room-form-submit').textContent = 'Simpan perubahan';
    document.querySelector('#room-form-cancel').hidden = false;
}

export async function activate() {
    const [facilities, rooms] = await Promise.all([
        fetchData('facilities'),
        state.editingRoomId ? fetchData('rooms') : Promise.resolve(null)
    ]);
    state.facilities = facilities;
    if (rooms) state.rooms = rooms;
    photoInput = document.querySelector('#room-form [name="photo"]');
    preview = document.querySelector('#room-image-preview');
    fillFacilities();
    if (state.editingRoomId) prepareEdit();
    else if (!initialized) resetForm();

    if (initialized) return;
    photoInput.addEventListener('change', () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = '';
        const file = photoInput.files[0];
        if (file) {
            previewUrl = URL.createObjectURL(file);
            setPreview(previewUrl);
        } else setPreview(storedPhotoUrl);
    });
    document.querySelector('#room-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        const payload = new FormData();
        payload.set('nomor_kamar', String(data.get('number')).trim());
        payload.set('harga_per_bulan', String(Number(data.get('price'))));
        payload.set('status_kamar', String(data.get('status') || 'Tersedia'));
        payload.set('fasilitas', data.getAll('facilities').join(', '));
        const photo = data.get('photo');
        if (photo instanceof File && photo.size > 0) payload.set('foto', photo);
        try {
            const wasEditing = Boolean(state.editingRoomId);
            if (wasEditing) {
                payload.set('_method', 'PATCH');
                await request('rooms', { method: 'POST', id: state.editingRoomId, body: payload });
            }
            else await request('rooms', { method: 'POST', body: payload });
            resetForm();
            toast(wasEditing ? 'Data kamar berhasil diperbarui.' : 'Kamar berhasil ditambahkan ke database.');
            window.location.hash = 'kamar';
        } catch (error) { showError(error); }
    });
    document.querySelector('#room-form-cancel').addEventListener('click', resetForm);
    initialized = true;
}
