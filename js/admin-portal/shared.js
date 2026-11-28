export const state = {
    csrf: '',
    user: null,
    residents: [],
    rooms: [],
    pending: [],
    reports: [],
    facilities: [],
    payments: [],
    transactions: [],
    finance: { data: [], summary: {} },
    summary: {},
    selectedResidentId: 0,
    editingRoomId: 0
};

const API = new URL('../api/portal.php', window.location.href);
const money = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
let toastTimer;

export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);

export function moneyText(value) {
    return money.format(Number(value) || 0);
}

export function dateText(value) {
    if (!value) return '—';
    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    return Number.isNaN(date.getTime()) ? String(value) : dateFmt.format(date);
}

export const initials = (name) => String(name || '').trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase() || 'AK';
export const byId = (list, id) => list.find((item) => Number(item.id) === Number(id));

export function roomImageUrl(room) {
    const photo = String(room.foto_url || '').trim();
    if (/^[a-f0-9]{32}\.(jpg|png|webp)$/i.test(photo)) {
        return `../api/portal.php?resource=room-image&id=${Number(room.id)}&v=${encodeURIComponent(photo)}`;
    }
    return /^(https?:\/\/|\/|\.\/|\.\.\/)[^\s]*$/i.test(photo) ? photo : '';
}

export function toast(message) {
    const element = document.querySelector('#admin-toast');
    element.textContent = message;
    element.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => element.classList.remove('is-visible'), 3500);
}

export function showError(error) {
    toast(error instanceof Error ? error.message : 'Terjadi kesalahan.');
}

export async function request(resource, { method = 'GET', id = 0, body } = {}) {
    const url = new URL(API);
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
        body: body === undefined ? undefined : (isFormData ? body : JSON.stringify(body))
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
        window.location.href = '../index.html#login-admin';
        throw new Error(data.message || 'Silakan masuk kembali.');
    }
    if (!response.ok || data.status === 'error') throw new Error(data.message || 'Permintaan gagal.');
    return data;
}

export async function fetchData(resource) {
    const result = await request(resource);
    return result.data;
}

export function normalizeResident(row) {
    const room = byId(state.rooms, row.kamar_id);
    return {
        ...row,
        name: row.nama,
        phone: row.nomor_telepon,
        roomId: row.kamar_id,
        roomNumber: row.nomor_kamar || room?.nomor_kamar || '',
        start: row.tanggal_masuk,
        due: row.tanggal_habis,
        status: row.status === 'Menunggu ACC' ? 'Menunggu' : row.status
    };
}

export async function loadResidentsAndRooms() {
    const [residents, rooms] = await Promise.all([fetchData('residents'), fetchData('rooms')]);
    state.residents = residents;
    state.rooms = rooms;
}
