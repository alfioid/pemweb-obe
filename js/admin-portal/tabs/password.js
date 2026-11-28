import { escapeHtml, fetchData, request, showError, state, toast } from '../shared.js';

function fillResidents() {
    const select = document.querySelector('#password-resident');
    const active = state.residents.filter((resident) => resident.status === 'Aktif');
    const previous = select.value;
    select.innerHTML = active.map((resident) =>
        `<option value="${Number(resident.id)}">${escapeHtml(resident.nama)} · ${escapeHtml(resident.nomor_kamar || 'Tanpa kamar')}</option>`
    ).join('') || '<option value="">Tidak ada penghuni aktif</option>';
    if (active.some((resident) => Number(resident.id) === Number(previous))) select.value = previous;
    else if (active.some((resident) => Number(resident.id) === Number(state.selectedResidentId))) select.value = String(state.selectedResidentId);
}

let initialized = false;
export async function activate() {
    state.residents = await fetchData('residents');
    fillResidents();
    if (initialized) return;
    document.querySelector('[data-admin-view="password"]').addEventListener('click', (event) => {
        const button = event.target.closest('[data-password-toggle]');
        if (!button) return;
        const input = button.parentElement.querySelector('input');
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.textContent = show ? 'Sembunyikan' : 'Lihat';
        button.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    });
    document.querySelector('#admin-password-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        if (String(data.get('newPassword')) !== String(data.get('confirmPassword'))) return toast('Konfirmasi kata sandi baru tidak cocok.');
        try {
            await request('password', {
                method: 'PUT',
                body: {
                    current_password: data.get('currentPassword'),
                    new_password: data.get('newPassword')
                }
            });
            form.reset();
            toast('Kata sandi akun Anda berhasil diubah.');
        } catch (error) { showError(error); }
    });
    document.querySelector('#password-reset-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        const userId = Number(data.get('residentId'));
        if (String(data.get('newPassword')) !== String(data.get('confirmPassword'))) return toast('Konfirmasi kata sandi tidak cocok.');
        if (!window.confirm('Reset kata sandi akun penghuni ini?')) return;
        try {
            await request('admin-reset-password', { method: 'PUT', body: { user_id: userId, new_password: data.get('newPassword') } });
            form.reset();
            fillResidents();
            toast('Kata sandi penghuni berhasil direset.');
        } catch (error) { showError(error); }
    });
    initialized = true;
}
