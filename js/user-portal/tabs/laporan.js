import { dateText, escapeHtml } from '../../portal-runtime.js';

function bindPreview(input, preview) {
    let activeUrl = '';
    input.addEventListener('change', () => {
        if (activeUrl) URL.revokeObjectURL(activeUrl);
        const file = input.files[0];
        preview.hidden = !file;
        if (!file) return;
        activeUrl = URL.createObjectURL(file);
        preview.querySelector('img').src = activeUrl;
    });
}

export async function init({ request, toast, refresh }) {
    const root = document.querySelector('#view-laporan');
    const { data: reports } = await request('reports');
    root.querySelector('#report-count').textContent = String(reports.length);
    root.querySelector('#report-history-count').textContent = `${reports.length} laporan`;
    const history = root.querySelector('#report-history');
    if (reports.length) {
        history.innerHTML = reports.map((report) => `
            <article class="report-history-card">
                <div><strong>${escapeHtml(report.judul)}</strong><span>${escapeHtml(report.status)}</span></div>
                <p>${escapeHtml(report.kategori)} · ${escapeHtml(dateText(report.created_at))}</p>
                <p>${escapeHtml(report.deskripsi)}</p>
                ${report.foto_url ? `<img class="report-history-image" src="../api/portal.php?resource=report-image&id=${encodeURIComponent(report.id)}" alt="Foto pendukung laporan ${escapeHtml(report.judul)}" loading="lazy">` : ''}
                ${report.tanggapan_admin ? `<p class="report-admin-reply">${escapeHtml(report.tanggapan_admin)}</p>` : ''}
            </article>`).join('');
    }

    const form = root.querySelector('#report-form');
    const input = form.elements.photo;
    bindPreview(input, root.querySelector('#report-image-preview'));
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        if (input.files[0] && input.files[0].size > 5 * 1024 * 1024) {
            toast('Ukuran foto maksimal 5 MB.');
            return;
        }
        const button = form.querySelector('[type="submit"]');
        button.disabled = true;
        const body = new FormData();
        body.set('kategori', form.elements.category.value);
        body.set('urgensi', form.elements.urgency.value);
        body.set('judul', form.elements.title.value);
        body.set('deskripsi', form.elements.description.value);
        if (input.files[0]) body.set('foto', input.files[0]);
        try {
            const result = await request('reports', { method: 'POST', body });
            toast(result.message);
            await refresh();
        } catch (error) {
            toast(error.message);
        } finally {
            button.disabled = false;
        }
    });
}
