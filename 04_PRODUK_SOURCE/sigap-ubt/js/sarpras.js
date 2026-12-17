import {
    initThemeToggle,
    initLogoutConfirm,
    initFloatingSearch,
    initCameraCapture,
    buatSelToggleMobile,
    kelasBadgeStatus,
    kelasBadgePrioritas,
    labelKategori,
    formatTanggalWaktu
} from './utils.js';

initThemeToggle();
initLogoutConfirm('#btn-logout');
initFloatingSearch('#btn-cari-pill', '#cari-tugas');
initCameraCapture('#btn-kamera-sarpras', '#sarpras-kamera-selesai', '#sarpras-foto-selesai');

const namaPetugasEl = document.querySelector('#nama-petugas-aktif');
const bidangPetugasEl = document.querySelector('#bidang-petugas-aktif');
const btnSegarkan = document.querySelector('#btn-segarkan-tugas');
const btnSegarkanPill = document.querySelector('#btn-segarkan-pill');

const statTotal = document.querySelector('#stat-tugas-total');
const statDitugaskan = document.querySelector('#stat-tugas-ditugaskan');
const statDiproses = document.querySelector('#stat-tugas-diproses');
const statSelesai = document.querySelector('#stat-tugas-selesai');

const inputCari = document.querySelector('#cari-tugas');
const tombolFilter = document.querySelectorAll('[data-status]');
const pesanTugas = document.querySelector('#pesan-tugas');
const tabelTugas = document.querySelector('#tabel-tugas-sarpras');

const dialog = document.querySelector('#dialog-update-sarpras');
const btnTutupDialog = document.querySelector('#tutup-dialog-sarpras');
const rincianTugas = document.querySelector('#rincian-tugas-sarpras');
const fotoTugas = document.querySelector('#foto-tugas-sarpras');

const formUpdate = document.querySelector('#form-update-sarpras');
const inputLaporanId = document.querySelector('#sarpras-laporan-id');
const selectStatusBaru = document.querySelector('#sarpras-status-baru');
const inputFotoSelesai = document.querySelector('#sarpras-foto-selesai');
const inputCatatan = document.querySelector('#sarpras-catatan');
const btnSimpan = document.querySelector('#btn-simpan-sarpras');
const statusForm = document.querySelector('#status-form-sarpras');

let semuaTugas = [];
let statusTerpilih = '';
let laporanAktif = null;

async function pastikanRoleSarpras() {
    try {
        const res = await fetch('api/auth.php');
        const payload = await res.json().catch(() => ({}));
        if (!res.ok || !payload.authenticated || !payload.user) {
            window.location.replace('portal-staf-ubt-x9k4m2.html');
            return false;
        }
        if (payload.user.role !== 'sarpras') {
            window.location.replace('admin.html');
            return false;
        }

        if (namaPetugasEl) namaPetugasEl.textContent = payload.user.nama;
        if (bidangPetugasEl) {
            bidangPetugasEl.textContent = `NIP: ${payload.user.identitas_nomor} • Bidang: ${payload.user.bidang_keahlian || 'Sarana-Prasarana'}`;
        }
        return true;
    } catch {
        window.location.replace('portal-staf-ubt-x9k4m2.html');
        return false;
    }
}

async function muatDaftarTugas() {
    pesanTugas.className = 'api-status';
    pesanTugas.textContent = 'Memuat daftar penugasan dari server...';

    try {
        const res = await fetch('api/laporan.php');
        const payload = await res.json().catch(() => ({}));
        if (res.status === 401 || res.status === 403) {
            window.location.replace('portal-staf-ubt-x9k4m2.html');
            return;
        }
        if (!res.ok) {
            throw new Error(payload.error || 'Gagal memuat tugas.');
        }

        semuaTugas = Array.isArray(payload.data) ? payload.data : [];
        const sum = payload.summary || {};

        if (statTotal) statTotal.textContent = String(sum.total ?? semuaTugas.length);
        if (statDitugaskan) statDitugaskan.textContent = String(sum.ditugaskan ?? 0);
        if (statDiproses) statDiproses.textContent = String(sum.diproses ?? 0);
        if (statSelesai) statSelesai.textContent = String(sum.selesai ?? 0);

        renderTabelTugas();
    } catch (err) {
        pesanTugas.className = 'api-status is-error';
        pesanTugas.textContent = err.message || 'Gagal memuat daftar penugasan.';
    }
}

function renderTabelTugas() {
    tabelTugas.replaceChildren();
    const keyword = String(inputCari?.value || '').toLowerCase().trim();

    let tersaring = semuaTugas;
    if (statusTerpilih !== '') {
        tersaring = tersaring.filter(item => item.status === statusTerpilih);
    }
    if (keyword !== '') {
        tersaring = tersaring.filter(item =>
            String(item.kode_tiket).toLowerCase().includes(keyword) ||
            String(item.jenis_keluhan).toLowerCase().includes(keyword) ||
            String(item.lokasi).toLowerCase().includes(keyword)
        );
    }

    if (tersaring.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6;
        td.className = 'td-empty';
        td.textContent = 'Tidak ada tugas perbaikan yang sesuai dengan filter.';
        tr.append(td);
        tabelTugas.append(tr);

        pesanTugas.className = 'api-status';
        pesanTugas.textContent = 'Menampilkan 0 penugasan.';
        return;
    }

    tersaring.forEach(item => {
        const tr = document.createElement('tr');
        tr.dataset.status = item.status;

        const tdKode = document.createElement('td');
        tdKode.dataset.label = 'Kode Tiket';
        tdKode.className = 'td-nama';
        tdKode.textContent = item.kode_tiket;

        const tdTgl = document.createElement('td');
        tdTgl.dataset.label = 'Tanggal';
        tdTgl.textContent = formatTanggalWaktu(item.tanggal_ditemukan);

        const tdKeluhan = document.createElement('td');
        tdKeluhan.dataset.label = 'Keluhan & Lokasi';
        const judul = document.createElement('div');
        judul.style.fontWeight = '600';
        judul.textContent = item.jenis_keluhan;
        const sub = document.createElement('div');
        sub.style.fontSize = '0.825rem';
        sub.style.color = 'var(--color-muted)';
        sub.textContent = `${item.lokasi} (${item.jumlah_unit} Unit)`;
        tdKeluhan.append(judul, sub);

        const tdPrioritas = document.createElement('td');
        tdPrioritas.dataset.label = 'Prioritas';
        tdPrioritas.className = 'mobile-extra';
        const bPrio = document.createElement('span');
        bPrio.className = kelasBadgePrioritas(item.prioritas || item.tingkat_urgensi);
        bPrio.textContent = String(item.prioritas || item.tingkat_urgensi || '-').toUpperCase();
        tdPrioritas.append(bPrio);

        const tdStatus = document.createElement('td');
        tdStatus.dataset.label = 'Status';
        const bStatus = document.createElement('span');
        bStatus.className = kelasBadgeStatus(item.status);
        bStatus.textContent = item.status;
        tdStatus.append(bStatus);

        const tdAksi = document.createElement('td');
        tdAksi.className = 'td-aksi mobile-extra';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-primary btn-compact';
        btn.textContent = item.status === 'Selesai' ? 'Rincian' : 'Tindak Lanjuti';
        btn.addEventListener('click', () => bukaDialogTugas(item));
        tdAksi.append(btn);

        tr.append(tdKode, tdTgl, tdKeluhan, tdPrioritas, tdStatus, tdAksi, buatSelToggleMobile(tr));
        tabelTugas.append(tr);
    });

    pesanTugas.className = 'api-status is-success';
    pesanTugas.textContent = `Menampilkan ${tersaring.length} penugasan.`;
}

function bukaDialogTugas(item) {
    laporanAktif = item;
    statusForm.className = 'form-status';
    statusForm.textContent = '';

    rincianTugas.replaceChildren();
    const baris = [
        ['Kode Tiket', item.kode_tiket],
        ['Pelapor', `${item.nama_pelapor} (${item.identitas_nomor}) — HP: ${item.no_hp}`],
        ['Fakultas / Prodi', `${item.fakultas} / ${item.prodi}`],
        ['Kategori', labelKategori(item.kategori)],
        ['Keluhan', item.jenis_keluhan],
        ['Lokasi', `${item.lokasi} (${item.jumlah_unit} Unit)`],
        ['Prioritas Admin', String(item.prioritas || item.tingkat_urgensi).toUpperCase()],
        ['Status Saat Ini', item.status],
        ['Uraian Masalah', item.deskripsi]
    ];

    baris.forEach(([label, nilai]) => {
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = nilai;
        rincianTugas.append(dt, dd);
    });

    fotoTugas.replaceChildren();
    const listFoto = [];
    if (item.foto_bukti_awal) listFoto.push(['Foto Kerusakan Awal', item.foto_bukti_awal]);
    if (item.foto_bukti_selesai) listFoto.push(['Foto Bukti Selesai Saat Ini', item.foto_bukti_selesai]);

    if (listFoto.length > 0) {
        listFoto.forEach(([judul, src]) => {
            const card = document.createElement('div');
            card.className = 'evidence-card';
            const h4 = document.createElement('h4');
            h4.textContent = judul;
            const img = document.createElement('img');
            img.src = src;
            img.alt = judul;
            card.append(h4, img);
            fotoTugas.append(card);
        });
        fotoTugas.hidden = false;
    } else {
        fotoTugas.hidden = true;
    }

    inputLaporanId.value = String(item.id);
    selectStatusBaru.value = item.status === 'Selesai' ? 'Selesai' : 'Diproses';
    inputCatatan.value = item.catatan_penanganan || '';
    inputFotoSelesai.value = '';

    if (typeof dialog.showModal === 'function') {
        dialog.showModal();
    } else {
        dialog.setAttribute('open', '');
    }
}

tombolFilter.forEach(btn => {
    btn.addEventListener('click', () => {
        statusTerpilih = btn.dataset.status || '';
        tombolFilter.forEach(b => b.classList.toggle('is-active', b === btn));
        renderTabelTugas();
    });
});

if (inputCari) {
    inputCari.addEventListener('input', renderTabelTugas);
}

if (btnSegarkan) {
    btnSegarkan.addEventListener('click', muatDaftarTugas);
}

if (btnSegarkanPill) {
    btnSegarkanPill.addEventListener('click', muatDaftarTugas);
}

if (btnTutupDialog && dialog) {
    btnTutupDialog.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
}

if (formUpdate) {
    formUpdate.addEventListener('submit', async event => {
        event.preventDefault();
        statusForm.className = 'form-status';
        statusForm.textContent = '';

        const statusBaru = selectStatusBaru.value;
        const file = inputFotoSelesai.files?.[0];
        const sudahAdaFotoSelesai = Boolean(laporanAktif?.foto_bukti_selesai);

        // Validasi Aturan Bisnis di Frontend (dan tetap dicek ulang di Backend)
        if (statusBaru === 'Selesai' && !file && !sudahAdaFotoSelesai) {
            statusForm.className = 'form-status is-error';
            statusForm.textContent = 'Wajib mengunggah foto bukti selesai sebelum mengubah status menjadi Selesai.';
            inputFotoSelesai.focus();
            return;
        }

        if (file) {
            const tipeValid = ['image/jpeg', 'image/png', 'image/webp'];
            if (!tipeValid.includes(file.type)) {
                statusForm.className = 'form-status is-error';
                statusForm.textContent = 'Format foto bukti selesai harus JPG, PNG, atau WEBP.';
                return;
            }
            if (file.size > 2 * 1024 * 1024) {
                statusForm.className = 'form-status is-error';
                statusForm.textContent = 'Ukuran foto bukti selesai maksimal 2 MB.';
                return;
            }
        }

        const formData = new FormData(formUpdate);
        btnSimpan.disabled = true;
        statusForm.textContent = 'Menyimpan pembaruan status...';

        try {
            const res = await fetch('api/laporan.php?action=update_status', {
                method: 'POST',
                body: formData
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(payload.error || 'Gagal memperbarui status.');
            }

            statusForm.className = 'form-status is-success';
            statusForm.textContent = payload.message || 'Status berhasil diperbarui.';
            await muatDaftarTugas();
            setTimeout(() => dialog.close(), 900);
        } catch (err) {
            statusForm.className = 'form-status is-error';
            statusForm.textContent = err.message || 'Terjadi kesalahan saat menyimpan.';
        } finally {
            btnSimpan.disabled = false;
        }
    });
}

(async () => {
    const ok = await pastikanRoleSarpras();
    if (ok) {
        await muatDaftarTugas();
    }
})();
