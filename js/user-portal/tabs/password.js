export async function init({ request, toast }) {
    const root = document.querySelector('#view-password');
    const form = root.querySelector('#user-password-form');

    root.addEventListener('click', (event) => {
        const button = event.target.closest('[data-password-toggle]');
        if (!button) return;
        const input = button.parentElement.querySelector('input');
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.textContent = show ? 'Sembunyikan' : 'Lihat';
        button.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        if (data.get('newPassword') !== data.get('confirmPassword')) {
            toast('Konfirmasi kata sandi baru tidak cocok.');
            return;
        }

        const button = form.querySelector('[type="submit"]');
        button.disabled = true;
        try {
            await request('password', {
                method: 'PUT',
                body: {
                    current_password: data.get('currentPassword'),
                    new_password: data.get('newPassword'),
                },
            });
            form.reset();
            toast('Kata sandi berhasil diubah.');
        } catch (error) {
            toast(error.message);
        } finally {
            button.disabled = false;
        }
    });
}
