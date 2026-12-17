const ICON_MOON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
const ICON_SUN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;

export function initThemeToggle(buttonSelector = '#theme-button') {
    const savedTheme = localStorage.getItem('sigap_theme') ?? 'light';
    document.documentElement.dataset.theme = savedTheme;

    const themeButton = document.querySelector(buttonSelector);
    if (!themeButton) return;

    const updateButtonState = (theme) => {
        const isDark = theme === 'dark';
        themeButton.setAttribute('aria-pressed', String(isDark));
        themeButton.setAttribute('aria-label', isDark ? 'Mode Terang' : 'Mode Gelap');
        themeButton.setAttribute('data-tooltip', isDark ? 'Mode Terang' : 'Mode Gelap');
        themeButton.removeAttribute('title');
        themeButton.innerHTML = isDark ? ICON_SUN : ICON_MOON;
    };

    updateButtonState(savedTheme);

    themeButton.addEventListener('click', () => {
        const currentTheme = document.documentElement.dataset.theme;
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = nextTheme;
        localStorage.setItem('sigap_theme', nextTheme);
        updateButtonState(nextTheme);
    });
}

export function ringkasInventaris(data) {
    if (!Array.isArray(data)) {
        throw new TypeError('Data harus berupa array');
    }

    return {
        jenisAlat: data.length,
        totalUnit: data.reduce((sum, item) => sum + Number(item.jumlah || 0), 0),
        perluCek: data.filter(item => item.kondisi !== 'Baik').length
    };
}

export function cariAlatById(data, id) {
    if (!Array.isArray(data)) {
        throw new TypeError('Data harus berupa array');
    }

    return data.find(item => Number(item.id) === Number(id));
}

export function formatRingkasanAlat({ nama, jumlah, kondisi, lokasi }) {
    return `${nama} | Lokasi: ${lokasi} | Jumlah: ${jumlah} unit | Status: ${kondisi}`;
}

export function kelasBadgeStatus(status) {
    switch (status) {
        case 'Selesai':
            return 'badge badge-baik';
        case 'Diproses':
            return 'badge badge-cek';
        case 'Ditugaskan':
            return 'badge badge-ditugaskan';
        case 'Ditolak':
            return 'badge badge-rusak';
        default:
            return 'badge badge-diajukan';
    }
}

export function kelasBadgePrioritas(prioritas) {
    const val = String(prioritas || '').toLowerCase();
    if (val === 'tinggi') return 'badge badge-rusak';
    if (val === 'sedang') return 'badge badge-cek';
    if (val === 'rendah') return 'badge badge-baik';
    return 'badge badge-diajukan';
}

export function labelKategori(kategori) {
    const map = {
        kelistrikan: 'Kelistrikan & Penerangan',
        elektronik: 'Peralatan Elektronik',
        furnitur: 'Furnitur',
        sanitasi: 'Sanitasi & Plumbing',
        jaringan: 'Jaringan & Komputer',
        komputer: 'Jaringan & Komputer'
    };
    const key = String(kategori || '').toLowerCase();
    return map[key] ?? (kategori || '-');
}

export function formatTanggalWaktu(value) {
    if (!value) return '-';
    const normalized = String(value).replace(' ', 'T');
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return String(value);
    const hasTime = String(value).includes(':');
    return date.toLocaleString('id-ID', hasTime
        ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
        : { day: '2-digit', month: 'short', year: 'numeric' }
    );
}

export function initLogoutConfirm(buttonSelector, redirectUrl = 'portal-staf-ubt-x9k4m2.html') {
    const btnLogout = document.querySelector(buttonSelector);
    const dialogLogout = document.querySelector('#dialog-konfirmasi-logout');
    const btnBatal = document.querySelector('#btn-batal-logout');
    const btnSetuju = document.querySelector('#btn-setuju-logout');
    if (!btnLogout) return;

    const prosesLogout = async () => {
        await fetch('api/auth.php?action=logout', { method: 'POST' }).catch(() => {});
        window.location.replace(redirectUrl);
    };

    if (!dialogLogout) {
        btnLogout.addEventListener('click', prosesLogout);
        return;
    }

    btnLogout.addEventListener('click', () => {
        if (typeof dialogLogout.showModal === 'function') {
            dialogLogout.showModal();
        } else {
            dialogLogout.setAttribute('open', '');
        }
    });

    if (btnBatal) {
        btnBatal.addEventListener('click', () => dialogLogout.close());
    }

    dialogLogout.addEventListener('click', event => {
        if (event.target === dialogLogout) dialogLogout.close();
    });

    if (btnSetuju) {
        btnSetuju.addEventListener('click', async () => {
            btnSetuju.disabled = true;
            await prosesLogout();
        });
    }
}

export function buatSelToggleMobile(tr) {
    const td = document.createElement('td');
    td.className = 'td-mobile-toggle';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-secondary btn-compact btn-mobile-toggle';
    btn.setAttribute('aria-expanded', 'false');

    const labelSpan = document.createElement('span');
    labelSpan.textContent = 'Selengkapnya';

    const arrowSpan = document.createElement('span');
    arrowSpan.setAttribute('aria-hidden', 'true');
    arrowSpan.textContent = '▾';

    btn.append(labelSpan, arrowSpan);
    btn.addEventListener('click', () => {
        const expanded = tr.classList.toggle('is-expanded');
        btn.setAttribute('aria-expanded', String(expanded));
        labelSpan.textContent = expanded ? 'Sembunyikan' : 'Selengkapnya';
        arrowSpan.textContent = expanded ? '▴' : '▾';
    });

    td.append(btn);
    return td;
}

export function initFloatingSearch(buttonSelector, inputSelector, onBeforeFocus) {
    const btn = document.querySelector(buttonSelector);
    const input = document.querySelector(inputSelector);
    if (!btn || !input) return;

    btn.addEventListener('click', () => {
        if (typeof onBeforeFocus === 'function') {
            onBeforeFocus();
        }
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => input.focus(), 220);
    });
}

export function initCameraCapture(buttonSelector, cameraInputSelector, targetInputSelector) {
    const btn = document.querySelector(buttonSelector);
    const cameraInput = document.querySelector(cameraInputSelector);
    const targetInput = document.querySelector(targetInputSelector);
    if (!btn || !cameraInput || !targetInput) return;

    const masukkanFileKeInput = (file) => {
        if (!file || typeof DataTransfer !== 'function') return;
        const dt = new DataTransfer();
        dt.items.add(file);
        targetInput.files = dt.files;
        targetInput.dispatchEvent(new Event('change', { bubbles: true }));
    };

    cameraInput.addEventListener('change', () => {
        const file = cameraInput.files?.[0];
        if (file) masukkanFileKeInput(file);
    });

    btn.addEventListener('click', async () => {
        if (!navigator.mediaDevices?.getUserMedia) {
            cameraInput.value = '';
            cameraInput.click();
            return;
        }

        let stream = null;
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' } },
                audio: false
            });
        } catch {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            } catch {
                cameraInput.value = '';
                cameraInput.click();
                return;
            }
        }

        const dialog = document.createElement('dialog');
        dialog.className = 'detail-dialog';
        dialog.setAttribute('aria-label', 'Ambil Foto dari Kamera');

        const content = document.createElement('div');
        content.className = 'dialog-content';

        const header = document.createElement('div');
        header.className = 'dialog-header';
        const title = document.createElement('h3');
        title.textContent = 'Ambil Foto Kamera';
        const btnClose = document.createElement('button');
        btnClose.type = 'button';
        btnClose.className = 'btn btn-secondary btn-compact';
        btnClose.textContent = 'Batal';
        header.append(title, btnClose);

        const video = document.createElement('video');
        video.className = 'camera-preview-video';
        video.autoplay = true;
        video.playsInline = true;
        video.muted = true;
        video.srcObject = stream;

        const actions = document.createElement('div');
        actions.className = 'form-actions';
        actions.style.marginTop = '1rem';
        const btnSnap = document.createElement('button');
        btnSnap.type = 'button';
        btnSnap.className = 'btn btn-primary';
        btnSnap.style.width = '100%';
        btnSnap.textContent = 'Ambil Foto';
        actions.append(btnSnap);

        content.append(header, video, actions);
        dialog.append(content);
        document.body.append(dialog);

        const tutupKamera = () => {
            stream?.getTracks().forEach(track => track.stop());
            if (dialog.open) dialog.close();
            dialog.remove();
        };

        if (typeof dialog.showModal === 'function') {
            dialog.showModal();
        } else {
            dialog.setAttribute('open', '');
        }
        video.play().catch(() => {});

        btnClose.addEventListener('click', tutupKamera);
        dialog.addEventListener('cancel', event => {
            event.preventDefault();
            tutupKamera();
        });
        dialog.addEventListener('click', event => {
            if (event.target === dialog) tutupKamera();
        });

        btnSnap.addEventListener('click', () => {
            const width = video.videoWidth || 1280;
            const height = video.videoHeight || 720;
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                tutupKamera();
                return;
            }

            ctx.drawImage(video, 0, 0, width, height);
            canvas.toBlob(blob => {
                if (blob) {
                    const file = new File([blob], `kamera_${Date.now()}.jpg`, { type: 'image/jpeg' });
                    masukkanFileKeInput(file);
                }
                tutupKamera();
            }, 'image/jpeg', 0.9);
        });
    });
}
