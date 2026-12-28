# Berkas Skripsi JTIK

Formulir untuk mengisi lembar konsultasi, pengesahan, rekap saran, dan validasi skripsi JTIK UNM. Hasilnya PDF A4 siap cetak; lembar validasi bisa juga disimpan sebagai Word.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3107. Untuk pemakaian sehari-hari, jalankan `npm run build` sekali lalu `npm start`.

## Hosting

Proyek ini berjalan di hosting yang mendukung Next.js, misalnya Vercel, tanpa database dan tanpa variabel lingkungan. Perintah build `npm run build`, Node.js minimal 20.9. Pakai alamat HTTPS supaya PDF bisa langsung dilampirkan ke WhatsApp dari HP.

## Halaman

- `/` halaman selamat datang.
- `/isi/<lembar>` formulir. Tiap lembar punya alamat sendiri, misalnya `/isi/pengesahan-skripsi`, sehingga tautannya bisa langsung dibagikan.

## Mengisi dosen

Tiap dosen bisa diisi dengan dua cara:

- **Cari di daftar**: gulir atau ketik sebagian nama, lalu pilih. NIP terisi otomatis.
- **Tulis manual**: untuk dosen yang belum ada di daftar. Tautan ke halaman dosen Fakultas Teknik UNM tersedia di bawah isian.

Setelah dosen dipilih, namanya bisa diperbaiki lewat **Ubah nama**, misalnya bila gelarnya bertambah. NIP tidak berubah.

Satu dosen hanya bisa memegang satu peran di antara pembimbing dan penguji. Dosen yang sudah menjadi Pembimbing I, misalnya, tidak bisa dipilih lagi sebagai Pembimbing II atau penguji. Dua validator di satu lembar validasi juga harus berbeda, tetapi validator sistem boleh sama dengan validator media atau angket. Aturannya ada di `src/lib/periksa.ts`.

Daftarnya ada di `src/lib/dosen.ts`, satu baris per dosen. Nama tercetak persis seperti tertulis di sana.

NIP wajib diisi untuk semua dosen, termasuk di rekap saran yang tidak mencetaknya.

## Menyimpan dan mengirim PDF

- **Simpan PDF** mengunduh berkas ke HP atau laptop.
- **Kirim ke WA** di HP membuka menu berbagi dengan PDF sudah terlampir. Di laptop, WhatsApp Web tidak menerima lampiran dari situs lain, jadi PDF disimpan dulu lalu muncul panduan melampirkannya.
- **Cetak** membuka PDF di tab baru.
- **Simpan Word** hanya ada di lembar validasi, supaya isi lembarnya bisa disesuaikan.

Menu berbagi di HP hanya tersedia bila situs dibuka lewat HTTPS. Lewat alamat `http://` biasa, HP memakai cara yang sama dengan laptop.

## Lembar yang tersedia

| Tahap | Konsultasi | Pengesahan | Rekap saran | Pengesahan revisi |
| --- | --- | --- | --- | --- |
| Proposal penelitian | 2 halaman | 1 halaman | 2 halaman (Seminar Proposal) | 1 halaman |
| Hasil penelitian | 2 halaman | 1 halaman | 2 halaman (Seminar Hasil) | 1 halaman |
| Skripsi | 2 halaman | 1 halaman | 2 halaman (Seminar Tutup) | – |

Lembar konsultasi berisi satu halaman untuk tiap pembimbing, rekap saran satu halaman untuk tiap penguji. Susunan bab di rekap saran diatur lewat `bagian` di `src/lib/lembar.ts`.

### Lembar validasi

Ada di tahap **Validasi**, terpisah dari lembar lain. Ada dua lembar, masing-masing untuk **sistem**, **media**, dan **angket**. Tiap validasi butuh 2 dosen validator, dan tiap validator mendapat satu rangkap berisi 2 halaman (bisa 3 bila judulnya sangat panjang).

| Lembar | Alamat | Templat Word |
| --- | --- | --- |
| Lembar validasi | `/isi/validasi-sistem`, `-media`, `-angket` | `public/templat/lembar-validasi.docx` |
| Penilaian lembar validasi | `/isi/penilaian-sistem`, `-media`, `-angket` | `public/templat/penilaian-validasi.docx` |

Yang diisi otomatis hanya nama, NIM, judul, nama dan NIP validator, tanggal, nama instrumen di judul, dan program studi (lembar validasi). Bagian Tujuan dan Penilaian di lembar validasi sengaja dikosongkan supaya diisi mahasiswa lewat berkas Word. Isi penilaian lembar validasi sama dengan format aslinya. Kedua lembar memakai validator yang sama untuk instrumen yang sama. Sebutan instrumennya ada di `INSTRUMEN` di `src/lib/lembar.ts`.

Bila isi penilaiannya berubah, ubah di dua tempat: `src/lib/validasi.ts` untuk PDF dan pratinjau, serta templat Word-nya. Tulisan `{{JUDUL}}`, `{{NAMA}}`, dan sejenisnya di templat jangan dihapus karena di situlah isian dimasukkan (`src/lib/word.ts`).

## Yang mungkin perlu diubah

| Kebutuhan | Berkas |
| --- | --- |
| Ganti ketua jurusan atau koordinator prodi | `src/lib/pejabat.ts` |
| Tambah atau perbaiki dosen di daftar, ganti tautan data dosen | `src/lib/dosen.ts` |
| Ubah teks halaman selamat datang | `src/app/page.tsx` |
| Ubah contoh data dan urutan animasi pengisian | `src/lib/contoh.ts` |
| Ubah tulisan hak cipta (tahunnya mengikuti jam perangkat) | `src/components/hak-cipta.tsx` |
| Ubah tombol simpan, WA, dan cetak | `src/components/aksi-berkas.tsx` |
| Ubah judul lembar, kalimat pernyataan, atau penjelasan tiap lembar | `src/lib/lembar.ts` |
| Ubah posisi teks, kop, atau tabel | `src/lib/tata-letak.ts` |
| Ubah isi lembar validasi | `src/lib/validasi.ts` dan `public/templat` |
| Ubah gambar tanda tangan dan paraf contoh di beranda dan tombol "?" | `src/lib/tinta.ts` |
| Ubah gambar stempel contoh | `src/components/stempel.tsx` |
| Ubah warna tema terang dan gelap | `src/app/globals.css` dan `src/lib/tema.ts` |
| Ubah lama tampil versi Bersih, Sedang diisi, dan Telah diisi di beranda | `src/components/kipas-berkas.tsx` |
| Ubah warna dan animasi halaman | `src/app/globals.css` |
| Ganti logo halaman (bukan logo di lembar cetak) | `src/gambar`, dipakai di `src/components/logo.tsx` |

## Catatan teknis

- PDF dibuat di browser. Data mahasiswa tidak dikirim ke server; isian disimpan di `localStorage`.
- Pratinjau dan PDF memakai susunan yang sama dari `src/lib/tata-letak.ts` dan `src/lib/validasi.ts`.
- Logo di lembar cetak adalah `public/logo-unm.jpg` dari template Word, terpisah dari logo halaman.
- Animasi otomatis dimatikan bagi pengguna yang memilih "kurangi gerakan" di perangkatnya.
- Font lembar adalah Tinos (lisensi OFL), yang lebar hurufnya sama dengan Times New Roman. Berkas di `public/fonts` sudah diperkecil ke huruf Latin. Jangan aktifkan `subset` di `src/lib/pdf.ts` karena sebagian huruf akan hilang dari PDF.
