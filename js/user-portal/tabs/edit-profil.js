export async function init({ request, state, toast, setHeader }) {
    const root = document.querySelector('#view-edit-profil');
    const { data } = await request('me');
    state.user = data;
    setHeader(data);
    const form = root.querySelector('#profile-form');
    form.elements.name.value = data.nama || '';
    form.elements.email.value = data.email || '';
    form.elements.phone.value = data.nomor_telepon || '';
    form.elements.address.value = data.alamat || '';
    form.elements.emergency.value = data.kontak_darurat || '';
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const button = form.querySelector('[type="submit"]');
        button.disabled = true;
        try {
            const result = await request('me', {
                method: 'PATCH',
                body: {
                    nama: form.elements.name.value,
                    email: form.elements.email.value,
                    nomor_telepon: form.elements.phone.value,
                    alamat: form.elements.address.value,
                    kontak_darurat: form.elements.emergency.value,
                },
            });
            state.user = result.data;
            setHeader(result.data);
            toast(result.message);
            window.location.hash = 'profil';
        } catch (error) {
            toast(error.message);
        } finally {
            button.disabled = false;
        }
    });
}
