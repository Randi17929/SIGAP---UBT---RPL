import {
    initThemeToggle,
    buatSelToggleMobile,
    kelasBadgeStatus,
    kelasBadgePrioritas,
    labelKategori,
    formatTanggalWaktu
} from './utils.js';

initThemeToggle();

const formLacak = document.querySelector('#form-lacak');
const selectJenis = document.querySelector('#jenis-pencarian');
const labelKunci = document.querySelector('#label-kunci-lacak');
const inputKunci = document.querySelector('#kata-kunci-lacak');
const statusLacak = document.querySelector('#status-lacak');

const wadahDaftar = document.querySelector('#wadah-daftar-tiket');
const tabelDaftar = document.querySelector('#tabel-daftar-tiket');

const wadahDetail = document.querySelector('#wadah-detail-tiket');
const detailJudulTiket = document.querySelector('#detail-judul-tiket');
const detailBadgeStatus = document.querySelector('#detail-badge-status');
const detailGridInfo = document.querySelector('#detail-grid-info');
const wadahFotoBukti = document.querySelector('#wadah-foto-bukti');
const detailTimeline = document.querySelector('#detail-timeline');

if (selectJenis && labelKunci && inputKunci) {
    selectJenis.addEventListener('change', () => {
        if (selectJenis.value === 'identitas_nomor') {
            labelKunci.textContent = 'NPM / NIP Pelapor';
            inputKunci.placeholder = 'Contoh: 2440304003';
        } else {
            labelKunci.textContent = 'Kode Tiket Laporan';
            inputKunci.placeholder = 'Contoh: SGP-20261210-001';
        }
    });
}

function tampilkanDetailLaporan(laporan) {
    if (!wadahDetail) return;

    detailJudulTiket.textContent = `${laporan.kode_tiket} — ${laporan.jenis_keluhan}`;
    detailBadgeStatus.className = kelasBadgeStatus(laporan.status);
    detailBadgeStatus.textContent = laporan.status;

    detailGridInfo.replaceChildren();
    const infoBaris = [
        ['Pelapor', `${laporan.nama_pelapor} (${laporan.identitas_nomor})`],
        ['Fakultas / Prodi', `${laporan.fakultas} / ${laporan.prodi}`],
        ['Kategori', labelKategori(laporan.kategori)],
        ['Lokasi Fasilitas', `${laporan.lokasi} (${laporan.jumlah_unit} Unit)`],
        ['Tanggal Ditemukan', formatTanggalWaktu(laporan.tanggal_ditemukan)],
        ['Urgensi Pelapor', String(laporan.tingkat_urgensi || '-').toUpperCase()],
        ['Prioritas Admin', laporan.prioritas ? String(laporan.prioritas).toUpperCase() : 'Belum ditetapkan'],
        ['Petugas Sarpras', laporan.nama_petugas ? `${laporan.nama_petugas} (${laporan.bidang_petugas || 'Sarpras'})` : 'Belum ditugaskan'],
        ['Uraian Masalah', laporan.deskripsi || '-']
    ];

    if (laporan.catatan_penanganan) {
        infoBaris.push(['Catatan Petugas', laporan.catatan_penanganan]);
    }
    if (laporan.status === 'Ditolak' && laporan.alasan_penolakan) {
        infoBaris.push(['Alasan Penolakan', laporan.alasan_penolakan]);
    }

    infoBaris.forEach(([label, nilai]) => {
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        if (label === 'Prioritas Admin' && laporan.prioritas) {
            const span = document.createElement('span');
            span.className = kelasBadgePrioritas(laporan.prioritas);
            span.textContent = nilai;
            dd.append(span);
        } else {
            dd.textContent = nilai;
        }
        detailGridInfo.append(dt, dd);
    });

    wadahFotoBukti.replaceChildren();
    const daftarFoto = [];
    if (laporan.foto_bukti_awal) {
        daftarFoto.push(['Bukti Foto Awal (Pelapor)', laporan.foto_bukti_awal]);
    }
    if (laporan.foto_bukti_selesai) {
        daftarFoto.push(['Bukti Foto Selesai (Petugas Sarpras)', laporan.foto_bukti_selesai]);
    }

    if (daftarFoto.length > 0) {
        daftarFoto.forEach(([judulFoto, pathFoto]) => {
            const card = document.createElement('div');
            card.className = 'evidence-card';

            const h4 = document.createElement('h4');
            h4.textContent = judulFoto;

            const img = document.createElement('img');
            img.src = pathFoto;
            img.alt = judulFoto;
            img.loading = 'lazy';

            card.append(h4, img);
            wadahFotoBukti.append(card);
        });
        wadahFotoBukti.hidden = false;
    } else {
        wadahFotoBukti.hidden = true;
    }

    detailTimeline.replaceChildren();
    const logs = Array.isArray(laporan.status_logs) ? laporan.status_logs : [];
    if (logs.length === 0) {
        const li = document.createElement('li');
        li.className = 'timeline-item';
        li.textContent = `Status saat ini: ${laporan.status}`;
        detailTimeline.append(li);
    } else {
        logs.forEach(log => {
            const li = document.createElement('li');
            li.className = 'timeline-item';

            const badge = document.createElement('span');
            badge.className = kelasBadgeStatus(log.status_baru);
            badge.textContent = log.status_lama
                ? `${log.status_lama} → ${log.status_baru}`
                : log.status_baru;

            const meta = document.createElement('p');
            meta.className = 'timeline-meta';
            meta.textContent = `${formatTanggalWaktu(log.created_at)} • Oleh: ${log.diubah_oleh_nama}`;

            const note = document.createElement('p');
            note.className = 'timeline-note';
            note.textContent = log.catatan || '-';

            li.append(badge, meta, note);
            detailTimeline.append(li);
        });
    }

    wadahDetail.hidden = false;
}

async function muatDetailTiket(kodeTiket) {
    statusLacak.className = 'form-status';
    statusLacak.textContent = `Memuat rincian tiket ${kodeTiket}...`;

    try {
        const res = await fetch(`api/laporan.php?kode_tiket=${encodeURIComponent(kodeTiket)}`);
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(payload.error || 'Tiket tidak ditemukan.');
        }

        statusLacak.className = 'form-status is-success';
        statusLacak.textContent = `Menampilkan status terkini untuk tiket ${payload.data.kode_tiket}.`;
        tampilkanDetailLaporan(payload.data);
    } catch (err) {
        wadahDetail.hidden = true;
        statusLacak.className = 'form-status is-error';
        statusLacak.textContent = err.message || 'Gagal memuat data tiket.';
    }
}

async function cariBerdasarkanIdentitas(identitas) {
    statusLacak.className = 'form-status';
    statusLacak.textContent = `Mencari laporan dengan NPM/NIP ${identitas}...`;
    wadahDetail.hidden = true;
    wadahDaftar.hidden = true;
    tabelDaftar.replaceChildren();

    try {
        const res = await fetch(`api/laporan.php?identitas_nomor=${encodeURIComponent(identitas)}`);
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(payload.error || 'Gagal mencari laporan.');
        }

        const list = Array.isArray(payload.data) ? payload.data : [];
        if (list.length === 0) {
            statusLacak.className = 'form-status is-error';
            statusLacak.textContent = `Tidak ditemukan laporan dengan NPM/NIP "${identitas}".`;
            return;
        }

        statusLacak.className = 'form-status is-success';
        statusLacak.textContent = `Ditemukan ${list.length} laporan untuk NPM/NIP ${identitas}. Pilih salah satu untuk melihat riwayat detail.`;

        list.forEach(item => {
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
            tdKeluhan.textContent = `${item.jenis_keluhan} (${item.lokasi})`;

            const tdStatus = document.createElement('td');
            tdStatus.dataset.label = 'Status';
            const badge = document.createElement('span');
            badge.className = kelasBadgeStatus(item.status);
            badge.textContent = item.status;
            tdStatus.append(badge);

            const tdAksi = document.createElement('td');
            tdAksi.className = 'td-aksi mobile-extra';
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-primary btn-compact';
            btn.textContent = 'Rincian';
            btn.addEventListener('click', () => muatDetailTiket(item.kode_tiket));
            tdAksi.append(btn);

            tr.append(tdKode, tdTgl, tdKeluhan, tdStatus, tdAksi, buatSelToggleMobile(tr));
            tabelDaftar.append(tr);
        });

        wadahDaftar.hidden = false;
    } catch (err) {
        statusLacak.className = 'form-status is-error';
        statusLacak.textContent = err.message || 'Gagal mencari laporan.';
    }
}

if (formLacak) {
    formLacak.addEventListener('submit', event => {
        event.preventDefault();
        const nilai = String(inputKunci?.value || '').trim();
        if (!nilai) {
            statusLacak.className = 'form-status is-error';
            statusLacak.textContent = 'Masukkan Kode Tiket atau NPM / NIP terlebih dahulu.';
            inputKunci?.focus();
            return;
        }

        if (selectJenis?.value === 'identitas_nomor') {
            cariBerdasarkanIdentitas(nilai);
        } else {
            wadahDaftar.hidden = true;
            muatDetailTiket(nilai);
        }
    });
}

const params = new URLSearchParams(window.location.search);
const tiketAwal = params.get('tiket');
if (tiketAwal && inputKunci && selectJenis) {
    selectJenis.value = 'kode_tiket';
    inputKunci.value = tiketAwal;
    muatDetailTiket(tiketAwal);
}
