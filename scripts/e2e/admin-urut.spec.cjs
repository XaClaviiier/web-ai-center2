/* Pengurutan tabel admin (Desember 2026). Bagian "UI" memuat bundel admin sungguhan dari server, dengan respons /api di-stub
   sehingga tidak butuh akun Keycloak dan tidak mengubah data. Bagian "API" memeriksa parameter urut Log Aktivitas di server
   sungguhan dan membutuhkan KC_USER/KC_PASS. */
'use strict';
const { test, expect } = require('@playwright/test');
const { KC_USER, KC_PASS, klienAdmin } = require('./bantu.cjs');

const HIJAU = 'rgb(12, 124, 108)';
const ITEM = [
  { id: 1, judul: 'Pelatihan AI untuk guru', nama: 'Rina Prasetyo', posisi: 'Guru', teks: 'Materi mudah diikuti.', tanggalPublikasi: '12-11-2026', status: 'posted' },
  { id: 2, judul: 'Diskusi etika AI', nama: 'Andi Wijaya', posisi: 'Mahasiswa', teks: 'Contohnya membantu.', tanggalPublikasi: '02-12-2026', status: 'draft' },
].map((b) => ({ ...b, version: 1, dibuatPada: '2026-11-10T03:00:00Z', dibuatOleh: 'e2e', diubahOleh: 'e2e', dikunciOleh: null, gambar: null, foto: null }));

/** Stub sesi, daftar konten, dan log. Mengembalikan daftar query Log yang dikirim UI. */
async function stubAdmin(page) {
  const log = [];
  await page.route((u) => u.pathname.startsWith('/api/'), (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/api/auth/me') return r.fulfill({ json: { sub: 'e2e', username: 'e2e', nama: 'Admin E2E', role: 'direktur', csrfToken: 'stub' } });
    if (u.pathname === '/api/admin/log-aktivitas') {
      log.push(Object.fromEntries(u.searchParams));
      const items = ['andi', 'maya', 'rina'].map((username, i) => ({ id: i + 1, terjadiPada: `2026-11-2${i}T03:00:00Z`, penggunaSub: username, username, jenis: 'tambah', aksi: 'tambah', modul: 'berita', itemId: i + 1, labelItem: `Kegiatan ${i + 1}` }));
      return r.fulfill({ json: { items, page: 1, limit: 10, total: items.length, usernames: ['andi', 'maya', 'rina'] } });
    }
    if (u.pathname.startsWith('/api/admin/')) return r.fulfill({ json: { items: ITEM } });
    return r.fulfill({ status: 404, json: { error: { code: 'tidak_ditemukan', message: 'stub' } } });
  });
  return log;
}

const buka = async (page, rute) => {
  await page.goto(`/admin/#/${rute}`);
  await expect(page.locator('tbody tr').first()).toBeVisible();
};
const tombolUrut = (page) => page.locator('.tabel__urut');
const baris1 = (page) => page.locator('tbody tr').first();

/** Klik header, pastikan aria-sort dan baris pertama; kembalikan tombol. */
async function urutkan(page, label, arah, baris) {
  const tombol = page.getByRole('button', { name: label, exact: true });
  await tombol.click();
  await expect(page.locator(`th[aria-sort="${arah}"]`)).toContainText(label);
  if (baris) await expect(baris1(page)).toContainText(baris);
  return tombol;
}

test.describe('UI pengurutan admin (API di-stub)', () => {
  test.beforeEach(async ({ page }) => { await stubAdmin(page); });

  for (const [rute, label] of [['berita', 'Berita'], ['dokumentasi', 'Dokumentasi']]) {
    test(`${label}: tanggal publikasi dan status naik/turun; semua panah hijau`, async ({ page }) => {
      await buka(page, rute);
      await expect(tombolUrut(page)).toHaveText(['Tanggal publikasi', 'Status']);
      for (const panah of await tombolUrut(page).locator('span').all()) {
        await expect(panah).toHaveCSS('color', HIJAU);
        await expect(panah).toHaveCSS('opacity', '1');
      }
      await urutkan(page, 'Tanggal publikasi', 'ascending', 'Pelatihan');
      await urutkan(page, 'Tanggal publikasi', 'descending', 'Diskusi');
      const status = await urutkan(page, 'Status', 'ascending', 'Draft');
      await urutkan(page, 'Status', 'descending', 'Posted');
      await expect(page.getByRole('button', { name: 'Tanggal publikasi', exact: true }).locator('span')).toHaveCSS('color', HIJAU);
      await expect(status).toHaveCSS('font-weight', '700');
      await expect(page.getByRole('button', { name: 'Tanggal publikasi', exact: true })).toHaveCSS('font-weight', '600');
      await expect(page.locator('.tabel__urut [data-arah]')).toHaveCount(1);
      await expect(status).toHaveCSS('box-shadow', 'none'); // klik mouse: tanpa kotak/garis
    });

    test(`Trash ${label}: hanya tanggal publikasi yang bisa diurutkan`, async ({ page }) => {
      await buka(page, `${rute}/trash`);
      await expect(tombolUrut(page)).toHaveText(['Tanggal publikasi']);
      await urutkan(page, 'Tanggal publikasi', 'ascending', 'Pelatihan');
      await urutkan(page, 'Tanggal publikasi', 'descending', 'Diskusi');
    });
  }

  test('Testimoni: header Jabatan/Status, hanya Status yang bisa diurutkan; Trash tanpa pengurutan', async ({ page }) => {
    await buka(page, 'testimoni');
    const kepala = await page.locator('thead th').allTextContents();
    expect(kepala).toContain('Jabatan/Status');
    expect(kepala).not.toContain('Posisi');
    expect(kepala).not.toContain('Urutan');
    await expect(tombolUrut(page)).toHaveText(['Status']);
    await urutkan(page, 'Status', 'ascending', 'Draft');
    await urutkan(page, 'Status', 'descending', 'Posted');
    await buka(page, 'testimoni/trash');
    await expect(tombolUrut(page)).toHaveCount(0);
  });

  test('petunjuk geser mengikuti overflow; target sort 44 px', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 });
    await buka(page, 'berita');
    const wadah = page.getByRole('region', { name: 'Daftar berita', exact: true });
    const petunjuk = page.getByText('Pilih judul kolom berpanah untuk mengurutkan.', { exact: false });
    await expect(petunjuk).toBeVisible();
    await expect(wadah).toHaveAccessibleDescription(/Geser tabel ke samping/);
    for (const tombol of await tombolUrut(page).all()) {
      expect((await tombol.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(petunjuk).toBeHidden();
    await expect(wadah).not.toHaveAttribute('aria-describedby');
  });

  test('fokus keyboard: garis bawah biru, bukan kotak', async ({ page }) => {
    await buka(page, 'berita');
    const tanggal = page.getByRole('button', { name: 'Tanggal publikasi', exact: true });
    await tanggal.focus();
    await page.keyboard.press('Tab');
    const status = page.getByRole('button', { name: 'Status', exact: true });
    await expect(status).toBeFocused();
    await expect(status).toHaveCSS('box-shadow', /inset/);
    await expect(status).toHaveCSS('outline-style', 'none');
    await page.keyboard.press('Enter');
    await expect(page.locator('th[aria-sort="ascending"]')).toContainText('Status');
  });

  test('Log Aktivitas: tiga kolom mengirim urut ke server, kembali ke halaman 1, filter tetap', async ({ page }) => {
    const log = await stubAdmin(page); // handler terbaru menang atas stub beforeEach
    await buka(page, 'log-aktivitas');
    await expect(tombolUrut(page)).toHaveText(['Tanggal & Waktu', 'Aktivitas', 'Username']);
    expect(log.at(-1).urut).toBe('waktu_desc');
    await page.getByLabel('Username', { exact: true }).selectOption('andi');
    await page.getByRole('button', { name: 'Terapkan' }).click();
    for (const [label, kunci] of [['Tanggal & Waktu', 'waktu'], ['Username', 'username'], ['Aktivitas', 'aktivitas']]) {
      await urutkan(page, label, 'ascending');
      expect(log.at(-1)).toMatchObject({ urut: `${kunci}_asc`, page: '1', username: 'andi' });
      await urutkan(page, label, 'descending');
      expect(log.at(-1)).toMatchObject({ urut: `${kunci}_desc`, page: '1', username: 'andi' });
    }
  });
});

test.describe('API urut Log Aktivitas', () => {
  test.skip(!KC_USER || !KC_PASS, 'KC_USER/KC_PASS (akun Keycloak ber-role) tidak di-set');

  test('nilai urut sah diterima dan konsisten lintas halaman; nilai lain 400', async () => {
    const k = await klienAdmin();
    try {
      for (const urut of ['waktu_asc', 'waktu_desc', 'username_asc', 'username_desc', 'aktivitas_asc', 'aktivitas_desc']) {
        const semua = await (await k.panggil('GET', `/api/admin/log-aktivitas?urut=${urut}&limit=50`)).json();
        const satu = await k.panggil('GET', `/api/admin/log-aktivitas?urut=${urut}&limit=1&page=2`);
        expect(satu.status(), urut).toBe(200);
        if (semua.items.length > 1) expect((await satu.json()).items[0].id, urut).toBe(semua.items[1].id);
      }
      expect((await k.panggil('GET', '/api/admin/log-aktivitas?urut=modul_asc')).status()).toBe(400);
    } finally {
      await k.tutup();
    }
  });
});
