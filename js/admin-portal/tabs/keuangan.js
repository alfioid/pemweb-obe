import { dateText, escapeHtml, moneyText, request, showError, state, toast } from '../shared.js';

function render() {
    const summary = state.finance.summary || {};
    const totalIncome = Number(summary.total_masuk) || 0;
    const totalExpense = Number(summary.total_keluar) || 0;
    document.querySelector('#finance-balance').textContent = moneyText(totalIncome - totalExpense);
    document.querySelector('#finance-income').textContent = moneyText(summary.bulan_masuk);
    document.querySelector('#finance-expense').textContent = moneyText(summary.bulan_keluar);
    document.querySelector('#transaction-count').textContent = `${state.transactions.length} transaksi`;
    document.querySelector('#transaction-table').innerHTML = state.transactions.length ? state.transactions.map((transaction) =>
        `<tr><td>${escapeHtml(dateText(transaction.tanggal_transaksi))}</td><td><strong>${escapeHtml(transaction.keterangan || transaction.kategori)}</strong></td><td>${escapeHtml(transaction.kategori)}</td><td><span class="admin-status ${transaction.jenis_transaksi === 'Masuk' ? 'admin-status-green' : 'admin-status-red'}">${escapeHtml(transaction.jenis_transaksi)}</span></td><td class="${transaction.jenis_transaksi === 'Masuk' ? 'money-in' : 'money-out'}">${transaction.jenis_transaksi === 'Masuk' ? '+' : '−'} ${escapeHtml(moneyText(transaction.jumlah_uang))}</td></tr>`
    ).join('') : '<tr><td colspan="5" class="table-empty">Belum ada transaksi.</td></tr>';
}

async function refresh() {
    state.finance = await request('finance');
    state.transactions = state.finance.data;
    render();
}

let initialized = false;
export async function activate() {
    await refresh();
    if (initialized) return;
    document.querySelector('#focus-transaction').addEventListener('click', () => document.querySelector('#transaction-form [name="type"]').focus());
    document.querySelector('#transaction-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        try {
            await request('finance', {
                method: 'POST',
                body: {
                    jenis_transaksi: data.get('type'),
                    kategori: data.get('category'),
                    jumlah_uang: Number(data.get('amount')),
                    tanggal_transaksi: data.get('date'),
                    keterangan: String(data.get('description') || '').trim() || data.get('category')
                }
            });
            await refresh();
            form.reset();
            document.querySelector('#transaction-form [name="date"]').value = new Date().toISOString().slice(0, 10);
            toast('Transaksi tersimpan di database.');
        } catch (error) { showError(error); }
    });
    document.querySelector('#transaction-form [name="date"]').value = new Date().toISOString().slice(0, 10);
    initialized = true;
}
