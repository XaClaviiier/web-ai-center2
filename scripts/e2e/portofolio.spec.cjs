/* Fitur publik Desember 2026: Beranda menyembunyikan section kosong, portofolio Inference (lima kartu), demo AUDY,
   sitasi APA 7, judul tanpa titik, serta tata letak demo. Tidak membutuhkan login. Respons API hanya di-stub pada tes
   keadaan kosong/galat Beranda; tes lain memakai server dan data sungguhan. */
'use strict';
const { test, expect } = require('@playwright/test');

const DEMO = '/layanan/inference-solutions';
const SLUG = ['jejak-alumni', 'perencanaan-implan-gigi', 'document-intelligence', 'splinevol', 'audy'];
const KARTU = ['JejakAlumni', 'Perencanaan Implan Gigi Berbasis AI', 'DocNext', 'SplineVol', 'AUDY'];

/** Galat skrip halaman; 404 /media untuk data kosong tidak dihitung. */
function catatGalat(page) {
  const galat = [];
  page.on('pageerror', (e) => galat.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/i.test(m.text())) galat.push(m.text()); });
  return galat;
}

const terhidrasi = (page) => page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));

test.describe('Beranda: section data', () => {
  const SECTION = { dokumentasi: '#judul-dok', testimoni: '#judul-testi', berita: '#judul-berita' };
  const lembar = (page, judul) => page.locator('section.lembar').filter({ has: page.locator(judul) });
  const apiBeranda = (url) => /^\/api\/(dokumentasi|testimoni|berita)$/.test(url.pathname);

  test('data kosong: ketiga section beserta judulnya hilang, Layanan dan Kontak tetap', async ({ page }) => {
    await page.route(apiBeranda, (r) => r.fulfill({ json: { items: [], page: 1, limit: 3, total: 0 } }));
    await page.goto('/');
    await terhidrasi(page);
    for (const judul of Object.values(SECTION)) await expect(lembar(page, judul)).toBeHidden();
    await expect(page.locator('#layanan')).toBeVisible();
    await expect(page.locator('.kontak')).toBeVisible();
  });

  test('API gagal: section tetap tampil dengan tombol Coba lagi', async ({ page }) => {
    await page.route(apiBeranda, (r) => r.fulfill({ status: 500, json: { error: { code: 'galat_server', message: 'Gangguan' } } }));
    await page.goto('/');
    for (const judul of Object.values(SECTION)) {
      await expect(lembar(page, judul)).toBeVisible();
      await expect(lembar(page, judul).getByRole('button', { name: 'Coba lagi' })).toBeVisible();
    }
  });

  test('data sungguhan: section tampil hanya bila API mengembalikan item', async ({ page, request }) => {
    const galat = catatGalat(page);
    await page.goto('/');
    await terhidrasi(page);
    await expect(page.locator('section.lembar .kerangka')).toHaveCount(0);
    for (const [sumber, judul] of Object.entries(SECTION)) {
      const res = await request.get(`/api/${sumber}${sumber === 'testimoni' ? '' : '?limit=3'}`);
      expect(res.status(), sumber).toBe(200);
      const ada = (await res.json()).items.length > 0;
      if (ada) await expect(lembar(page, judul), sumber).toBeVisible();
      else await expect(lembar(page, judul), sumber).toBeHidden();
    }
    expect(galat).toEqual([]);
  });
});

test.describe('Portofolio Inference', () => {
  test('lima kartu, judul tanpa titik, kartu AUDY membuka demonya', async ({ page }) => {
    const galat = catatGalat(page);
    await page.goto(`${DEMO}#portofolio`);
    await terhidrasi(page);
    await expect(page.locator('#j-porto')).toHaveText('Jelajahi Portofolio Kami');
    const judul = page.locator('#portofolio li:not([aria-hidden]) h3');
    await expect(judul).toHaveCount(KARTU.length);
    expect((await judul.allTextContents()).toSorted()).toEqual(KARTU.toSorted());
    await page.locator('#portofolio li:not([aria-hidden]) a[href$="/audy"]').click();
    await expect(page).toHaveURL(`${DEMO}/audy`);
    await expect(page.locator('h1')).toHaveText(/AUDY/);
    expect(galat).toEqual([]);
  });

  test('kartu salinan yang terlihat tetap bisa diklik, tetapi tidak masuk urutan Tab', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto(`${DEMO}#portofolio`);
    await terhidrasi(page);
    // Kondisi setelah satu putaran autoplay: kartu pertama dari salinan berikutnya berada di tengah viewport.
    await page.locator('#portofolio .loop__item').nth(3 * KARTU.length).evaluate((li) => li.scrollIntoView({ inline: 'center', block: 'center' }));
    const viewport = page.locator('#portofolio .loop__viewport');
    await expect.poll(() => viewport.evaluate((v) => {
      const r = v.getBoundingClientRect();
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.loop__item')?.hasAttribute('aria-hidden');
    })).toBe(true);
    expect(await page.locator('#portofolio li[aria-hidden] a').evaluateAll((as) => as.every((a) => a.tabIndex === -1))).toBe(true);
    const kotak = await viewport.boundingBox();
    await page.mouse.click(kotak.x + kotak.width / 2, kotak.y + kotak.height / 2);
    await expect(page).toHaveURL(`${DEMO}/jejak-alumni`);
  });

  for (const slug of SLUG) {
    test(`demo ${slug}: rute Go 200, judul tanpa titik, jarak section rapat`, async ({ page }) => {
      const galat = catatGalat(page);
      const res = await page.goto(`${DEMO}/${slug}`);
      expect(res.status()).toBe(200);
      await terhidrasi(page);
      const judulBertitik = await page.locator('#utama').locator('h1, h2, h3, h4, h5, h6')
        .evaluateAll((hs) => hs.map((h) => h.textContent.trim()).filter((t) => t.endsWith('.')));
      expect(judulBertitik).toEqual([]);
      const padding = await page.locator('#utama .bagian, #utama .kontak, #utama .ja').evaluateAll((els) =>
        els.flatMap((e) => [parseFloat(getComputedStyle(e).paddingTop), parseFloat(getComputedStyle(e).paddingBottom)]));
      expect(Math.max(...padding)).toBeLessThanOrEqual(48);
      expect(galat).toEqual([]);
    });
  }

  test('sitasi APA 7 pada demo penelitian', async ({ page }) => {
    for (const [slug, isi] of [['perencanaan-implan-gigi', 'Naufal, M. F. (2026)'], ['splinevol', 'Article 111139'], ['audy', 'ICITISEE']]) {
      await page.goto(`${DEMO}/${slug}`);
      const sumber = page.locator('p').filter({ hasText: 'Sumber penelitian:' });
      await expect(sumber, slug).toContainText(isi);
      await expect(sumber.locator('i'), slug).not.toHaveCount(0);
    }
  });

  test('catatan hasil SplineVol dua kolom di desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${DEMO}/splinevol`);
    const kolom = await page.locator('.demo-catatan').evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length);
    expect(kolom).toBe(2);
  });
});

test.describe('Demo AUDY', () => {
  test('percakapan terpandu: skenario, lima pertanyaan, laporan, mulai ulang; tanpa input bebas', async ({ page }) => {
    const galat = catatGalat(page);
    const asal = new URL(test.info().project.use.baseURL).origin;
    const eksternal = [];
    page.on('request', (r) => { if (!r.url().startsWith(asal) && !r.url().startsWith('data:')) eksternal.push(r.url()); });
    await page.goto(`${DEMO}/audy`);
    await terhidrasi(page);
    const demo = page.locator('#demo');
    await expect(demo.locator('input, textarea, [contenteditable]')).toHaveCount(0);
    await expect(page.locator('iframe')).toHaveCount(0);
    await demo.getByRole('button', { name: /^Sekolah/ }).click();
    const pertanyaan = ['Apa risikonya?', 'Apa batas izinnya?', 'Bagaimana AI membantu?', 'Apa yang perlu dilakukan?', 'Lihat contoh laporan'];
    for (const p of pertanyaan) {
      await demo.getByRole('button', { name: p }).click();
      await expect(demo.locator('.audy-pasangan').last()).toBeFocused();
    }
    await expect(demo.locator('.audy-pasangan')).toHaveCount(pertanyaan.length + 1);
    await expect(demo.locator('.audy-laporan')).toContainText('Wali kelas dan koordinator kegiatan');
    await demo.getByRole('button', { name: 'Mulai ulang' }).click();
    await expect(demo.getByRole('heading', { name: 'Halo, saya AUDY' })).toBeVisible();
    expect(eksternal).toEqual([]);
    expect(galat).toEqual([]);
  });

  test('kartu situasi: panah bergeser saat hover, kartu mengecil saat ditekan', async ({ page }) => {
    await page.goto(`${DEMO}/audy`);
    await terhidrasi(page);
    const kartu = page.locator('.audy-skenario button').first();
    await kartu.hover();
    await expect.poll(() => kartu.locator('svg').evaluate((s) => getComputedStyle(s).transform)).toBe('matrix(1, 0, 0, 1, 4, 0)');
    await page.mouse.down();
    await expect.poll(() => kartu.evaluate((b) => getComputedStyle(b).transform)).toMatch(/^matrix\(0\.98,/);
    await page.mouse.up();
  });

  test('reduced motion: kartu situasi tidak bergerak', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${DEMO}/audy`);
    await terhidrasi(page);
    const kartu = page.locator('.audy-skenario button').first();
    await kartu.hover();
    expect(await kartu.locator('svg').evaluate((s) => getComputedStyle(s).transform)).toBe('none');
  });
});
