-- Log aktivitas admin (migrasi 00003). Hanya baca dari aplikasi; baris ditulis trigger catat_aktivitas.
-- Filter tanggal berupa batas UTC [dari, sampai) yang dihitung pemanggil dari hari Asia/Jakarta (NULL = tanpa batas).

-- name: ListLogAktivitas :many
SELECT id, terjadi_pada, pengguna_sub, username, jenis, aksi, modul, item_id, label_item
FROM log_aktivitas
-- Samakan prefiks dan nama modul dengan Format.aktivitas di frontend.
CROSS JOIN LATERAL (SELECT lower(
  CASE aksi
    WHEN 'tambah' THEN 'Menambahkan' WHEN 'ubah' THEN 'Mengubah'
    WHEN 'post' THEN 'Mempublikasikan' WHEN 'retract' THEN 'Menarik publikasi'
    WHEN 'restore' THEN 'Memulihkan' WHEN 'hapus_permanen' THEN 'Menghapus permanen'
    WHEN 'hapus' THEN CASE WHEN modul = 'tim' THEN 'Menghapus permanen' ELSE 'Memindahkan ke trash' END
  END || ' ' || CASE WHEN modul = 'tim' THEN 'anggota Tim' ELSE modul END
  || ' "' || label_item || '" (ID ' || item_id || ')'
) AS aktivitas) AS label
WHERE (sqlc.arg(username)::text = '' OR username = sqlc.arg(username)::text)
  AND (sqlc.arg(jenis)::text = '' OR jenis = sqlc.arg(jenis)::text)
  AND (sqlc.narg(dari)::timestamptz IS NULL OR terjadi_pada >= sqlc.narg(dari)::timestamptz)
  AND (sqlc.narg(sampai)::timestamptz IS NULL OR terjadi_pada < sqlc.narg(sampai)::timestamptz)
ORDER BY
  CASE WHEN sqlc.arg(urut)::text = 'waktu_asc' THEN terjadi_pada END ASC,
  CASE WHEN sqlc.arg(urut)::text = 'username_asc' THEN lower(username) END ASC,
  CASE WHEN sqlc.arg(urut)::text = 'username_desc' THEN lower(username) END DESC,
  CASE WHEN sqlc.arg(urut)::text = 'aktivitas_asc' THEN aktivitas END ASC,
  CASE WHEN sqlc.arg(urut)::text = 'aktivitas_desc' THEN aktivitas END DESC,
  terjadi_pada DESC, id DESC
LIMIT sqlc.arg(batas) OFFSET sqlc.arg(geser)::bigint;

-- name: HitungLogAktivitas :one
SELECT count(*) FROM log_aktivitas
WHERE (sqlc.arg(username)::text = '' OR username = sqlc.arg(username)::text)
  AND (sqlc.arg(jenis)::text = '' OR jenis = sqlc.arg(jenis)::text)
  AND (sqlc.narg(dari)::timestamptz IS NULL OR terjadi_pada >= sqlc.narg(dari)::timestamptz)
  AND (sqlc.narg(sampai)::timestamptz IS NULL OR terjadi_pada < sqlc.narg(sampai)::timestamptz);

-- Pilihan filter username: semua username yang pernah tercatat.
-- name: ListUsernameLog :many
SELECT DISTINCT username FROM log_aktivitas ORDER BY username;

-- Retensi bergulir: baris lebih tua dari N bulan kalender (jam database). Dihapus dalam batch terlama dulu agar
-- transaksi pendek; HitungLogKedaluwarsa dipakai mode dry-run. Satu-satunya jalur DELETE pada log dari aplikasi.
-- name: HitungLogKedaluwarsa :one
SELECT count(*) FROM log_aktivitas
WHERE terjadi_pada < now() - make_interval(months => sqlc.arg(bulan)::int);

-- name: HapusLogKedaluwarsa :execrows
DELETE FROM log_aktivitas
WHERE id IN (
    SELECT id FROM log_aktivitas
    WHERE terjadi_pada < now() - make_interval(months => sqlc.arg(bulan)::int)
    ORDER BY id
    LIMIT sqlc.arg(batas)::int
);
