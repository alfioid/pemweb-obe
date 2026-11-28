import { dateText } from '../../portal-runtime.js';

export async function init({ request, state, setHeader }) {
    const root = document.querySelector('#view-profil');
    const { data } = await request('me');
    state.user = data;
    setHeader(data);
    const text = (selector, value) => {
        const element = root.querySelector(selector);
        if (element) element.textContent = value || '—';
    };
    text('[data-user-email]', data.email);
    text('[data-user-phone]', data.nomor_telepon);
    text('[data-user-address]', data.alamat);
    text('[data-user-emergency]', data.kontak_darurat);
    const joined = root.querySelector('[data-joined-date]');
    if (joined) joined.textContent = dateText(data.penghuni?.tanggal_masuk || data.tanggal_masuk);
}
