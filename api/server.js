// Dalga Kafe API: yollar burada tanımlanır.
import express from "express";
import cors from "cors";
import { urunleriOku, urunleriYaz, siparisleriOku, siparisleriYaz } from "./depo.js";
import { KATEGORILER, DURUMLAR, urunDenetle, siparisDenetle, idCevir } from "./denetim.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Yalnızca GitHub Pages adresi ve Vite geliştirme sunucusu bu API'yi kullanabilir.
const IZINLI_KOKENLER = ["https://kullaniciadi.github.io", "http://localhost:5173"];

app.use(cors({ origin: IZINLI_KOKENLER }));
app.use(express.json());

// Bir sonraki duruma geçiş tablosu: durumlar yalnızca ileri gider.
const SONRAKI_DURUM = {
  hazirlaniyor: "hazir",
  hazir: "teslim-edildi"
};

function hataGonder(res, durumKodu, hata, ayrintilar) {
  const govde = { hata };
  if (ayrintilar) {
    govde.ayrintilar = ayrintilar;
  }
  res.status(durumKodu).json(govde);
}

function yeniIdBul(liste) {
  let enBuyuk = 0;
  for (const kayit of liste) {
    if (kayit.id > enBuyuk) {
      enBuyuk = kayit.id;
    }
  }
  return enBuyuk + 1;
}

// Denetimden geçmiş gövdeden yalnızca bilinen alanları alıp temiz bir ürün oluşturur.
function urunOlustur(id, govde) {
  return {
    id,
    ad: govde.ad.trim(),
    kategori: govde.kategori,
    fiyat: govde.fiyat,
    aciklama: govde.aciklama,
    vejetaryen: govde.vejetaryen,
    stokta: govde.stokta
  };
}

// ---------- Genel ----------

app.get("/", (req, res) => {
  res.json({
    ad: "Dalga Kafe API",
    yollar: [
      "GET /api/urunler",
      "GET /api/urunler/istatistik",
      "GET /api/urunler/:id",
      "POST /api/urunler",
      "PUT /api/urunler/:id",
      "DELETE /api/urunler/:id",
      "GET /api/siparisler",
      "GET /api/siparisler/:id",
      "POST /api/siparisler",
      "PUT /api/siparisler/:id",
      "DELETE /api/siparisler/:id"
    ]
  });
});

// ---------- Ürünler: okuma ----------

app.get("/api/urunler", async (req, res) => {
  const { kategori, ara, vejetaryen, stokta, enFazlaFiyat, sirala } = req.query;

  if (kategori !== undefined && !KATEGORILER.includes(kategori)) {
    return hataGonder(res, 400, "Geçersiz kategori. Şunlardan biri olmalı: " + KATEGORILER.join(", ") + ".");
  }
  if (ara !== undefined && typeof ara !== "string") {
    return hataGonder(res, 400, "Arama parametresi yalnızca bir kez gönderilmeli.");
  }
  if (vejetaryen !== undefined && vejetaryen !== "true") {
    return hataGonder(res, 400, "vejetaryen parametresi yalnızca true olabilir.");
  }
  if (stokta !== undefined && stokta !== "true") {
    return hataGonder(res, 400, "stokta parametresi yalnızca true olabilir.");
  }
  if (enFazlaFiyat !== undefined) {
    if (typeof enFazlaFiyat !== "string" || enFazlaFiyat.trim() === "" || Number.isNaN(Number(enFazlaFiyat))) {
      return hataGonder(res, 400, "enFazlaFiyat parametresi bir sayı olmalı.");
    }
  }
  if (sirala !== undefined && sirala !== "fiyat-artan" && sirala !== "fiyat-azalan") {
    return hataGonder(res, 400, "sirala parametresi fiyat-artan ya da fiyat-azalan olmalı.");
  }

  const urunler = await urunleriOku();
  let sonuc = urunler;

  if (kategori !== undefined) {
    sonuc = sonuc.filter((urun) => urun.kategori === kategori);
  }
  if (ara !== undefined) {
    const aranan = ara.toLocaleLowerCase("tr");
    sonuc = sonuc.filter((urun) =>
      urun.ad.toLocaleLowerCase("tr").includes(aranan) ||
      urun.aciklama.toLocaleLowerCase("tr").includes(aranan)
    );
  }
  if (vejetaryen === "true") {
    sonuc = sonuc.filter((urun) => urun.vejetaryen);
  }
  if (stokta === "true") {
    sonuc = sonuc.filter((urun) => urun.stokta);
  }
  if (enFazlaFiyat !== undefined) {
    const sinir = Number(enFazlaFiyat);
    sonuc = sonuc.filter((urun) => urun.fiyat <= sinir);
  }

  // Dosyadan okunan dizi yerinde değiştirilmez: önce kopyalanır, sonra sıralanır.
  if (sirala === "fiyat-artan") {
    const kopya = [...sonuc];
    sonuc = kopya.sort((a, b) => a.fiyat - b.fiyat);
  } else if (sirala === "fiyat-azalan") {
    const kopya = [...sonuc];
    sonuc = kopya.sort((a, b) => b.fiyat - a.fiyat);
  }

  res.json(sonuc);
});

// Bu yol /api/urunler/:id yolundan önce olmalı; yoksa "istatistik" bir id sanılır.
app.get("/api/urunler/istatistik", async (req, res) => {
  const urunler = await urunleriOku();

  const sayilar = {};
  for (const kategori of KATEGORILER) {
    sayilar[kategori] = 0;
  }

  let fiyatToplami = 0;
  let stoktaOlmayan = 0;
  for (const urun of urunler) {
    fiyatToplami += urun.fiyat;
    if (!urun.stokta) {
      stoktaOlmayan++;
    }
    if (sayilar[urun.kategori] !== undefined) {
      sayilar[urun.kategori]++;
    }
  }

  res.json({
    urunSayisi: urunler.length,
    ortalamaFiyat: urunler.length === 0 ? 0 : Math.round(fiyatToplami / urunler.length),
    stoktaOlmayan,
    kategoriler: sayilar
  });
});

app.get("/api/urunler/:id", async (req, res) => {
  const id = idCevir(req.params.id);
  if (id === null) {
    return hataGonder(res, 400, "Geçersiz id. id pozitif bir tam sayı olmalı.");
  }

  const urunler = await urunleriOku();
  const urun = urunler.find((u) => u.id === id);
  if (urun === undefined) {
    return hataGonder(res, 404, id + " numaralı ürün bulunamadı.");
  }

  res.json(urun);
});

// ---------- Ürünler: yazma ----------

app.post("/api/urunler", async (req, res) => {
  const govde = req.body || {};
  const hatalar = urunDenetle(govde);
  if (hatalar.length > 0) {
    return hataGonder(res, 400, "Ürün bilgileri geçersiz.", hatalar);
  }

  const urunler = await urunleriOku();
  const yeniUrun = urunOlustur(yeniIdBul(urunler), govde);
  await urunleriYaz([...urunler, yeniUrun]);

  res.status(201).json(yeniUrun);
});

app.put("/api/urunler/:id", async (req, res) => {
  const id = idCevir(req.params.id);
  if (id === null) {
    return hataGonder(res, 400, "Geçersiz id. id pozitif bir tam sayı olmalı.");
  }

  const urunler = await urunleriOku();
  const sira = urunler.findIndex((u) => u.id === id);
  if (sira === -1) {
    return hataGonder(res, 404, id + " numaralı ürün bulunamadı.");
  }

  const govde = req.body || {};
  const hatalar = urunDenetle(govde);
  if (hatalar.length > 0) {
    return hataGonder(res, 400, "Ürün bilgileri geçersiz.", hatalar);
  }

  const guncelUrun = urunOlustur(id, govde);
  const yeniListe = urunler.map((urun) => (urun.id === id ? guncelUrun : urun));
  await urunleriYaz(yeniListe);

  res.json(guncelUrun);
});

app.delete("/api/urunler/:id", async (req, res) => {
  const id = idCevir(req.params.id);
  if (id === null) {
    return hataGonder(res, 400, "Geçersiz id. id pozitif bir tam sayı olmalı.");
  }

  const urunler = await urunleriOku();
  if (!urunler.some((u) => u.id === id)) {
    return hataGonder(res, 404, id + " numaralı ürün bulunamadı.");
  }

  await urunleriYaz(urunler.filter((u) => u.id !== id));
  res.status(204).end();
});

// ---------- Siparişler ----------

app.get("/api/siparisler", async (req, res) => {
  const { durum } = req.query;
  if (durum !== undefined && !DURUMLAR.includes(durum)) {
    return hataGonder(res, 400, "Geçersiz durum. Şunlardan biri olmalı: " + DURUMLAR.join(", ") + ".");
  }

  const siparisler = await siparisleriOku();
  let sonuc = siparisler;
  if (durum !== undefined) {
    sonuc = sonuc.filter((siparis) => siparis.durum === durum);
  }

  // En yeni sipariş en üstte; dosyadan okunan dizi yerinde değiştirilmez.
  const kopya = [...sonuc];
  res.json(kopya.sort((a, b) => b.id - a.id));
});

app.get("/api/siparisler/:id", async (req, res) => {
  const id = idCevir(req.params.id);
  if (id === null) {
    return hataGonder(res, 400, "Geçersiz sipariş numarası. Pozitif bir tam sayı olmalı.");
  }

  const siparisler = await siparisleriOku();
  const siparis = siparisler.find((s) => s.id === id);
  if (siparis === undefined) {
    return hataGonder(res, 404, id + " numaralı sipariş bulunamadı.");
  }

  res.json(siparis);
});

app.post("/api/siparisler", async (req, res) => {
  const govde = req.body || {};
  const urunler = await urunleriOku();

  const hatalar = siparisDenetle(govde, urunler);
  if (hatalar.length > 0) {
    return hataGonder(res, 400, "Sipariş oluşturulamadı.", hatalar);
  }

  // Ad, birim fiyat ve toplamlar istemciden değil, urunler.json'daki güncel bilgilerden hesaplanır.
  const kalemler = govde.kalemler.map((kalem) => {
    const urun = urunler.find((u) => u.id === kalem.urunId);
    return {
      urunId: urun.id,
      ad: urun.ad,
      adet: kalem.adet,
      birimFiyat: urun.fiyat,
      araToplam: urun.fiyat * kalem.adet
    };
  });

  let toplam = 0;
  for (const kalem of kalemler) {
    toplam += kalem.araToplam;
  }

  const siparisler = await siparisleriOku();
  const yeniSiparis = {
    id: yeniIdBul(siparisler),
    masaNo: govde.masaNo,
    kalemler,
    toplam,
    durum: "hazirlaniyor",
    olusturmaTarihi: new Date().toISOString()
  };
  await siparisleriYaz([...siparisler, yeniSiparis]);

  res.status(201).json(yeniSiparis);
});

app.put("/api/siparisler/:id", async (req, res) => {
  const id = idCevir(req.params.id);
  if (id === null) {
    return hataGonder(res, 400, "Geçersiz sipariş numarası. Pozitif bir tam sayı olmalı.");
  }

  const siparisler = await siparisleriOku();
  const siparis = siparisler.find((s) => s.id === id);
  if (siparis === undefined) {
    return hataGonder(res, 404, id + " numaralı sipariş bulunamadı.");
  }

  const govde = req.body || {};
  const istenenDurum = govde.durum;

  if (!DURUMLAR.includes(istenenDurum)) {
    return hataGonder(res, 400, "Geçersiz durum. Şunlardan biri olmalı: " + DURUMLAR.join(", ") + ".");
  }
  if (siparis.durum === "teslim-edildi") {
    return hataGonder(res, 400, "Teslim edilmiş bir sipariş değiştirilemez.");
  }

  const sonrakiDurum = SONRAKI_DURUM[siparis.durum];
  if (istenenDurum !== sonrakiDurum) {
    if (siparis.durum === "hazirlaniyor" && istenenDurum === "teslim-edildi") {
      return hataGonder(res, 400, "Hazırlanan bir sipariş önce hazır durumuna geçmeli.");
    }
    return hataGonder(res, 400, "Sipariş şu an " + siparis.durum + " durumunda; yalnızca " + sonrakiDurum + " durumuna geçebilir.");
  }

  const guncelSiparis = { ...siparis, durum: istenenDurum };
  await siparisleriYaz(siparisler.map((s) => (s.id === id ? guncelSiparis : s)));

  res.json(guncelSiparis);
});

app.delete("/api/siparisler/:id", async (req, res) => {
  const id = idCevir(req.params.id);
  if (id === null) {
    return hataGonder(res, 400, "Geçersiz sipariş numarası. Pozitif bir tam sayı olmalı.");
  }

  const siparisler = await siparisleriOku();
  const siparis = siparisler.find((s) => s.id === id);
  if (siparis === undefined) {
    return hataGonder(res, 404, id + " numaralı sipariş bulunamadı.");
  }
  if (siparis.durum !== "hazirlaniyor") {
    return hataGonder(res, 400, "Hazırlanmış bir sipariş iptal edilemez.");
  }

  await siparisleriYaz(siparisler.filter((s) => s.id !== id));
  res.status(204).end();
});

// ---------- Tanımsız adresler ve hata yakalayıcı ----------

app.use((req, res) => {
  hataGonder(res, 404, "Böyle bir adres yok: " + req.method + " " + req.originalUrl);
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return hataGonder(res, 400, "İstek gövdesi geçerli bir JSON değil.");
  }
  console.error(err);
  hataGonder(res, 500, "Sunucuda beklenmeyen bir hata oluştu.");
});

app.listen(PORT, () => {
  console.log("Dalga Kafe API " + PORT + " portunda çalışıyor.");
});
