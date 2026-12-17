import {
    initThemeToggle,
    initLogoutConfirm,
    initFloatingSearch,
    buatSelToggleMobile,
    kelasBadgeStatus,
    kelasBadgePrioritas,
    labelKategori,
    formatTanggalWaktu
} from './utils.js';

initThemeToggle();
initLogoutConfirm('#btn-logout-admin');
initFloatingSearch('#btn-cari-pill', '#adm-cari', () => {
    const tabKelola = document.querySelector('#tab-btn-kelola');
    if (tabKelola) tabKelola.click();
});

const namaAdminEl = document.querySelector('#nama-admin-aktif');
const emailAdminEl = document.querySelector('#email-admin-aktif');
const btnSegarkan = document.querySelector('#btn-segarkan-admin');
const btnSegarkanPill = document.querySelector('#btn-segarkan-pill');

// Tabs
const tabButtons = document.querySelectorAll('[role="tab"]');
const tabPanels = document.querySelectorAll('[role="tabpanel"]');

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetId = btn.dataset.tab;
        tabButtons.forEach(b => {
            const aktif = b === btn;
            b.classList.toggle('is-active', aktif);
            b.setAttribute('aria-selected', String(aktif));
        });
        tabPanels.forEach(panel => {
            panel.hidden = panel.id !== targetId;
        });
        if (targetId === 'panel-rekap') {
            muatDataRekap();
        }
    });
});

// Panel 1 Elements
const statTotal = document.querySelector('#adm-stat-total');
const statDiajukan = document.querySelector('#adm-stat-diajukan');
const statDitugaskan = document.querySelector('#adm-stat-ditugaskan');
const statDiproses = document.querySelector('#adm-stat-diproses');
const statSelesai = document.querySelector('#adm-stat-selesai');
const statDitolak = document.querySelector('#adm-stat-ditolak');

const admCari = document.querySelector('#adm-cari');
const admFilterButtons = document.querySelectorAll('[data-adm-status]');
const admPesanTabel = document.querySelector('#adm-pesan-tabel');
const admTabelLaporan = document.querySelector('#adm-tabel-laporan');

// Dialog Elements
const dialogAdmin = document.querySelector('#dialog-kelola-admin');
const tutupDialogAdmin = document.querySelector('#tutup-dialog-admin');
const admDetailList = document.querySelector('#adm-detail-list');
const admDetailFoto = document.querySelector('#adm-detail-foto');
const admDetailTimeline = document.querySelector('#adm-detail-timeline');

const formAssign = document.querySelector('#form-assign-admin');
const inputAssignId = document.querySelector('#assign-laporan-id');
const selectAssignPrioritas = document.querySelector('#assign-prioritas');
const selectAssignPetugas = document.querySelector('#assign-petugas');
const inputAssignCatatan = document.querySelector('#assign-catatan');
const btnSubmitAssign = document.querySelector('#btn-submit-assign');

const formReject = document.querySelector('#form-reject-admin');
const inputRejectAlasan = document.querySelector('#reject-alasan');
const btnSubmitReject = document.querySelector('#btn-submit-reject');
const statusAksiAdmin = document.querySelector('#status-aksi-admin');

// Panel 2 (Rekap) Elements
const formFilterRekap = document.querySelector('#form-filter-rekap');
const rekapTglMulai = document.querySelector('#rekap-tgl-mulai');
const rekapTglAkhir = document.querySelector('#rekap-tgl-akhir');
const rekapKategori = document.querySelector('#rekap-kategori');
const rekapStatus = document.querySelector('#rekap-status');
const btnCetakRekap = document.querySelector('#btn-cetak-rekap');

const rekapStatTotal = document.querySelector('#rekap-stat-total');
const rekapStatSelesai = document.querySelector('#rekap-stat-selesai');
const rekapStatProses = document.querySelector('#rekap-stat-proses');
const rekapStatLain = document.querySelector('#rekap-stat-lain');
const rekapPesan = document.querySelector('#rekap-pesan');
const rekapTabelBody = document.querySelector('#rekap-tabel-body');

// Panel 3 (Tambah Alat) Elements
const formTambahAlat = document.querySelector('#form-tambah-alat');
const statusTambahAlat = document.querySelector('#status-tambah-alat');

let semuaLaporan = [];
let daftarPetugas = [];
let statusFilterCepat = '';

async function pastikanRoleAdmin() {
    try {
        const res = await fetch('api/auth.php');
        const payload = await res.json().catch(() => ({}));
        if (!res.ok || !payload.authenticated || !payload.user) {
            window.location.replace('portal-staf-ubt-x9k4m2.html');
            return false;
        }
        if (payload.user.role !== 'admin') {
            window.location.replace('sarpras.html');
            return false;
        }

        if (namaAdminEl) namaAdminEl.textContent = payload.user.nama;
        if (emailAdminEl) {
            emailAdminEl.textContent = `${payload.user.email} • NIP: ${payload.user.identitas_nomor}`;
        }
        return true;
    } catch {
        window.location.replace('portal-staf-ubt-x9k4m2.html');
        return false;
    }
}

async function muatDaftarPetugas() {
    try {
        const res = await fetch('api/petugas.php');
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) return;

        daftarPetugas = Array.isArray(payload.data) ? payload.data : [];
        selectAssignPetugas.replaceChildren();

        const optDefault = document.createElement('option');
        optDefault.value = '';
        optDefault.textContent = 'Pilih Petugas Sarpras';
        selectAssignPetugas.append(optDefault);

        daftarPetugas.forEach(p => {
            const opt = document.createElement('option');
            opt.value = String(p.id);
            opt.textContent = `${p.nama} — ${p.bidang_keahlian || 'Sarpras'} (${p.tugas_aktif} tugas aktif)`;
            selectAssignPetugas.append(opt);
        });
    } catch {
        // Abaikan jika gagal sementara
    }
}

async function muatSemuaLaporan() {
    admPesanTabel.className = 'api-status';
    admPesanTabel.textContent = 'Memuat data laporan kerusakan...';

    try {
        const res = await fetch('api/laporan.php');
        const payload = await res.json().catch(() => ({}));
        if (res.status === 401 || res.status === 403) {
            window.location.replace('portal-staf-ubt-x9k4m2.html');
            return;
        }
        if (!res.ok) {
            throw new Error(payload.error || 'Gagal memuat laporan.');
        }

        semuaLaporan = Array.isArray(payload.data) ? payload.data : [];
        const sum = payload.summary || {};

        statTotal.textContent = String(sum.total ?? semuaLaporan.length);
        statDiajukan.textContent = String(sum.diajukan ?? 0);
        statDitugaskan.textContent = String(sum.ditugaskan ?? 0);
        statDiproses.textContent = String(sum.diproses ?? 0);
        statSelesai.textContent = String(sum.selesai ?? 0);
        statDitolak.textContent = String(sum.ditolak ?? 0);

        renderTabelKelola();
    } catch (err) {
        admPesanTabel.className = 'api-status is-error';
        admPesanTabel.textContent = err.message || 'Gagal memuat laporan.';
    }
}

function renderTabelKelola() {
    admTabelLaporan.replaceChildren();
    const kw = String(admCari?.value || '').toLowerCase().trim();

    let list = semuaLaporan;
    if (statusFilterCepat !== '') {
        list = list.filter(item => item.status === statusFilterCepat);
    }
    if (kw !== '') {
        list = list.filter(item =>
            String(item.kode_tiket).toLowerCase().includes(kw) ||
            String(item.nama_pelapor).toLowerCase().includes(kw) ||
            String(item.identitas_nomor || '').toLowerCase().includes(kw) ||
            String(item.jenis_keluhan).toLowerCase().includes(kw) ||
            String(item.lokasi).toLowerCase().includes(kw)
        );
    }

    if (list.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 7;
        td.className = 'td-empty';
        td.textContent = 'Tidak ada laporan yang cocok dengan filter pencarian.';
        tr.append(td);
        admTabelLaporan.append(tr);

        admPesanTabel.className = 'api-status';
        admPesanTabel.textContent = 'Menampilkan 0 laporan.';
        return;
    }

    list.forEach(item => {
        const tr = document.createElement('tr');
        tr.dataset.status = item.status;

        const tdKode = document.createElement('td');
        tdKode.dataset.label = 'Kode Tiket';
        tdKode.className = 'td-nama';
        tdKode.textContent = item.kode_tiket;
        const subTgl = document.createElement('div');
        subTgl.style.fontSize = '0.78rem';
        subTgl.style.color = 'var(--color-muted)';
        subTgl.textContent = formatTanggalWaktu(item.tanggal_ditemukan);
        tdKode.append(subTgl);

        const tdPelapor = document.createElement('td');
        tdPelapor.dataset.label = 'Pelapor';
        tdPelapor.textContent = item.nama_pelapor;
        const subProdi = document.createElement('div');
        subProdi.style.fontSize = '0.78rem';
        subProdi.style.color = 'var(--color-muted)';
        subProdi.textContent = `${item.identitas_nomor} • ${item.prodi}`;
        tdPelapor.append(subProdi);

        const tdKeluhan = document.createElement('td');
        tdKeluhan.dataset.label = 'Keluhan & Lokasi';
        const divKeluhan = document.createElement('div');
        divKeluhan.style.fontWeight = '600';
        divKeluhan.textContent = item.jenis_keluhan;
        const divLok = document.createElement('div');
        divLok.style.fontSize = '0.8rem';
        divLok.style.color = 'var(--color-muted)';
        divLok.textContent = `${labelKategori(item.kategori)} • ${item.lokasi}`;
        tdKeluhan.append(divKeluhan, divLok);

        const tdPrio = document.createElement('td');
        tdPrio.dataset.label = 'Prioritas';
        tdPrio.className = 'mobile-extra';
        const spanPrio = document.createElement('span');
        const nilaiPrio = item.prioritas || item.tingkat_urgensi;
        spanPrio.className = kelasBadgePrioritas(nilaiPrio);
        spanPrio.textContent = item.prioritas
            ? String(item.prioritas).toUpperCase()
            : `Usulan: ${String(item.tingkat_urgensi).toUpperCase()}`;
        tdPrio.append(spanPrio);

        const tdPetugas = document.createElement('td');
        tdPetugas.dataset.label = 'Petugas Sarpras';
        tdPetugas.className = 'mobile-extra';
        tdPetugas.textContent = item.nama_petugas || 'Belum ditugaskan';

        const tdStatus = document.createElement('td');
        tdStatus.dataset.label = 'Status';
        const spanStatus = document.createElement('span');
        spanStatus.className = kelasBadgeStatus(item.status);
        spanStatus.textContent = item.status;
        tdStatus.append(spanStatus);

        const tdAksi = document.createElement('td');
        tdAksi.className = 'td-aksi mobile-extra';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-primary btn-compact';
        btn.textContent = 'Kelola';
        btn.addEventListener('click', () => bukaDialogKelola(item.id));
        tdAksi.append(btn);

        tr.append(tdKode, tdPelapor, tdKeluhan, tdPrio, tdPetugas, tdStatus, tdAksi, buatSelToggleMobile(tr));
        admTabelLaporan.append(tr);
    });

    admPesanTabel.className = 'api-status is-success';
    admPesanTabel.textContent = `Menampilkan ${list.length} laporan kerusakan.`;
}

async function bukaDialogKelola(laporanId) {
    statusAksiAdmin.className = 'form-status';
    statusAksiAdmin.textContent = 'Memuat rincian laporan...';

    if (typeof dialogAdmin.showModal === 'function') {
        dialogAdmin.showModal();
    } else {
        dialogAdmin.setAttribute('open', '');
    }

    try {
        const res = await fetch(`api/laporan.php?id=${encodeURIComponent(laporanId)}`);
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(payload.error || 'Gagal memuat detail laporan.');
        }

        const item = payload.data;
        statusAksiAdmin.textContent = '';

        admDetailList.replaceChildren();
        const baris = [
            ['Kode Tiket', `${item.kode_tiket} (Status: ${item.status})`],
            ['Pelapor', `${item.nama_pelapor} (${item.identitas_nomor})`],
            ['Kontak Pelapor', `HP/WA: ${item.no_hp} • Email: ${item.email_pelapor}`],
            ['Fakultas / Prodi', `${item.fakultas} / ${item.prodi}`],
            ['Kategori & Keluhan', `${labelKategori(item.kategori)} — ${item.jenis_keluhan}`],
            ['Lokasi & Jumlah', `${item.lokasi} (${item.jumlah_unit} Unit)`],
            ['Urgensi Pelapor', String(item.tingkat_urgensi).toUpperCase()],
            ['Uraian Masalah', item.deskripsi]
        ];
        if (item.catatan_penanganan) {
            baris.push(['Catatan Petugas', item.catatan_penanganan]);
        }
        if (item.alasan_penolakan) {
            baris.push(['Alasan Penolakan', item.alasan_penolakan]);
        }

        baris.forEach(([label, nilai]) => {
            const dt = document.createElement('dt');
            dt.textContent = label;
            const dd = document.createElement('dd');
            dd.textContent = nilai;
            admDetailList.append(dt, dd);
        });

        admDetailFoto.replaceChildren();
        const fotos = [];
        if (item.foto_bukti_awal) fotos.push(['Foto Kerusakan Awal', item.foto_bukti_awal]);
        if (item.foto_bukti_selesai) fotos.push(['Foto Bukti Selesai', item.foto_bukti_selesai]);

        if (fotos.length > 0) {
            fotos.forEach(([judul, src]) => {
                const card = document.createElement('div');
                card.className = 'evidence-card';
                const h4 = document.createElement('h4');
                h4.textContent = judul;
                const img = document.createElement('img');
                img.src = src;
                img.alt = judul;
                card.append(h4, img);
                admDetailFoto.append(card);
            });
            admDetailFoto.hidden = false;
        } else {
            admDetailFoto.hidden = true;
        }

        admDetailTimeline.replaceChildren();
        (item.status_logs || []).forEach(log => {
            const li = document.createElement('li');
            li.className = 'timeline-item';

            const badge = document.createElement('span');
            badge.className = kelasBadgeStatus(log.status_baru);
            badge.textContent = log.status_lama ? `${log.status_lama} → ${log.status_baru}` : log.status_baru;

            const meta = document.createElement('p');
            meta.className = 'timeline-meta';
            meta.textContent = `${formatTanggalWaktu(log.created_at)} • ${log.diubah_oleh_nama}`;

            const note = document.createElement('p');
            note.className = 'timeline-note';
            note.textContent = log.catatan || '-';

            li.append(badge, meta, note);
            admDetailTimeline.append(li);
        });

        inputAssignId.value = String(item.id);
        selectAssignPrioritas.value = item.prioritas || item.tingkat_urgensi || 'sedang';
        selectAssignPetugas.value = item.petugas_id ? String(item.petugas_id) : '';
        inputAssignCatatan.value = '';
        inputRejectAlasan.value = item.alasan_penolakan || '';
    } catch (err) {
        statusAksiAdmin.className = 'form-status is-error';
        statusAksiAdmin.textContent = err.message || 'Gagal memuat detail.';
    }
}

if (formAssign) {
    formAssign.addEventListener('submit', async event => {
        event.preventDefault();
        const laporanId = Number(inputAssignId.value);
        const prioritas = selectAssignPrioritas.value;
        const petugasId = Number(selectAssignPetugas.value);
        const catatan = inputAssignCatatan.value.trim();

        if (!petugasId) {
            statusAksiAdmin.className = 'form-status is-error';
            statusAksiAdmin.textContent = 'Pilih Petugas Sarpras tujuan terlebih dahulu.';
            selectAssignPetugas.focus();
            return;
        }

        btnSubmitAssign.disabled = true;
        statusAksiAdmin.className = 'form-status';
        statusAksiAdmin.textContent = 'Menyimpan penugasan petugas...';

        try {
            const res = await fetch('api/laporan.php?action=assign', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    laporan_id: laporanId,
                    prioritas,
                    petugas_id: petugasId,
                    catatan
                })
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(payload.error || 'Gagal menugaskan laporan.');
            }

            statusAksiAdmin.className = 'form-status is-success';
            statusAksiAdmin.textContent = payload.message;
            await Promise.all([muatSemuaLaporan(), muatDaftarPetugas()]);
            setTimeout(() => dialogAdmin.close(), 900);
        } catch (err) {
            statusAksiAdmin.className = 'form-status is-error';
            statusAksiAdmin.textContent = err.message || 'Terjadi kesalahan.';
        } finally {
            btnSubmitAssign.disabled = false;
        }
    });
}

if (formReject) {
    formReject.addEventListener('submit', async event => {
        event.preventDefault();
        const laporanId = Number(inputAssignId.value);
        const alasan = inputRejectAlasan.value.trim();

        if (alasan.length < 5) {
            statusAksiAdmin.className = 'form-status is-error';
            statusAksiAdmin.textContent = 'Alasan penolakan wajib diisi minimal 5 karakter.';
            inputRejectAlasan.focus();
            return;
        }

        btnSubmitReject.disabled = true;
        statusAksiAdmin.className = 'form-status';
        statusAksiAdmin.textContent = 'Menyimpan penolakan laporan...';

        try {
            const res = await fetch('api/laporan.php?action=reject', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    laporan_id: laporanId,
                    alasan_penolakan: alasan
                })
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(payload.error || 'Gagal menolak laporan.');
            }

            statusAksiAdmin.className = 'form-status is-success';
            statusAksiAdmin.textContent = payload.message;
            await Promise.all([muatSemuaLaporan(), muatDaftarPetugas()]);
            setTimeout(() => dialogAdmin.close(), 900);
        } catch (err) {
            statusAksiAdmin.className = 'form-status is-error';
            statusAksiAdmin.textContent = err.message || 'Terjadi kesalahan.';
        } finally {
            btnSubmitReject.disabled = false;
        }
    });
}

// === REKAPITULASI LAPORAN (FR-06) ===
async function muatDataRekap() {
    rekapPesan.className = 'api-status';
    rekapPesan.textContent = 'Memuat data rekapitulasi laporan...';
    rekapTabelBody.replaceChildren();

    const params = new URLSearchParams();
    if (rekapTglMulai.value) params.set('tanggal_mulai', rekapTglMulai.value);
    if (rekapTglAkhir.value) params.set('tanggal_akhir', rekapTglAkhir.value);
    if (rekapKategori.value) params.set('kategori', rekapKategori.value);
    if (rekapStatus.value) params.set('status', rekapStatus.value);

    try {
        const url = params.toString() ? `api/laporan.php?${params.toString()}` : 'api/laporan.php';
        const res = await fetch(url);
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(payload.error || 'Gagal memuat rekap laporan.');
        }

        const data = Array.isArray(payload.data) ? payload.data : [];
        const sum = payload.summary || {};

        rekapStatTotal.textContent = String(sum.total ?? data.length);
        rekapStatSelesai.textContent = String(sum.selesai ?? 0);
        rekapStatProses.textContent = String((sum.ditugaskan ?? 0) + (sum.diproses ?? 0));
        rekapStatLain.textContent = String((sum.diajukan ?? 0) + (sum.ditolak ?? 0));

        if (data.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 8;
            td.className = 'td-empty';
            td.textContent = 'Tidak ada data laporan pada periode, kategori, dan status yang dipilih.';
            tr.append(td);
            rekapTabelBody.append(tr);

            rekapPesan.className = 'api-status';
            rekapPesan.textContent = 'Hasil rekapitulasi: 0 laporan.';
            return;
        }

        data.forEach((item, idx) => {
            const tr = document.createElement('tr');
            tr.dataset.status = item.status;

            const tdNo = document.createElement('td');
            tdNo.dataset.label = 'No';
            tdNo.className = 'mobile-extra';
            tdNo.textContent = String(idx + 1);

            const tdKode = document.createElement('td');
            tdKode.dataset.label = 'Kode Tiket';
            tdKode.className = 'td-nama';
            tdKode.textContent = item.kode_tiket;

            const tdTgl = document.createElement('td');
            tdTgl.dataset.label = 'Tanggal';
            tdTgl.className = 'mobile-extra';
            tdTgl.textContent = formatTanggalWaktu(item.tanggal_ditemukan);

            const tdKat = document.createElement('td');
            tdKat.dataset.label = 'Kategori';
            tdKat.className = 'mobile-extra';
            tdKat.textContent = labelKategori(item.kategori);

            const tdKeluhan = document.createElement('td');
            tdKeluhan.dataset.label = 'Keluhan & Lokasi';
            tdKeluhan.textContent = `${item.jenis_keluhan} — ${item.lokasi}`;

            const tdPrio = document.createElement('td');
            tdPrio.dataset.label = 'Prioritas';
            tdPrio.className = 'mobile-extra';
            tdPrio.textContent = String(item.prioritas || item.tingkat_urgensi || '-').toUpperCase();

            const tdPetugas = document.createElement('td');
            tdPetugas.dataset.label = 'Petugas';
            tdPetugas.className = 'mobile-extra';
            tdPetugas.textContent = item.nama_petugas || '-';

            const tdStatus = document.createElement('td');
            tdStatus.dataset.label = 'Status';
            const badge = document.createElement('span');
            badge.className = kelasBadgeStatus(item.status);
            badge.textContent = item.status;
            tdStatus.append(badge);

            tr.append(tdNo, tdKode, tdTgl, tdKat, tdKeluhan, tdPrio, tdPetugas, tdStatus, buatSelToggleMobile(tr));
            rekapTabelBody.append(tr);
        });

        rekapPesan.className = 'api-status is-success';
        rekapPesan.textContent = `Menampilkan ${data.length} laporan sesuai kriteria rekapitulasi.`;
    } catch (err) {
        rekapPesan.className = 'api-status is-error';
        rekapPesan.textContent = err.message || 'Gagal memuat rekap laporan.';
    }
}

if (formFilterRekap) {
    formFilterRekap.addEventListener('submit', event => {
        event.preventDefault();
        muatDataRekap();
    });
    formFilterRekap.addEventListener('reset', () => {
        setTimeout(muatDataRekap, 0);
    });
}

if (btnCetakRekap) {
    btnCetakRekap.addEventListener('click', () => window.print());
}

// === TAMBAH ALAT INVENTARIS ===
if (formTambahAlat) {
    formTambahAlat.addEventListener('submit', async event => {
        event.preventDefault();
        statusTambahAlat.className = 'form-status';
        statusTambahAlat.textContent = 'Menyimpan fasilitas ke database...';

        const fd = new FormData(formTambahAlat);
        const body = {
            nama: String(fd.get('nama') || '').trim(),
            kategori: String(fd.get('kategori') || '').trim(),
            jumlah: Number(fd.get('jumlah') || 0),
            kondisi: String(fd.get('kondisi') || 'Baik').trim(),
            lokasi: String(fd.get('lokasi') || '').trim()
        };

        try {
            const res = await fetch('api/alats.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(payload.error || 'Gagal menambahkan fasilitas.');
            }

            statusTambahAlat.className = 'form-status is-success';
            statusTambahAlat.textContent = payload.message || 'Fasilitas berhasil ditambahkan.';
            formTambahAlat.reset();
        } catch (err) {
            statusTambahAlat.className = 'form-status is-error';
            statusTambahAlat.textContent = err.message || 'Gagal menyimpan data fasilitas.';
        }
    });
}

admFilterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        statusFilterCepat = btn.dataset.admStatus || '';
        admFilterButtons.forEach(b => b.classList.toggle('is-active', b === btn));
        renderTabelKelola();
    });
});

if (admCari) {
    admCari.addEventListener('input', renderTabelKelola);
}

const segarkanSemuaAdmin = () => {
    muatSemuaLaporan();
    muatDaftarPetugas();
    const panelRekap = document.querySelector('#panel-rekap');
    if (panelRekap && !panelRekap.hidden) {
        muatDataRekap();
    }
};

if (btnSegarkan) {
    btnSegarkan.addEventListener('click', segarkanSemuaAdmin);
}

if (btnSegarkanPill) {
    btnSegarkanPill.addEventListener('click', segarkanSemuaAdmin);
}

if (tutupDialogAdmin && dialogAdmin) {
    tutupDialogAdmin.addEventListener('click', () => dialogAdmin.close());
    dialogAdmin.addEventListener('click', event => {
        if (event.target === dialogAdmin) dialogAdmin.close();
    });
}

(async () => {
    const ok = await pastikanRoleAdmin();
    if (ok) {
        await Promise.all([muatDaftarPetugas(), muatSemuaLaporan()]);
    }
})();
