(() => {
    'use strict';

    const titles = {
        dashboard: 'Dashboard',
        penghuni: 'Data penghuni',
        'detail-penghuni': 'Informasi penghuni',
        password: 'Keamanan akun',
        kamar: 'Manajemen kamar',
        'tambah-kamar': 'Tambah kamar',
        fasilitas: 'Fasilitas kamar',
        verifikasi: 'Verifikasi akun',
        laporan: 'Pelaporan masalah',
        pembayaran: 'Verifikasi pembayaran',
        keuangan: 'Keuangan'
    };
    const views = new Map();
    const modules = new Map();
    const viewLoads = new Map();
    const root = document.querySelector('#admin-tab-content');
    const initialView = root.firstElementChild;
    let activeNavigation = 0;
    let sharedPromise;
    let sessionPromise;
    const sharedUrl = new URL('./admin-portal/shared.js', import.meta.url);
    let sharedModule;

    if (initialView?.dataset.adminView === 'dashboard') {
        views.set('dashboard', initialView);
    }

    async function loadView(view) {
        if (views.has(view)) return;
        if (!viewLoads.has(view)) {
            viewLoads.set(view, (async () => {
                const response = await fetch(new URL(`../admin/tabs/${view}.html`, import.meta.url), { credentials: 'same-origin' });
                if (!response.ok) throw new Error('Tab admin tidak dapat dimuat.');
                const template = document.createElement('template');
                template.innerHTML = await response.text();
                const section = template.content.firstElementChild;
                if (!section) throw new Error('Konten tab admin kosong.');
                section.hidden = true;
                root.append(section);
                views.set(view, section);
            })());
        }
        try {
            await viewLoads.get(view);
        } catch (error) {
            viewLoads.delete(view);
            throw error;
        }
    }

    async function loadModule(view) {
        if (!modules.has(view)) {
            modules.set(view, await import(new URL(`./admin-portal/tabs/${view}.js`, import.meta.url).href));
        }
        return modules.get(view);
    }

    async function navigate() {
        const navigation = ++activeNavigation;
        const route = window.location.hash.slice(1);
        const view = Object.prototype.hasOwnProperty.call(titles, route) ? route : 'dashboard';

        document.querySelectorAll('[data-admin-link]').forEach((link) => {
            const active = link.dataset.adminLink === view || (view === 'detail-penghuni' && link.dataset.adminLink === 'penghuni');
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        document.querySelector('#admin-page-title').textContent = titles[view];

        try {
            if (!sharedPromise) sharedPromise = import(sharedUrl.href);
            sharedModule = await sharedPromise;
            if (!sharedModule.state.user) {
                if (!sessionPromise) {
                    sessionPromise = (async () => {
                        const bootstrap = await sharedModule.request('bootstrap');
                        sharedModule.state.csrf = bootstrap.csrf;
                        sharedModule.state.user = bootstrap.user;
                    })();
                }
                await sessionPromise;
                if (!sharedModule.state.user || sharedModule.state.user.role !== 'admin') {
                    window.location.href = '../index.html#login-admin';
                    return;
                }
                document.querySelector('#admin-today').textContent = new Intl.DateTimeFormat('id-ID', {
                    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
                }).format(new Date());
            }

            await Promise.all([loadView(view), loadModule(view)]);
            if (navigation !== activeNavigation) return;

            views.forEach((section, key) => { section.hidden = key !== view; });
            await modules.get(view).activate();
        } catch (error) {
            sharedModule?.showError(error);
        }
    }

    window.addEventListener('hashchange', navigate);
    navigate();
})();
