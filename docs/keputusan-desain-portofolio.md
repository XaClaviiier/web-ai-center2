# Keputusan desain portofolio

Panduan untuk menambah atau mengubah kartu di **Inference and Solutions → Jelajahi Portofolio Kami** dan halaman demo yang ditautkannya. Gunakan panduan ini untuk keputusan lintas-demo; lihat [desain situs](design.md) untuk rincian visual tiap demo dan [persyaratan](requirement.md) §4.3 untuk batas klaim serta data tiap riset.

## Penempatan dan hierarki

- Letakkan kartu di `#portofolio` pada `/layanan/inference-solutions`, bukan di Testimoni atau Beranda. Gunakan `PortfolioCard` dan `LoopCarousel`. Satu kartu menjadi satu tautan ke demo; pertahankan bidang, judul, deskripsi singkat, badge status, dan CTA. CTA adalah **Coba Demo** untuk demo interaktif dan **Lihat Demo** untuk demo statis (video atau visualisasi); tetapkan lewat field `cta` pada entri.
- Gunakan sampul konseptual bergaya situs dengan rasio 960 × 600; beri label **Ilustrasi konseptual** bila gambar bukan artefak nyata. Jangan gunakan tampilan yang menyiratkan data atau hasil penelitian asli.
- Di halaman demo, beri pengantar singkat dan label status sebelum interaksi. Bila simulasi perlu penjelasan batas, tampilkan disclaimer sebelum kontrol pertama. Letakkan konteks tambahan, hasil terverifikasi, batasan, dan sumber setelah pengalaman utama jika pengunjung tidak membutuhkannya untuk memulai.
- Deskripsi kartu menyebut apa yang akan dilihat atau dicoba. Hero menjelaskan pengalaman di halaman; tempatkan batas simulasi sebelum interaksi. Bedakan metrik penelitian, keluaran simulasi, dan kemungkinan penerapan. Sebut cakupan metrik di dekat angkanya; klaim peringkat publikasi perlu sumber dan tahun.
- Gunakan **Kembali ke portofolio** untuk tautan ke `#portofolio`. Penutup mengajak pengunjung membahas kebutuhan yang relevan dengan demo, tanpa meminta berkas asli atau menjanjikan hasil.
- Pada kartu, gunakan badge kuning untuk jenis demo. Keterangan tambahan berupa teks biasa: **Data Simulasi** (JejakAlumni), **Dokumen simulasi** (DocNext), dan **Simulasi terpandu** (AUDY). SplineVol cukup dengan jenis demo. **Nonklinis** tetap berupa badge kuning pada kartu Implan Gigi. Label sampul dan disclaimer halaman demo tetap.

## Menambah kartu hardcode

- Tambahkan satu entri di `inference.portofolio` dalam `frontend-final/src/shared/seed.json`. Urutan entri adalah urutan carousel: tambahkan di akhir kecuali ada keputusan editorial untuk mengubah urutan. Gunakan `href` unik ke halaman demo; jangan menggandakan entri untuk membuat loop.
- Ikuti struktur entri yang sudah ada. Gunakan `PortfolioCard` dan `LoopCarousel` yang sama; jangan buat markup, CSS, atau animasi khusus untuk kartu baru. `LoopCarousel` membuat salinan untuk pengulangan berdasarkan jumlah entri, bukan jumlah kartu saat ini.

## Tata letak dan judul

- Pertahankan padding vertikal responsif **32–48 px** untuk section utama dan CTA demo. Rapatkan padding atas menjadi **12–24 px** untuk section yang langsung mengikuti pengantar atau section putih sebelumnya. Jangan mengurangi target sentuh atau padding panel hanya untuk memendekkan halaman.
- Seimbangkan blok teks terhadap lebar section, bukan dengan meratakan teks ke tengah. Pada ≥64 rem, gunakan judul di kiri dan isi di kanan untuk blok editorial pendek (misalnya Batasan). Catatan hasil yang independen dapat memakai dua kolom seperti SplineVol; judul, batasan, dan referensi tetap mengikuti kisi baca yang sama. Jangan memecah paragraf atau daftar berurutan hanya untuk mengisi sisi kosong. Pada layar sempit, kembali ke satu kolom dengan urutan baca yang sama.
- Pertahankan teks isi rata kiri. Gunakan lebar baca yang wajar dan pemenggalan baris yang menghindari satu kata tertinggal di baris terakhir. Jangan merentangkan satu paragraf mengikuti lebar penuh grid kartu.
- Jangan akhiri judul bagian, kartu, atau demo dengan titik. Pertahankan tanda tanya jika judul memang pertanyaan. Tanda baca pada isi, kutipan, dan referensi mengikuti kaidahnya masing-masing.

## Interaksi, gerak, dan aksesibilitas

- Pilih interaksi yang membantu pengunjung memahami contoh: langkah terpandu untuk proses, filter untuk perbandingan, atau pilihan pertanyaan untuk percakapan. Jangan menambah kontrol yang tidak mengubah isi atau memberi kesan model sedang berjalan padahal jawabannya sudah disiapkan.
- Pakai gerak singkat sebagai umpan balik, bukan dekorasi berulang. Pada kartu pembuka AUDY, panah bergeser saat hover dengan pointer halus dan kartu sedikit mengecil saat ditekan. Tap dan keyboard tetap berfungsi tanpa animasi; hormati `prefers-reduced-motion`.

## Perilaku carousel portofolio

- Kartu pertama mulai di tengah viewport carousel. Autoplay maju satu kartu selama **5 detik** hingga pusat kartu berikutnya sejajar dengan pusat viewport, lalu diam **2 detik**. Setelah kartu terakhir, lanjut ke kartu pertama dengan arah dan ritme yang sama: tanpa gerak mundur, lompatan, atau jeda tambahan. Jangan mengubah ritme ketika menambah kartu.
- **Desktop (≥64 rem):** satu kartu aktif di tengah dan satu kartu penuh di tiap sisi. **Tablet (48–<64 rem):** satu kartu aktif di tengah dengan sebagian kedua tetangganya terlihat. **HP (<48 rem):** kartu aktif selebar 85% viewport carousel; kartu tetangga mengintip di kedua sisi. Swipe di layar sentuh juga berhenti di tengah kartu.
- Jaga fokus terlihat. Autoplay berhenti saat hover, fokus, sentuhan, atau carousel di luar layar. Saat `prefers-reduced-motion` aktif, tidak ada autoplay; pengguna tetap bisa menggeser manual. Salinan untuk loop disembunyikan dari teknologi bantu (`aria-hidden`) dan tautannya keluar dari urutan Tab, tetapi tetap bisa diklik karena salinan dapat tampil di viewport. Jangan pakai `inert` pada salinan.
- Carousel portofolio yang sudah ada tidak memiliki tombol Sebelumnya/Berikutnya atau tombol jeda; ini pengecualian yang dicatat di [desain situs](design.md), bukan pola untuk carousel baru. Carousel pertanyaan di hero Inference terpisah dan tidak ikut berubah.

## Sumber dan batas publikasi

- Bedakan **demo konsep**, **visualisasi penelitian**, dan hasil riset yang benar-benar diukur. Tulis apa yang disimulasikan, apa yang dihitung, dan apa yang tidak dilakukan demo. Jangan membuat klaim akurasi, kesiapan produksi, manfaat klinis, atau afiliasi tanpa bukti.
- Tulis atribusi penelitian dalam format **APA 7** dengan label **Sumber penelitian:**. Gunakan hanya metadata yang terverifikasi. Letakkan bersama batasan atau ringkasan riset, dan pertahankan format miring sesuai jenis publikasi. Jangan menggunakan ilustrasi, cuplikan antarmuka, atau PDF pihak lain tanpa izin yang sesuai.
- **Pengecualian AUDY:** gunakan percakapan terpandu dan laporan fiktif dengan pilihan tetap. Tidak ada input bebas, unggahan, pemindaian, inferensi langsung, atau koneksi chatbot ke sistem eksternal. Ringkasan publik membahas manfaat, izin, keterbatasan, dan peninjauan manusia. Jangan memasukkan angka akurasi, detail implementasi, instruksi pengujian, identitas target, atau berkas asli dan tautan unduh ke aset atau bundle publik. Atribusi bibliografis tetap dicantumkan.

## Sebelum menyetujui penambahan atau revisi

1. Catat tujuan demo, audiens, satu interaksi utama, status simulasi, dan sumber klaim.
2. Cek kartu dan demo pada **375, 768, dan 1440 px**. Pastikan judul dan baris teks tidak terpotong, tidak ada overflow horizontal, elemen yang terkait berdekatan, dan sisi kosong tidak diisi dengan melebarkan paragraf.
   Setelah menambah kartu, cek satu putaran penuh: kartu baru muncul sesuai urutan, setiap kartu berhenti di tengah, dan perpindahan dari kartu terakhir ke pertama tetap mulus.
3. Uji tindakan utama dengan keyboard dan sentuh, termasuk fokus setelah perubahan tampilan serta reduced motion. Periksa rute kartu dan tautan kembali ke portofolio.
4. Untuk perubahan yang akan disajikan Go, perbarui paket `web/` melalui alur build proyek dan uji rute, aset, serta CSP. Tes dev server saja tidak membuktikan paket Go sudah diperbarui.
5. Jika keputusan bersama berubah, perbarui dokumen ini. Jika perubahan hanya berlaku untuk satu demo, catat di [desain situs](design.md) dan perbarui [persyaratan](requirement.md) bila perilaku atau batas klaim ikut berubah.
