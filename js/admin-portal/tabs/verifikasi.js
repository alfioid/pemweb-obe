import { dateText, escapeHtml, fetchData, initials, request, showError, state, toast } from '../shared.js';

function render() {
    document.querySelector('#verification-count').textContent = state.pending.length;
    document.querySelector('#pending-nav-count').textContent = state.pending.length;
    document.querySelector('#verification-list').innerHTML = state.pending.length ? state.pending.map((person) =>
        `<article class="verification-card" data-verification="${Number(person.id)}"><div><div class="verification-person"><span class="mini-avatar">${escapeHtml(initials(person.nama))}</span><div><h2>${escapeHtml(person.nama)}</h2><p>Daftar ${escapeHtml(dateText(person.created_at))} · ${escapeHtml(person.email)}</p></div></div><div class="verification-fields"><div><span>NOMOR TELEPON</span><strong>${escapeHtml(person.nomor_telepon || '—')}</strong></div><div><span>EMAIL</span><strong>${escapeHtml(person.email)}</strong></div><div><span>KAMAR DIAJUKAN</span><strong>${escapeHtml(person.nomor_kamar ? `Kamar ${person.nomor_kamar}` : 'Pilih kamar')}</strong></div><div><span>ALAMAT</span><strong>${escapeHtml(person.alamat || '—')}</strong></div><div><span>KONTAK DARURAT</span><strong>${escapeHtml(person.kontak_darurat || '—')}</strong></div><div><span>STATUS</span><strong>Menunggu persetujuan</strong></div></div></div><div class="verification-actions"><select aria-label="Pilih kamar untuk ${escapeHtml(person.nama)}"><option value="">Pilih kamar tersedia</option>${state.rooms.filter((room) => room.status_kamar === 'Tersedia').map((room) => `<option value="${Number(room.id)}" ${Number(room.id) === Number(person.kamar_id) ? 'selected' : ''}>Kamar ${escapeHtml(room.nomor_kamar)}</option>`).join('')}</select><div><button class="admin-btn-reject" data-verification-action="reject" type="button">Tolak</button><button class="admin-btn-approve" data-verification-action="approve" type="button">Setujui</button></div></div></article>`
    ).join('') : '<div class="empty-message">Semua permohonan pendaftaran sudah ditinjau.</div>';
}

async function refresh() {
    const [pending, rooms] = await Promise.all([fetchData('registrations'), fetchData('rooms')]);
    state.pending = pending;
    state.rooms = rooms;
    render();
}

let initialized = false;
export async function activate() {
    await refresh();
    if (initialized) return;
    document.querySelector('#verification-list').addEventListener('click', async (event) => {
        const button = event.target.closest('[data-verification-action]');
        if (!button) return;
        const card = button.closest('[data-verification]');
        const payload = { action: button.dataset.verificationAction };
        if (payload.action === 'approve') payload.kamar_id = Number(card.querySelector('select').value);
        if (payload.action === 'approve' && !payload.kamar_id) return toast('Pilih kamar yang tersedia terlebih dahulu.');
        try {
            await request('registrations', { method: 'POST', id: card.dataset.verification, body: payload });
            await refresh();
            toast('Status pendaftaran diperbarui.');
        } catch (error) { showError(error); }
    });
    initialized = true;
}
