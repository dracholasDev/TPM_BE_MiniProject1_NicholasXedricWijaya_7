# Tanamanku - Pencatat Jadwal Siram Tanaman

Mini Project 1 Back End (Frontend prototype). Dibuat dengan HTML, CSS, dan Vanilla JavaScript (ES Modules).

## Tema
Banyak orang punya tanaman tapi lupa kapan terakhir menyiramnya. **Tanamanku** membantu mencatat tanaman,
jadwal siramnya, dan menunjukkan tanaman mana yang sudah waktunya disiram. Tiap kartu punya meter air
yang makin kosong saat jadwal siram mendekat.

## Fitur
- Tambah, edit, dan hapus tanaman (data disimpan sementara di array, hilang saat halaman di-refresh).
- Tombol **Siram sekarang** untuk mengatur ulang jadwal.
- Pencarian nama dan filter status (Semua, Perlu disiram, Aman).
- Statistik ringkas (total, perlu disiram, aman).
- Validasi form dengan pesan error per kolom.
- Simulasi server (loading, delay simpan, nama kembar ditolak, gangguan jaringan).

## Cara menjalankan
Aplikasi memakai ES Modules, jadi **tidak bisa dibuka dengan klik dua kali** `index.html`. Gunakan local static server:

1. **VS Code Live Server**: klik kanan `index.html`, pilih *Open with Live Server*.
2. Atau lewat terminal (butuh Node.js): `npm start`, lalu buka alamat yang muncul.

## Struktur proyek
```
├── index.html            Kerangka halaman (form, daftar, filter)
├── css/style.css         Tampilan
└── src/
    ├── app.js            Penghubung: event user -> state -> tampilan
    ├── data/state.js     Data manager: array tanaman + fungsi tambah/ubah/hapus
    ├── ui/render.js      Tampilan: semua manipulasi DOM
    └── utils/
        ├── helpers.js    Fungsi murni: tanggal, validasi, filter, statistik
        └── asyncSim.js   Simulasi async/await dengan Promise dan setTimeout
```

## Pemenuhan syarat
| Syarat | Di mana |
|---|---|
| Form dengan berbagai input, label, validasi | `index.html`, `validatePlantForm` di `helpers.js`, `showFormErrors` di `render.js` |
| Daftar dinamis tanpa innerHTML | `createPlantCard` dan `renderPlantList` di `render.js` (createElement, textContent) |
| Tambah, edit, hapus (in-memory) | `addPlant`, `updatePlant`, `deletePlant` di `state.js` |
| Arrow function, template literal, destructuring, spread | Dipakai di seluruh file |
| push, map, filter, find, findIndex, forEach | `state.js`, `helpers.js`, `render.js` |
| ES Modules dan pemisahan peran | `import` / `export`; data di `state.js`, tampilan di `render.js` |
| async/await, Promise, timer, try...catch | `asyncSim.js` dan `runTask` / `handleSubmit` di `app.js` |

## Identitas
- Nama: NAMA
- Kelas: KELAS
