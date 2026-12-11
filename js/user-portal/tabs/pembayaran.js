import { dateText, escapeHtml, money } from '../../portal-runtime.js';

const currentDate = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export async function init({ request, state, toast, refresh }) {
    const root = document.querySelector('#view-pembayaran');
    const [profile, payments, qris, bank] = await Promise.all([
        request('me'),
        request('payments'),
        request('qris-settings'),
        request('bank-settings'),
    ]);
    state.user = profile.data;
    const room = profile.data.kamar;
    root.querySelectorAll('[data-rent]').forEach((element) => { element.textContent = money.format(Number(payments.bill.nominal || 0)); });
    root.querySelector('#invoice-number').textContent = payments.bill.invoice_no;
    root.querySelector('#invoice-period').textContent = payments.bill.periode;
    root.querySelector('#payment-form').elements.date.value = currentDate();
    root.querySelector('#invoice-status').textContent = payments.data[0]?.status || '● Menunggu pembayaran';

    const qrisImage = root.querySelector('#qris-code-image');
    const qrisPlaceholder = root.querySelector('#qris-code-placeholder');
    if (qris.image_url) {
        qrisImage.src = qris.image_url;
        qrisImage.hidden = false;
        qrisPlaceholder.hidden = true;
    }
    const form = root.querySelector('#payment-form');
    const method = form.elements.method;
    const proof = form.elements.proof;
    const mark = root.querySelector('#proof-required-mark');
    const bankOption = method.querySelector('[data-bank-transfer-option]');
    const bankDetails = root.querySelector('#bank-transfer-details');
    const methodHint = root.querySelector('#payment-method-hint');
    const bankConfigured = Boolean(bank.bank_name && bank.account_name && bank.account_number);
    bankOption.disabled = !bankConfigured;
    if (bankConfigured) {
        root.querySelector('[data-bank-name]').textContent = bank.bank_name;
        root.querySelector('[data-bank-account-name]').textContent = bank.account_name;
        root.querySelector('[data-bank-account-number]').textContent = bank.account_number;
    } else {
        methodHint.textContent = 'Transfer bank belum tersedia; pengelola perlu mengatur rekening terlebih dahulu.';
    }
    const updateProofRequirement = () => {
        const required = method.value !== 'Tunai';
        proof.required = required;
        mark.hidden = !required;
        bankDetails.hidden = method.value !== 'Transfer bank';
        proof.closest('label').querySelector('.field-hint').textContent = required
            ? 'Unggah foto JPG, PNG, atau WEBP maksimal 5 MB. Wajib untuk QRIS dan transfer bank.'
            : 'Opsional untuk pembayaran tunai.';
    };
    method.addEventListener('change', updateProofRequirement);
    updateProofRequirement();

    const rows = payments.data.map((payment) => `
        <tr>
            <td>${escapeHtml(dateText(payment.tanggal_bayar))}</td>
            <td>${escapeHtml(payment.periode)}</td>
            <td>${escapeHtml(payment.metode)}</td>
            <td>${escapeHtml(payment.catatan || '—')}</td>
            <td>${escapeHtml(money.format(Number(payment.nominal)))}</td>
            <td>${escapeHtml(payment.status)}</td>
        </tr>`).join('');
    root.querySelector('#payment-history').innerHTML = rows || '<tr><td class="table-empty" colspan="6">Belum ada konfirmasi pembayaran.</td></tr>';
    root.querySelector('#payment-count').textContent = `${payments.data.length} transaksi`;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const button = form.querySelector('[type="submit"]');
        button.disabled = true;
        const body = new FormData();
        body.set('tanggal_bayar', form.elements.date.value);
        body.set('metode', method.value);
        body.set('catatan', form.elements.reference.value);
        if (proof.files[0]) body.set('bukti_transfer', proof.files[0]);
        try {
            const result = await request('payments', { method: 'POST', body });
            toast(result.message);
            await refresh();
        } catch (error) {
            toast(error.message);
        } finally {
            button.disabled = false;
        }
    });
}
