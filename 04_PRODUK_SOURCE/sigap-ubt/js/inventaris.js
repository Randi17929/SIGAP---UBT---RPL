import {
    initThemeToggle,
    buatSelToggleMobile,
    ringkasInventaris,
    cariAlatById,
    formatRingkasanAlat,
    labelKategori
} from './utils.js';

initThemeToggle();

let inventaris = [];

const daftarAlatContainer = document.querySelector('#daftar-alat');
const tombolFilter = document.querySelectorAll('[data-filter]');
const inputCari = document.querySelector('#input-cari');
const selectLimit = document.querySelector('#pilih-limit');
const katalogStatus = document.querySelector('#katalog-status');
const btnMuatUlang = document.querySelector('#btn-muat-ulang-alat');

const statJenis = document.querySelector('#stat-jenis');
const statTotal = document.querySelector('#stat-total');
const statCek = document.querySelector('#stat-cek');

const dialogDetail = document.querySelector('#dialog-detail');
const isiDialogDetail = document.querySelector('#isi-dialog-detail');
const ringkasanDialogDetail = document.querySelector('#ringkasan-dialog-detail');
const tombolTutupDialog = document.querySelector('#tutup-dialog');

let kondisiTerpilih = 'Semua';

function kelasBadgeKondisi(kondisi) {
    if (kondisi === 'Baik') return 'badge badge-baik';
    if (kondisi === 'Rusak') return 'badge badge-rusak';
    return 'badge badge-cek';
}

function renderRingkasan() {
    const ringkasan = ringkasInventaris(inventaris);
    if (statJenis) statJenis.textContent = `${ringkasan.jenisAlat} Jenis`;
    if (statTotal) statTotal.textContent = `${ringkasan.totalUnit} Unit`;
    if (statCek) statCek.textContent = `${ringkasan.perluCek} Jenis`;
}

function renderItems(items, totalTersaring) {
    daftarAlatContainer.replaceChildren();

    if (items.length === 0) {
        const trKosong = document.createElement('tr');
        const tdKosong = document.createElement('td');
        tdKosong.colSpan = 7;
        tdKosong.className = 'td-empty';
        tdKosong.textContent = 'Tidak ada fasilitas atau alat yang cocok dengan kriteria pencarian.';
        trKosong.append(tdKosong);
        daftarAlatContainer.append(trKosong);

        if (katalogStatus) {
            katalogStatus.className = 'api-status';
            katalogStatus.textContent = 'Menampilkan 0 hasil pencarian.';
        }
        return;
    }

    items.forEach((item, index) => {
        const tr = document.createElement('tr');

        const tdNo = document.createElement('td');
        tdNo.dataset.label = 'No';
        tdNo.className = 'mobile-extra';
        tdNo.textContent = String(index + 1);

        const tdNama = document.createElement('td');
        tdNama.dataset.label = 'Nama Fasilitas';
        tdNama.className = 'td-nama';
        tdNama.textContent = item.nama;

        const tdKategori = document.createElement('td');
        tdKategori.dataset.label = 'Kategori';
        tdKategori.className = 'mobile-extra';
        tdKategori.textContent = labelKategori(item.kategori);

        const tdLokasi = document.createElement('td');
        tdLokasi.dataset.label = 'Lokasi';
        tdLokasi.textContent = item.lokasi;

        const tdKondisi = document.createElement('td');
        tdKondisi.dataset.label = 'Kondisi';
        const spanBadge = document.createElement('span');
        spanBadge.className = kelasBadgeKondisi(item.kondisi);
        spanBadge.textContent = item.kondisi;
        tdKondisi.append(spanBadge);

        const tdJumlah = document.createElement('td');
        tdJumlah.dataset.label = 'Jumlah';
        tdJumlah.className = 'mobile-extra';
        tdJumlah.textContent = `${item.jumlah} Unit`;

        const tdAksi = document.createElement('td');
        tdAksi.className = 'td-aksi mobile-extra';
        const btnDetail = document.createElement('button');
        btnDetail.type = 'button';
        btnDetail.className = 'btn btn-primary btn-compact';
        btnDetail.dataset.action = 'detail';
        btnDetail.dataset.id = String(item.id);
        btnDetail.textContent = 'Detail';
        tdAksi.append(btnDetail);

        tr.append(tdNo, tdNama, tdKategori, tdLokasi, tdKondisi, tdJumlah, tdAksi, buatSelToggleMobile(tr));
        daftarAlatContainer.append(tr);
    });

    if (katalogStatus) {
        katalogStatus.className = 'api-status is-success';
        katalogStatus.textContent = `Menampilkan ${items.length} dari ${totalTersaring} data fasilitas.`;
    }
}

function perbaruiTampilan() {
    const keyword = inputCari.value.toLowerCase().trim();
    const limit = Number(selectLimit.value);

    let hasil = inventaris;

    if (kondisiTerpilih !== 'Semua') {
        hasil = hasil.filter(item => item.kondisi === kondisiTerpilih);
    }

    if (keyword !== '') {
        hasil = hasil.filter(item =>
            String(item.nama).toLowerCase().includes(keyword) ||
            String(item.lokasi).toLowerCase().includes(keyword) ||
            String(item.kategori).toLowerCase().includes(keyword) ||
            labelKategori(item.kategori).toLowerCase().includes(keyword)
        );
    }

    renderItems(hasil.slice(0, limit), hasil.length);
}

function bukaDialogDetail(dataAlat) {
    if (!dialogDetail || !isiDialogDetail) return;

    isiDialogDetail.replaceChildren();
    const barisData = [
        ['ID Inventaris', `#INV-${String(dataAlat.id).padStart(3, '0')}`],
        ['Nama Alat', dataAlat.nama],
        ['Kategori', labelKategori(dataAlat.kategori)],
        ['Lokasi', dataAlat.lokasi],
        ['Kondisi', dataAlat.kondisi],
        ['Jumlah Unit', `${dataAlat.jumlah} Unit`]
    ];

    barisData.forEach(([label, nilai]) => {
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = nilai;
        isiDialogDetail.append(dt, dd);
    });

    if (ringkasanDialogDetail) {
        ringkasanDialogDetail.textContent = formatRingkasanAlat(dataAlat);
    }

    if (typeof dialogDetail.showModal === 'function') {
        dialogDetail.showModal();
    } else {
        dialogDetail.setAttribute('open', '');
    }
}

async function muatInventarisDariApi() {
    if (btnMuatUlang) btnMuatUlang.hidden = true;
    if (katalogStatus) {
        katalogStatus.className = 'api-status';
        katalogStatus.textContent = 'Memuat data fasilitas dari database...';
    }
    daftarAlatContainer.replaceChildren();

    try {
        const response = await fetch('api/alats.php');
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.error || `HTTP ${response.status}`);
        }

        inventaris = Array.isArray(payload.data) ? payload.data : [];
        renderRingkasan();
        perbaruiTampilan();
    } catch (error) {
        if (katalogStatus) {
            katalogStatus.className = 'api-status is-error';
            katalogStatus.textContent = error.message || 'Gagal memuat katalog fasilitas dari server.';
        }
        if (btnMuatUlang) btnMuatUlang.hidden = false;
    }
}

tombolFilter.forEach(button => {
    button.addEventListener('click', () => {
        kondisiTerpilih = button.dataset.filter;
        tombolFilter.forEach(btn => {
            const aktif = btn === button;
            btn.classList.toggle('is-active', aktif);
            btn.setAttribute('aria-pressed', String(aktif));
        });
        perbaruiTampilan();
    });
});

inputCari.addEventListener('input', perbaruiTampilan);

if (btnMuatUlang) {
    btnMuatUlang.addEventListener('click', muatInventarisDariApi);
}

daftarAlatContainer.addEventListener('click', event => {
    const tombol = event.target.closest('button[data-action="detail"]');
    if (!tombol) return;

    const idAlat = Number(tombol.dataset.id);
    const dataAlat = cariAlatById(inventaris, idAlat);

    if (dataAlat) {
        bukaDialogDetail(dataAlat);
    }
});

if (tombolTutupDialog && dialogDetail) {
    tombolTutupDialog.addEventListener('click', () => {
        dialogDetail.close();
    });

    dialogDetail.addEventListener('click', event => {
        if (event.target === dialogDetail) {
            dialogDetail.close();
        }
    });
}

const savedLimit = localStorage.getItem('sigap_item_limit') ?? '10';
selectLimit.value = ['5', '10', '20'].includes(savedLimit) ? savedLimit : '10';

selectLimit.addEventListener('change', event => {
    const limitBaru = event.target.value;
    localStorage.setItem('sigap_item_limit', limitBaru);
    perbaruiTampilan();
});

muatInventarisDariApi();
