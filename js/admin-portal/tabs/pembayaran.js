import { dateText, escapeHtml, fetchData, initials, moneyText, request, showError, state, toast } from '../shared.js';

function render() {
    const waiting = state.payments.filter((payment) => payment.status === 'Menunggu Verifikasi');
    document.querySelector('#pending-payment-count').textContent = waiting.length;
    document.querySelector('#payments-nav-count').textContent = waiting.length;
    document.querySelector('#admin-payment-table').innerHTML = state.payments.length ? [...state.payments].map((payment) =>
        `<tr><td><div class="person-cell"><span class="mini-avatar">${escapeHtml(initials(payment.nama))}</span><div><strong>${escapeHtml(payment.nama)}</strong><small>${escapeHtml(payment.email)}</small></div></div></td><td><strong>${escapeHtml(payment.invoice_no)}</strong><div class="cell-secondary">${escapeHtml(payment.periode)} · Kamar ${escapeHtml(payment.nomor_kamar || '—')}</div></td><td>${escapeHtml(dateText(payment.tanggal_bayar))}</td><td>${escapeHtml(payment.metode)}<div class="cell-secondary">${escapeHtml(payment.catatan || '—')}</div>${payment.bukti_transfer ? `<a class="table-action proof-link" href="../api/portal.php?resource=payment-proof&id=${Number(payment.id)}" target="_blank" rel="noopener">Lihat bukti</a>` : '<span class="cell-secondary">Tanpa bukti foto</span>'}</td><td>${escapeHtml(moneyText(payment.nominal))}</td><td><span class="admin-status ${payment.status === 'Lunas' ? 'admin-status-green' : 'admin-status-amber'}">${escapeHtml(payment.status)}</span></td><td>${payment.status === 'Menunggu Verifikasi' ? `<button type="button" class="table-action" data-payment-approve="${Number(payment.id)}">Tandai lunas</button>` : '—'}</td></tr>`
    ).join('') : '<tr><td colspan="7" class="table-empty">Belum ada pembayaran masuk.</td></tr>';
}

async function refresh() {
    const [payments, finance] = await Promise.all([fetchData('admin-payments'), request('finance')]);
    state.payments = payments;
    state.finance = finance;
    state.transactions = finance.data;
    render();
}

let initialized = false;
export async function activate() {
    const [payments, qris, bank] = await Promise.all([
        fetchData('admin-payments'),
        request('qris-settings'),
        request('bank-settings'),
    ]);
    state.payments = payments;
    const bankForm = document.querySelector('#bank-settings-form');
    bankForm.elements.bank_name.value = bank.bank_name;
    bankForm.elements.account_name.value = bank.account_name;
    bankForm.elements.account_number.value = bank.account_number;
    const qrisImage = document.querySelector('#qris-current-image');
    const qrisPlaceholder = document.querySelector('#qris-image-placeholder');
    if (qris.image_url) {
        qrisImage.src = qris.image_url;
        qrisImage.hidden = false;
        qrisPlaceholder.hidden = true;
    } else {
        qrisImage.hidden = true;
        qrisPlaceholder.hidden = false;
    }
    if (!initialized) {
        const qrisForm = document.querySelector('#qris-settings-form');
        const imageInput = qrisForm.elements.qris_image;
        let previewUrl = '';
        imageInput.addEventListener('change', () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            const file = imageInput.files[0];
            if (!file) return;
            previewUrl = URL.createObjectURL(file);
            qrisImage.src = previewUrl;
            qrisImage.hidden = false;
            qrisPlaceholder.hidden = true;
        });
        qrisForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!qrisForm.reportValidity()) return;
            const file = imageInput.files[0];
            if (!file || file.size > 5 * 1024 * 1024) {
                toast('Pilih gambar QRIS berukuran maksimal 5 MB.');
                return;
            }
            const button = qrisForm.querySelector('[type="submit"]');
            button.disabled = true;
            const body = new FormData();
            body.set('qris_image', file);
            try {
                const result = await request('qris-settings', { method: 'POST', body });
                const settings = await request('qris-settings');
                qrisImage.src = settings.image_url;
                qrisImage.hidden = false;
                qrisPlaceholder.hidden = true;
                qrisForm.reset();
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                previewUrl = '';
                toast(result.message);
            } catch (error) {
                showError(error);
            } finally {
                button.disabled = false;
            }
        });
        bankForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!bankForm.reportValidity()) return;
            const button = bankForm.querySelector('[type="submit"]');
            button.disabled = true;
            try {
                const result = await request('bank-settings', {
                    method: 'POST',
                    body: {
                        bank_name: bankForm.elements.bank_name.value.trim(),
                        account_name: bankForm.elements.account_name.value.trim(),
                        account_number: bankForm.elements.account_number.value.trim(),
                    },
                });
                toast(result.message);
            } catch (error) {
                showError(error);
            } finally {
                button.disabled = false;
            }
        });
        document.querySelector('#admin-payment-table').addEventListener('click', async (event) => {
            const button = event.target.closest('[data-payment-approve]');
            if (!button || !window.confirm('Konfirmasi bahwa dana sudah diterima dan tandai pembayaran ini lunas?')) return;
            try {
                await request('admin-payments', { method: 'PATCH', id: button.dataset.paymentApprove, body: { status: 'Lunas' } });
                await refresh();
                toast('Pembayaran diverifikasi dan dicatat pada keuangan.');
            } catch (error) { showError(error); }
        });
        initialized = true;
    }
    render();
}
