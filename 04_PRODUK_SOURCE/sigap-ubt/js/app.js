import { initThemeToggle, initCameraCapture, labelKategori } from './utils.js';

initThemeToggle();
initCameraCapture('#btn-kamera-kerusakan', '#kamera-kerusakan', '#bukti-kerusakan');

const formLapor = document.querySelector('#lapor-form');
const statusForm = document.querySelector('#form-status');
const previewData = document.querySelector('#preview-data');
const previewList = document.querySelector('#preview-list');
const selectTemplateKeluhan = document.querySelector('#template-keluhan');
const grupKeluhanLainnya = document.querySelector('#grup-keluhan-lainnya');
const inputKeluhanLainnya = document.querySelector('#keluhan-lainnya');
const selectKategoriFasilitas = document.querySelector('#kategori-fasilitas');
const selectFakultas = document.querySelector('#fakultas-pelapor');
const selectProdi = document.querySelector('#prodi-pelapor');

const prodiByFakultas = {
    'Fakultas Teknik': [
        'S1 Teknik Sipil',
        'S1 Teknik Elektro',
        'S1 Teknik Mesin',
        'S1 Teknik Komputer'
    ],
    'Fakultas Ekonomi dan Bisnis': [
        'S1 Manajemen',
        'S1 Ekonomi Pembangunan',
        'S1 Akuntansi',
        'S2 Magister Manajemen'
    ],
    'Fakultas Hukum': [
        'S1 Hukum',
        'S1 Hukum Bisnis',
        'S2 Magister Hukum'
    ],
    'Fakultas Pertanian': [
        'S1 Agroteknologi',
        'S1 Agribisnis',
        'S2 Magister Ilmu Pertanian'
    ],
    'Fakultas Perikanan dan Ilmu Kelautan': [
        'S1 Akuakultur',
        'S1 Manajemen Sumber Daya Perairan',
        'S1 Teknologi Hasil Perikanan',
        'S2 Magister Manajemen Sumber Daya Perairan'
    ],
    'Fakultas Keguruan dan Ilmu Pendidikan': [
        'S1 Pendidikan Bahasa Inggris',
        'S1 Pendidikan Bahasa Indonesia',
        'S1 Pendidikan Biologi',
        'S1 Pendidikan Matematika',
        'S1 Pendidikan Guru Sekolah Dasar (PGSD)',
        'S1 Bimbingan dan Konseling',
        'S2 Magister Pendidikan Bahasa Inggris',
        'S2 Magister Pendidikan Dasar',
        'Pendidikan Profesi Guru (PPG)'
    ],
    'Fakultas Ilmu Kesehatan': [
        'D3 Keperawatan',
        'D3 Kebidanan',
        'S1 Keperawatan',
        'S1 Kebidanan',
        'S1 Psikologi'
    ],
    'Fakultas Kedokteran': [
        'S1 Kedokteran'
    ],
    'Unit Kerja / Pascasarjana': [
        'Program Pascasarjana',
        'UPT / Biro / Unit Kerja Kampus'
    ]
};

function perbaruiPilihanProdi() {
    if (!selectFakultas || !selectProdi) return;
    const fakultas = selectFakultas.value;
    const daftarProdi = prodiByFakultas[fakultas] || [];

    selectProdi.replaceChildren();
    const optDefault = document.createElement('option');

    if (daftarProdi.length === 0) {
        optDefault.value = '';
        optDefault.textContent = 'Pilih Fakultas / Unit Kerja terlebih dahulu';
        selectProdi.append(optDefault);
        selectProdi.disabled = true;
        return;
    }

    optDefault.value = '';
    optDefault.textContent = 'Pilih Program Studi / Unit';
    selectProdi.append(optDefault);

    daftarProdi.forEach(prodi => {
        const opt = document.createElement('option');
        opt.value = prodi;
        opt.textContent = prodi;
        selectProdi.append(opt);
    });

    selectProdi.disabled = false;
    const errProdi = document.querySelector('#error-prodi');
    if (errProdi) errProdi.textContent = '';
    selectProdi.removeAttribute('aria-invalid');
}

if (selectFakultas) {
    selectFakultas.addEventListener('change', perbaruiPilihanProdi);
}

const tiketHasilBox = document.querySelector('#tiket-hasil');
const teksKodeTiket = document.querySelector('#teks-kode-tiket');
const btnSalinTiket = document.querySelector('#btn-salin-tiket');
const linkLacakTiket = document.querySelector('#link-lacak-tiket');

const dialogRecaptcha = document.querySelector('#dialog-recaptcha');
const btnTutupRecaptcha = document.querySelector('#tutup-dialog-recaptcha');
const btnKonfirmasiRecaptcha = document.querySelector('#btn-konfirmasi-recaptcha');
const recaptchaWidgetBox = document.querySelector('#recaptcha-widget-box');
const recaptchaError = document.querySelector('#recaptcha-error');

let recaptchaEnabled = false;
let recaptchaSiteKey = '';
let recaptchaWidgetId = null;
let recaptchaScriptPromise = null;
let pendingFormData = null;

async function inisialisasiKonfigurasiRecaptcha() {
    try {
        const res = await fetch('api/config.php');
        const cfg = await res.json().catch(() => ({}));
        if (res.ok && cfg.recaptcha_enabled && cfg.recaptcha_site_key) {
            recaptchaEnabled = true;
            recaptchaSiteKey = String(cfg.recaptcha_site_key);
        }
    } catch {
        // Abaikan jika config tidak dapat dimuat
    }
}

function muatScriptRecaptcha() {
    if (window.grecaptcha && typeof window.grecaptcha.render === 'function') {
        return Promise.resolve();
    }
    if (recaptchaScriptPromise) {
        return recaptchaScriptPromise;
    }

    recaptchaScriptPromise = new Promise((resolve, reject) => {
        window.__onSigapRecaptchaLoad = () => resolve();
        const script = document.createElement('script');
        script.src = 'https://www.google.com/recaptcha/api.js?onload=__onSigapRecaptchaLoad&render=explicit&hl=id';
        script.async = true;
        script.defer = true;
        script.onerror = () => reject(new Error('Gagal memuat skrip Google reCAPTCHA. Periksa koneksi internet Anda.'));
        document.head.append(script);
    });

    return recaptchaScriptPromise;
}

inisialisasiKonfigurasiRecaptcha();

const tanggalInput = document.querySelector('#tanggal-ditemukan');
if (tanggalInput && !tanggalInput.value) {
    tanggalInput.value = new Date().toISOString().slice(0, 10);
}

const kategoriValid = ['kelistrikan', 'elektronik', 'furnitur', 'sanitasi', 'jaringan'];
const urgensiValid = ['rendah', 'sedang', 'tinggi'];
const tipeGambarValid = ['image/jpeg', 'image/png', 'image/webp'];
const ukuranMaksGambarBytes = 2 * 1024 * 1024;

const labelKolom = {
    kode_tiket: 'Kode Tiket',
    nama_pelapor: 'Nama Pelapor',
    identitas_nomor: 'NPM / NIP',
    no_hp: 'Nomor HP / WhatsApp',
    email_pelapor: 'Email Sivitas UBT',
    fakultas: 'Fakultas / Unit Kerja',
    prodi: 'Program Studi',
    jenis_keluhan: 'Keluhan',
    kategori_fasilitas: 'Kategori Fasilitas',
    tingkat_urgensi: 'Tingkat Urgensi',
    jumlah_fasilitas: 'Jumlah Unit Rusak',
    lokasi_gedung: 'Lokasi Fasilitas',
    tanggal_ditemukan: 'Tanggal Ditemukan',
    deskripsi_laporan: 'Uraian Masalah'
};

function perbaruiTampilanKeluhanLainnya() {
    if (!selectTemplateKeluhan || !grupKeluhanLainnya || !inputKeluhanLainnya) return;
    const isLainnya = selectTemplateKeluhan.value === 'lainnya';
    grupKeluhanLainnya.hidden = !isLainnya;
    inputKeluhanLainnya.required = isLainnya;
    if (!isLainnya) {
        inputKeluhanLainnya.value = '';
        const errLainnya = document.querySelector('#error-keluhan_lainnya');
        if (errLainnya) errLainnya.textContent = '';
        inputKeluhanLainnya.removeAttribute('aria-invalid');
    }
}

if (selectTemplateKeluhan) {
    selectTemplateKeluhan.addEventListener('change', () => {
        perbaruiTampilanKeluhanLainnya();
        const selectedOption = selectTemplateKeluhan.selectedOptions[0];
        const kategoriTemplate = selectedOption?.dataset.kategori;
        if (kategoriTemplate && selectKategoriFasilitas) {
            selectKategoriFasilitas.value = kategoriTemplate;
        }
    });
}

function validateForm(data) {
    const errors = {};

    const nama = String(data.get('nama_pelapor') || '').trim();
    const identitas = String(data.get('identitas_nomor') || '').trim();
    const noHp = String(data.get('no_hp') || '').trim();
    const email = String(data.get('email_pelapor') || '').trim();
    const fakultas = String(data.get('fakultas') || '').trim();
    const prodi = String(data.get('prodi') || '').trim();
    const templateKeluhan = String(data.get('template_keluhan') || '').trim();
    const keluhanLainnya = String(data.get('keluhan_lainnya') || '').trim();
    const kategori = String(data.get('kategori_fasilitas') || '').trim();
    const urgensi = String(data.get('tingkat_urgensi') || '').trim();
    const jumlahRaw = String(data.get('jumlah_fasilitas') || '').trim();
    const jumlah = Number(jumlahRaw);
    const lokasi = String(data.get('lokasi_gedung') || '').trim();
    const tanggal = String(data.get('tanggal_ditemukan') || '').trim();
    const deskripsi = String(data.get('deskripsi_laporan') || '').trim();
    const fileBukti = data.get('bukti_kerusakan');

    if (!nama) {
        errors.nama_pelapor = 'Nama pelapor wajib diisi.';
    } else if (nama.length < 3) {
        errors.nama_pelapor = 'Nama pelapor minimal 3 karakter.';
    } else if (nama.length > 100) {
        errors.nama_pelapor = 'Nama pelapor maksimal 100 karakter.';
    }

    if (!identitas) {
        errors.identitas_nomor = 'NPM atau NIP wajib diisi.';
    }

    if (!noHp) {
        errors.no_hp = 'Nomor HP / WhatsApp wajib diisi.';
    } else if (!/^[0-9+\-\s]{9,20}$/.test(noHp)) {
        errors.no_hp = 'Format nomor HP tidak valid (minimal 9 digit angka).';
    }

    if (!email) {
        errors.email_pelapor = 'Email sivitas wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email_pelapor = 'Format email tidak valid.';
    }

    if (!fakultas) {
        errors.fakultas = 'Fakultas atau unit kerja wajib dipilih.';
    }

    if (!prodi) {
        errors.prodi = 'Program studi wajib diisi.';
    }

    if (!templateKeluhan) {
        errors.template_keluhan = 'Silakan pilih template keluhan atau opsi Lainnya.';
    } else if (templateKeluhan === 'lainnya' && keluhanLainnya.length < 5) {
        errors.keluhan_lainnya = 'Tuliskan keluhan Anda minimal 5 karakter.';
    }

    if (!kategori) {
        errors.kategori_fasilitas = 'Kategori kerusakan wajib dipilih.';
    } else if (!kategoriValid.includes(kategori)) {
        errors.kategori_fasilitas = 'Kategori yang dipilih tidak terdaftar.';
    }

    if (!urgensi) {
        errors.tingkat_urgensi = 'Tingkat urgensi wajib dipilih.';
    } else if (!urgensiValid.includes(urgensi)) {
        errors.tingkat_urgensi = 'Tingkat urgensi tidak valid.';
    }

    if (!jumlahRaw) {
        errors.jumlah_fasilitas = 'Jumlah fasilitas rusak wajib diisi.';
    } else if (!Number.isInteger(jumlah) || jumlah < 1) {
        errors.jumlah_fasilitas = 'Jumlah harus berupa bilangan bulat minimal 1.';
    }

    if (!lokasi) {
        errors.lokasi_gedung = 'Lokasi gedung dan ruangan wajib diisi.';
    }

    if (!tanggal) {
        errors.tanggal_ditemukan = 'Tanggal ditemukan wajib diisi.';
    } else {
        const tglInput = new Date(`${tanggal}T00:00:00`);
        const tglHariIni = new Date();
        tglHariIni.setHours(23, 59, 59, 999);
        if (tglInput > tglHariIni) {
            errors.tanggal_ditemukan = 'Tanggal pelaporan tidak boleh melebihi hari ini.';
        }
    }

    if (!deskripsi) {
        errors.deskripsi_laporan = 'Uraian masalah wajib diisi.';
    } else if (deskripsi.length < 10) {
        errors.deskripsi_laporan = 'Uraian masalah minimal 10 karakter agar jelas bagi teknisi.';
    }

    if (fileBukti instanceof File && fileBukti.size > 0) {
        if (!tipeGambarValid.includes(fileBukti.type)) {
            errors.bukti_kerusakan = 'Format file harus JPG, PNG, atau WEBP.';
        } else if (fileBukti.size > ukuranMaksGambarBytes) {
            errors.bukti_kerusakan = 'Ukuran file foto maksimal 2 MB.';
        }
    }

    return errors;
}

function bersihkanPesanValidasi() {
    if (!formLapor) return;
    document.querySelectorAll('.error-message').forEach(el => {
        el.textContent = '';
    });
    formLapor.querySelectorAll('[aria-invalid="true"]').forEach(el => {
        el.removeAttribute('aria-invalid');
    });
    if (statusForm) {
        statusForm.className = 'form-status';
        statusForm.textContent = '';
    }
}

function sembunyikanHasilSebelumnya() {
    if (tiketHasilBox) tiketHasilBox.hidden = true;
    if (previewData) previewData.hidden = true;
    if (previewList) previewList.replaceChildren();
}

if (btnSalinTiket && teksKodeTiket) {
    btnSalinTiket.addEventListener('click', async () => {
        const kode = teksKodeTiket.textContent?.trim() ?? '';
        if (!kode || kode === '-') return;
        try {
            await navigator.clipboard.writeText(kode);
            btnSalinTiket.textContent = 'Tersalin!';
            setTimeout(() => {
                btnSalinTiket.textContent = 'Salin Kode Tiket';
            }, 2000);
        } catch {
            btnSalinTiket.textContent = kode;
        }
    });
}

async function kirimLaporanKeServer(data) {
    const btnSubmit = formLapor.querySelector('button[type="submit"]');
    if (btnSubmit) btnSubmit.disabled = true;
    statusForm.className = 'form-status';
    statusForm.textContent = 'Mengirim laporan kerusakan ke server...';

    try {
        const response = await fetch('api/laporan.php', {
            method: 'POST',
            body: data
        });

        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(payload.error || `Gagal mengirim laporan (HTTP ${response.status}).`);
        }

        const hasil = payload.data || {};
        const kodeTiket = hasil.kode_tiket || '-';

        statusForm.className = 'form-status is-success';
        statusForm.textContent = payload.message || 'Laporan kerusakan berhasil dikirim.';

        if (teksKodeTiket) teksKodeTiket.textContent = kodeTiket;
        if (linkLacakTiket) {
            linkLacakTiket.href = `lacak.html?tiket=${encodeURIComponent(kodeTiket)}`;
        }
        if (tiketHasilBox) tiketHasilBox.hidden = false;

        const ringkasanTampil = [
            ['kode_tiket', kodeTiket],
            ['nama_pelapor', data.get('nama_pelapor')],
            ['identitas_nomor', data.get('identitas_nomor')],
            ['fakultas', `${data.get('fakultas')} — ${data.get('prodi')}`],
            ['jenis_keluhan', hasil.jenis_keluhan || data.get('template_keluhan')],
            ['kategori_fasilitas', labelKategori(data.get('kategori_fasilitas'))],
            ['lokasi_gedung', data.get('lokasi_gedung')],
            ['tingkat_urgensi', String(data.get('tingkat_urgensi') || '').toUpperCase()],
            ['tanggal_ditemukan', data.get('tanggal_ditemukan')]
        ];

        ringkasanTampil.forEach(([key, val]) => {
            const li = document.createElement('li');
            const strong = document.createElement('strong');
            strong.textContent = `${labelKolom[key] ?? key}: `;
            li.append(strong, document.createTextNode(String(val ?? '-')));
            previewList.append(li);
        });
        if (previewData) previewData.hidden = false;

        formLapor.reset();
        perbaruiPilihanProdi();
        perbaruiTampilanKeluhanLainnya();
        if (tanggalInput) {
            tanggalInput.value = new Date().toISOString().slice(0, 10);
        }
    } catch (error) {
        statusForm.className = 'form-status is-error';
        statusForm.textContent = error.message || 'Terjadi kendala jaringan saat mengirim laporan.';
    } finally {
        if (btnSubmit) btnSubmit.disabled = false;
    }
}

async function bukaPopupRecaptcha(data) {
    pendingFormData = data;
    if (recaptchaError) recaptchaError.textContent = '';

    dialogRecaptcha.hidden = false;

    try {
        await muatScriptRecaptcha();
        if (recaptchaWidgetId === null) {
            recaptchaWidgetId = window.grecaptcha.render(recaptchaWidgetBox, {
                sitekey: recaptchaSiteKey,
                theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
            });
        } else {
            window.grecaptcha.reset(recaptchaWidgetId);
        }
    } catch (err) {
        if (recaptchaError) {
            recaptchaError.textContent = err.message || 'Gagal memuat Google reCAPTCHA.';
        }
    }
}

if (btnTutupRecaptcha && dialogRecaptcha) {
    btnTutupRecaptcha.addEventListener('click', () => {
        pendingFormData = null;
        dialogRecaptcha.hidden = true;
    });
}

if (btnKonfirmasiRecaptcha && dialogRecaptcha) {
    btnKonfirmasiRecaptcha.addEventListener('click', async () => {
        if (recaptchaError) recaptchaError.textContent = '';

        if (!window.grecaptcha || recaptchaWidgetId === null) {
            if (recaptchaError) recaptchaError.textContent = 'Widget reCAPTCHA belum siap. Silakan tunggu sebentar.';
            return;
        }

        const token = window.grecaptcha.getResponse(recaptchaWidgetId);
        if (!token) {
            if (recaptchaError) recaptchaError.textContent = 'Silakan centang kotak "Saya bukan robot" terlebih dahulu.';
            return;
        }

        if (!pendingFormData) {
            dialogRecaptcha.hidden = true;
            return;
        }

        const dataUntukKirim = pendingFormData;
        dataUntukKirim.set('g_recaptcha_response', token);
        pendingFormData = null;
        dialogRecaptcha.hidden = true;

        await kirimLaporanKeServer(dataUntukKirim);
    });
}

if (formLapor) {
    formLapor.addEventListener('submit', async event => {
        event.preventDefault();

        const data = new FormData(formLapor);
        const errors = validateForm(data);

        bersihkanPesanValidasi();
        sembunyikanHasilSebelumnya();

        if (Object.keys(errors).length > 0) {
            for (const [field, message] of Object.entries(errors)) {
                const errorSpan = document.querySelector(`#error-${field}`);
                if (errorSpan) errorSpan.textContent = message;

                const inputEl = formLapor.elements[field];
                if (inputEl) inputEl.setAttribute('aria-invalid', 'true');
            }

            const firstErrorField = Object.keys(errors)[0];
            formLapor.elements[firstErrorField]?.focus();

            statusForm.className = 'form-status is-error';
            statusForm.textContent = 'Laporan belum dapat dikirim. Periksa kembali kolom yang ditandai merah.';
            return;
        }

        if (recaptchaEnabled && recaptchaSiteKey && dialogRecaptcha) {
            await bukaPopupRecaptcha(data);
            return;
        }

        await kirimLaporanKeServer(data);
    });

    formLapor.addEventListener('reset', () => {
        bersihkanPesanValidasi();
        setTimeout(() => {
            perbaruiPilihanProdi();
            perbaruiTampilanKeluhanLainnya();
        }, 0);
    });
}
