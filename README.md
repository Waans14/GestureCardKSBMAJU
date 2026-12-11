# KSB Maju — Gesture Card Experience

Game edukasi React + TypeScript dengan tujuh kartu Three.js, gesture MediaPipe, narasi Bahasa Indonesia, tantangan, penghargaan, leaderboard lokal, dan mode kiosk.

## Menjalankan

```sh
npm install
npm run dev
```

Buka http://localhost:5173. Untuk produksi: `npm run build`, lalu sajikan folder `dist` melalui HTTPS. Kamera membutuhkan HTTPS atau localhost; alamat IP HTTP biasa tidak mendukung akses kamera.

## Kontrol

- Klik/sentuh kartu aktif untuk membukanya, atau kartu di samping untuk memilihnya.
- Tombol panah kiri/kanan atau tombol layar untuk menggeser carousel.
- Kamera opsional: aktifkan melalui tombol, lalu izinkan akses kamera.
- Telapak terbuka digeser kiri/kanan: berpindah kartu (telapak diam tidak memilih). Telunjuk: kursor. Cubit di atas tombol: klik; cubit di area kartu: buka kartu aktif.
- Dua jari berbentuk V ditahan 1,2 detik: tutup informasi kartu. Gesture tutup tidak aktif selama kuis; kepalan selalu netral. Jempol ditahan 0,7 detik: buka kartu, lanjutkan tantangan, konfirmasi pilihan jawaban, atau lanjutkan dari penghargaan. Turunkan jempol sebelum mengulang.
- Pilih jawaban kuis dengan menunjuk selama 0,65 detik (indikator progres di opsi), mencubit, atau klik/sentuh. Cubitan selama kuis hanya memilih opsi; tidak menekan tombol tutup. Konfirmasi tetap dengan jempol atau tombol.
- Panel kamera bisa dipindahkan dengan menyeret judul, diperbesar/diperkecil lewat +/− atau sudut kanan bawah, dilipat, dan direset. Tombol panah saat pegangan berfokus juga tersedia. Ukuran dan posisi dibatasi agar panel tetap di layar.
- Tahan gesture sejenak; kembali ke posisi netral sebelum mengulang gesture yang sama.
- Narasi dapat dimatikan melalui ikon suara; ketersediaan suara Bahasa Indonesia mengikuti browser/OS.
- Mode kiosk berada di Panduan; kembali ke awal 25 detik setelah penghargaan akhir.

## Konten dan aset

Materi tujuh layanan di `src/data.ts` mengikuti materi pengguna: Pendidikan, Kesehatan, Perumahan, Tani Ternak, Perikanan, UMKM, dan Sosial. Setiap kartu memiliki ikon, warna, tagline, tujuan, dan pertanyaan pemahaman. Ketentuan program tidak ditambahkan di luar materi yang diberikan.

Dua SVG pemberian pengguna disimpan di `public/assets`. Gambar PNG yang tertanam pada SVG diekstrak tanpa perubahan untuk tekstur kartu 3D. SVG asli tetap disimpan; tampilan kartu layanan memakai ikon dan warna masing-masing dengan gambar kartu asli. Latar `public/assets/background-ksb.png` adalah gambar BALE yang diberikan pengguna, ditemukan sebagai `back2.png` di proyek BALE lokal. Suara pendek dibuat secara sintetis.

Model Hand Landmarker dan runtime WASM tersedia lokal di `public/models` dan `public/wasm`. Font disajikan lokal. Pemrosesan video berlangsung di browser; aplikasi tidak menyimpan atau mengirim frame kamera. Leaderboard anonim disimpan di localStorage browser ini saja.

MediaPipe: https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/web_js

## Pemeriksaan

```sh
npm run build
npx playwright test
```

Konfigurasi pengujian memakai Google Chrome terpasang. Pengujian mencakup tujuh tantangan, percobaan jawaban salah, penghargaan, penyimpanan leaderboard, layout mobile, dan fallback kamera. Pengujian gesture sintetis memeriksa arah geser telapak, jeda konfirmasi, pencegahan pengulangan, serta pemisahan kepalan dan cubitan. Akurasi gesture fisik perlu diuji langsung dengan kamera, pencahayaan, dan jarak pemain di lokasi acara.

Fitur Air Drawing kartu spesial belum disertakan. Partikel dekoratif tersedia di ruang 3D dan kursor bercahaya mengikuti telunjuk.
