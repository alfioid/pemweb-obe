(() => {
    'use strict';

    const params = new URLSearchParams(window.location.search);
    const email = params.get('email') || '';
    const elements = {
        indicator: document.querySelector('#status-indicator'),
        heading: document.querySelector('#status-heading'),
        lead: document.querySelector('#status-lead'),
        name: document.querySelector('#status-name'),
        email: document.querySelector('#status-email'),
        room: document.querySelector('#status-room'),
        date: document.querySelector('#status-date'),
        badge: document.querySelector('#status-badge'),
        error: document.querySelector('#status-error'),
        login: document.querySelector('#status-login-link'),
        refresh: document.querySelector('#status-refresh'),
    };

    function render(data) {
        const approved = data.status === 'Aktif';
        const rejected = data.status === 'Ditolak';
        elements.indicator.className = `status-indicator${approved ? ' is-approved' : rejected ? ' is-rejected' : ''}`;
        elements.indicator.textContent = approved ? '✓' : rejected ? '×' : '…';
        elements.heading.textContent = approved ? 'Pendaftaran disetujui' : rejected ? 'Pendaftaran belum disetujui' : 'Pendaftaran sedang ditinjau';
        elements.lead.textContent = approved
            ? 'Akun Anda sudah aktif. Silakan masuk untuk melanjutkan ke portal penghuni.'
            : rejected
                ? 'Mohon maaf, permohonan pendaftaran Anda tidak disetujui. Silakan hubungi pengelola untuk informasi lebih lanjut.'
                : 'Pendaftaran Anda telah diterima dan sedang menunggu peninjauan pengelola.';
        elements.name.textContent = data.nama || '—';
        elements.email.textContent = data.email || '—';
        elements.room.textContent = data.nomor_kamar ? `Kamar ${data.nomor_kamar}` : '—';
        const parsedDate = data.created_at ? new Date(String(data.created_at).replace(' ', 'T')) : null;
        elements.date.textContent = parsedDate && !Number.isNaN(parsedDate.getTime())
            ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(parsedDate)
            : '—';
        elements.badge.className = `status-badge${approved ? ' is-approved' : rejected ? ' is-rejected' : ''}`;
        elements.badge.textContent = approved ? 'Disetujui / Aktif' : rejected ? 'Ditolak' : 'Menunggu persetujuan';
        elements.login.hidden = !approved;
        elements.refresh.hidden = approved;
        elements.error.hidden = true;
    }

    async function refreshStatus() {
        if (!email) {
            elements.error.textContent = 'Tautan status tidak memiliki alamat email pendaftaran.';
            elements.error.hidden = false;
            elements.refresh.disabled = true;
            return;
        }
        elements.refresh.disabled = true;
        try {
            const url = new URL('status.php', window.location.href);
            url.searchParams.set('email', email);
            const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
            const result = await response.json();
            if (!response.ok || result.status !== 'sukses' || !result.data) {
                throw new Error(result.message || 'Status pendaftaran belum dapat dimuat.');
            }
            render(result.data);
        } catch (error) {
            elements.error.textContent = error instanceof Error ? error.message : 'Terjadi kesalahan saat memuat status.';
            elements.error.hidden = false;
        } finally {
            elements.refresh.disabled = false;
        }
    }

    elements.refresh.addEventListener('click', refreshStatus);
    refreshStatus();
    window.setInterval(refreshStatus, 15000);
})();
