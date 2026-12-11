import { createPortalRuntime } from './portal-runtime.js';

const portal = createPortalRuntime('user', '#toast');
const content = document.querySelector('#portal-tab-content');
const tabLabels = {
    dashboard: 'Ringkasan',
    profil: 'Profil Saya',
    'edit-profil': 'Edit Profil',
    password: 'Keamanan akun',
    pembayaran: 'Pembayaran',
    laporan: 'Laporan',
};
const templates = new Map();
let activeView = '';
let navigationSequence = 0;

function setHeader(user) {
    const name = user?.nama || 'Penghuni';
    const roomNumber = user?.kamar?.nomor_kamar || '—';
    const room = user?.kamar?.nomor_kamar ? `Kamar ${roomNumber}` : 'Penghuni';
    document.querySelectorAll('[data-user-name]').forEach((element) => { element.textContent = name; });
    document.querySelectorAll('[data-room]').forEach((element) => { element.textContent = roomNumber; });
    document.querySelectorAll('[data-user-room]').forEach((element) => { element.textContent = room; });
    const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
    document.querySelectorAll('[data-user-initials]').forEach((avatar) => { avatar.textContent = initials; });
}

async function loadView(view, force = false) {
    if (!tabLabels[view]) view = 'dashboard';
    if (activeView === view && !force) return;
    activeView = view;
    const sequence = ++navigationSequence;
    document.querySelectorAll('[data-view-link]').forEach((link) => {
        const selected = link.dataset.viewLink === view;
        link.classList.toggle('is-active', selected);
        if (selected) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
    const title = document.querySelector('#breadcrumb-title');
    if (title) title.textContent = tabLabels[view];

    try {
        let markup = templates.get(view);
        if (!markup) {
            const response = await fetch(`tabs/${view}.html`, { credentials: 'same-origin' });
            if (!response.ok) throw new Error(`Tab gagal dimuat (${response.status}).`);
            markup = await response.text();
            templates.set(view, markup);
        }
        if (sequence !== navigationSequence) return;
        content.innerHTML = markup;
        if (content.firstElementChild) content.firstElementChild.hidden = false;
        const module = await import(`./user-portal/tabs/${view}.js`);
        if (sequence !== navigationSequence) return;
        await module.init({ ...portal, refresh: () => loadView(view, true), setHeader });
        setHeader(portal.state.user);
        window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (error) {
        if (sequence !== navigationSequence) return;
        content.textContent = error.message || 'Halaman gagal dimuat.';
        portal.toast(error.message || 'Halaman gagal dimuat.');
    }
}

document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-view-link]');
    if (!link) return;
    event.preventDefault();
    const view = link.dataset.viewLink;
    if (window.location.hash === `#${view}`) loadView(view);
    else window.location.hash = view;
});

window.addEventListener('hashchange', () => loadView(window.location.hash.slice(1)));
document.querySelectorAll('[data-logout]').forEach((button) => {
    button.addEventListener('click', async () => {
        try {
            await portal.request('logout', { method: 'POST', body: {} });
        } finally {
            window.location.href = '../index.html';
        }
    });
});

portal.bootstrap().then((user) => {
    setHeader(user);
    const today = document.querySelector('#today-date');
    if (today) today.textContent = new Intl.DateTimeFormat('id-ID', {
        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    }).format(new Date());
    loadView(window.location.hash.slice(1) || 'dashboard');
}).catch((error) => {
    content.textContent = error.message || 'Portal gagal dimuat.';
    portal.toast(error.message || 'Portal gagal dimuat.');
});
