import { initThemeToggle } from './utils.js';

initThemeToggle();

const loginForm = document.querySelector('#login-form');
const emailInput = document.querySelector('#login-email');
const passwordInput = document.querySelector('#login-password');
const btnSubmit = document.querySelector('#btn-submit-login');
const loginStatus = document.querySelector('#login-status');

async function cekSesiAktif() {
    try {
        const res = await fetch('api/auth.php');
        const payload = await res.json().catch(() => ({}));
        if (res.ok && payload.authenticated && payload.user) {
            window.location.replace(payload.user.role === 'admin' ? 'admin.html' : 'sarpras.html');
        }
    } catch {
        // Tetap di halaman login jika belum ada koneksi
    }
}

cekSesiAktif();

if (loginForm) {
    loginForm.addEventListener('submit', async event => {
        event.preventDefault();

        const email = String(emailInput?.value || '').trim();
        const password = String(passwordInput?.value || '');

        if (!email || !password) {
            loginStatus.className = 'form-status is-error';
            loginStatus.textContent = 'Email dan kata sandi wajib diisi.';
            return;
        }

        if (btnSubmit) btnSubmit.disabled = true;
        loginStatus.className = 'form-status';
        loginStatus.textContent = 'Memverifikasi kredensial...';

        try {
            const res = await fetch('api/auth.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const payload = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(payload.error || 'Gagal melakukan autentikasi.');
            }

            loginStatus.className = 'form-status is-success';
            loginStatus.textContent = 'Login berhasil. Mengalihkan ke dashboard...';
            window.location.replace(payload.redirect || 'admin.html');
        } catch (err) {
            loginStatus.className = 'form-status is-error';
            loginStatus.textContent = err.message || 'Gagal terhubung ke server.';
            if (btnSubmit) btnSubmit.disabled = false;
        }
    });
}
