export function createPortalRuntime(role, toastSelector) {
    const state = { csrf: '', user: null };
    let toastTimer;

    function toast(message) {
        const element = document.querySelector(toastSelector);
        element.textContent = message;
        element.classList.add('is-visible');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => element.classList.remove('is-visible'), 3500);
    }

    async function request(resource, { method = 'GET', id = 0, body } = {}) {
        const url = new URL('../api/portal.php', window.location.href);
        url.searchParams.set('resource', resource);
        if (id) url.searchParams.set('id', String(id));
        const headers = { Accept: 'application/json' };
        const isFormData = body instanceof FormData;
        if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json';
        if (method !== 'GET' && state.csrf) headers['X-CSRF-Token'] = state.csrf;
        const response = await fetch(url, {
            method,
            headers,
            credentials: 'same-origin',
            body: body === undefined ? undefined : (isFormData ? body : JSON.stringify(body)),
        });
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) {
            window.location.href = `../index.html#login-${role === 'admin' ? 'admin' : 'user'}`;
            throw new Error(data.message || 'Silakan masuk kembali.');
        }
        if (!response.ok || data.status === 'error') throw new Error(data.message || 'Permintaan gagal.');
        return data;
    }

    async function bootstrap() {
        const result = await request('bootstrap');
        state.csrf = result.csrf;
        state.user = result.user;
        const allowed = role === 'admin' ? ['admin'] : ['penghuni'];
        if (!state.user || !allowed.includes(state.user.role)) {
            window.location.href = `../index.html#login-${role === 'admin' ? 'admin' : 'user'}`;
            throw new Error('Sesi tidak memiliki akses ke portal ini.');
        }
        return state.user;
    }

    return { state, request, toast, bootstrap };
}

export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

export const initials = (name) => String(name || '').trim().split(/\s+/).slice(0, 2)
    .map((part) => part[0] || '').join('').toUpperCase() || 'AK';

export const dateText = (value, options = { day: 'numeric', month: 'long', year: 'numeric' }) => {
    if (!value) return '—';
    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('id-ID', options).format(date);
};

export const money = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});
