// Yönetim sekmesinin olayları: istatistikler, ürün yönetimi ve sipariş paneli.
import { KATEGORILER } from "./config.js";
import {
  istatistikGetir,
  urunleriGetir,
  urunEkle,
  urunGuncelle,
  urunSil,
  siparisleriGetir,
  siparisDurumuDegistir,
  siparisIptalEt
} from "./api.js";
import {
  eleman,
  durumGoster,
  hataMesajlari,
  istatistikleriCiz,
  yonetimListesiniCiz,
  siparisPaneliniCiz
} from "./ekran.js";

const istatistikDurum = document.querySelector("#istatistik-durum");
const istatistikKartlari = document.querySelector("#istatistik-kartlari");

const formBaslik = document.querySelector("#form-baslik");
const urunFormDurum = document.querySelector("#urun-form-durum");
const urunFormu = document.querySelector("#urun-formu");
const urunAd = document.querySelector("#urun-ad");
const urunKategori = document.querySelector("#urun-kategori");
const urunFiyat = document.querySelector("#urun-fiyat");
const urunAciklama = document.querySelector("#urun-aciklama");
const urunVejetaryen = document.querySelector("#urun-vejetaryen");
const urunStokta = document.querySelector("#urun-stokta");
const kaydetButonu = document.querySelector("#urun-kaydet");
const vazgecButonu = document.querySelector("#urun-vazgec");

const yonetimUrunDurum = document.querySelector("#yonetim-urun-durum");
const yonetimUrunler = document.querySelector("#yonetim-urunler");

const durumButonlari = document.querySelectorAll("[data-durum]");
const yenileButonu = document.querySelector("#panel-yenile");
const panelDurum = document.querySelector("#panel-durum");
const siparisPaneli = document.querySelector("#siparis-paneli");

let duzenlenenId = null;
let seciliDurum = "";

// ---------- İstatistikler ----------

async function istatistikleriYukle() {
  durumGoster(istatistikDurum, "yukleniyor", "Yükleniyor...");
  try {
    const istatistik = await istatistikGetir();
    durumGoster(istatistikDurum, null);
    istatistikleriCiz(istatistikKartlari, istatistik);
  } catch (hata) {
    istatistikKartlari.replaceChildren();
    durumGoster(istatistikDurum, "hata", hataMesajlari(hata));
  }
}

// ---------- Ürün listesi ----------

async function urunListesiniYukle() {
  durumGoster(yonetimUrunDurum, "yukleniyor", "Yükleniyor...");
  try {
    const urunler = await urunleriGetir();
    if (urunler.length === 0) {
      yonetimUrunler.replaceChildren();
      durumGoster(yonetimUrunDurum, "bos", "Henüz ürün yok.");
      return;
    }
    durumGoster(yonetimUrunDurum, null);
    yonetimListesiniCiz(yonetimUrunler, urunler, { duzenle: duzenlemeyiBaslat, sil: urunuSil });
  } catch (hata) {
    yonetimUrunler.replaceChildren();
    durumGoster(yonetimUrunDurum, "hata", hataMesajlari(hata));
  }
}

function urunVerileriniYenile() {
  istatistikleriYukle();
  urunListesiniYukle();
}

// ---------- Ürün formu ----------

function formuSifirla() {
  urunFormu.reset();
  duzenlenenId = null;
  formBaslik.textContent = "Ürün ekle";
  kaydetButonu.textContent = "Ekle";
}

function duzenlemeyiBaslat(urun) {
  duzenlenenId = urun.id;
  urunAd.value = urun.ad;
  urunKategori.value = urun.kategori;
  urunFiyat.value = urun.fiyat;
  urunAciklama.value = urun.aciklama;
  urunVejetaryen.checked = urun.vejetaryen;
  urunStokta.checked = urun.stokta;

  formBaslik.textContent = "Ürünü düzenle: " + urun.ad;
  kaydetButonu.textContent = "Güncelle";
  durumGoster(urunFormDurum, null);
  urunFormu.scrollIntoView({ behavior: "smooth", block: "center" });
  urunAd.focus({ preventScroll: true });
}

async function urunuKaydet(olay) {
  olay.preventDefault();

  // Fiyat sayı olarak, onay kutuları checked (true/false) ile gönderilir.
  const urun = {
    ad: urunAd.value,
    kategori: urunKategori.value,
    fiyat: Number(urunFiyat.value),
    aciklama: urunAciklama.value,
    vejetaryen: urunVejetaryen.checked,
    stokta: urunStokta.checked
  };

  durumGoster(urunFormDurum, "yukleniyor", "Yükleniyor...");
  kaydetButonu.disabled = true;

  try {
    if (duzenlenenId === null) {
      await urunEkle(urun);
      durumGoster(urunFormDurum, "basari", "Ürün eklendi.");
    } else {
      await urunGuncelle(duzenlenenId, urun);
      durumGoster(urunFormDurum, "basari", "Ürün güncellendi.");
    }
    formuSifirla();
    urunVerileriniYenile();
  } catch (hata) {
    durumGoster(urunFormDurum, "hata", hataMesajlari(hata));
  } finally {
    kaydetButonu.disabled = false;
  }
}

async function urunuSil(urun, silButonu) {
  if (!confirm("\"" + urun.ad + "\" silinsin mi?")) {
    return;
  }

  silButonu.disabled = true;
  try {
    await urunSil(urun.id);
    if (duzenlenenId === urun.id) {
      formuSifirla();
    }
    durumGoster(urunFormDurum, "basari", "\"" + urun.ad + "\" silindi.");
    urunVerileriniYenile();
  } catch (hata) {
    silButonu.disabled = false;
    durumGoster(urunFormDurum, "hata", hataMesajlari(hata));
  }
}

// ---------- Sipariş paneli ----------

async function siparisleriYukle(tetikleyen) {
  durumGoster(panelDurum, "yukleniyor", "Yükleniyor...");
  if (tetikleyen) {
    tetikleyen.disabled = true;
  }

  try {
    const siparisler = await siparisleriGetir(seciliDurum);
    if (siparisler.length === 0) {
      siparisPaneli.replaceChildren();
      durumGoster(panelDurum, "bos", seciliDurum === "" ? "Henüz sipariş yok." : "Bu durumda sipariş yok.");
      return;
    }
    durumGoster(panelDurum, null);
    siparisPaneliniCiz(siparisPaneli, siparisler, { ilerlet: siparisiIlerlet, iptal: siparisiIptalEt });
  } catch (hata) {
    siparisPaneli.replaceChildren();
    durumGoster(panelDurum, "hata", hataMesajlari(hata));
  } finally {
    if (tetikleyen) {
      tetikleyen.disabled = false;
    }
  }
}

async function siparisiIlerlet(id, yeniDurum, buton) {
  buton.disabled = true;
  try {
    await siparisDurumuDegistir(id, yeniDurum);
    siparisleriYukle();
  } catch (hata) {
    buton.disabled = false;
    durumGoster(panelDurum, "hata", hataMesajlari(hata));
  }
}

async function siparisiIptalEt(id, buton) {
  if (!confirm(id + " numaralı sipariş iptal edilsin mi?")) {
    return;
  }
  buton.disabled = true;
  try {
    await siparisIptalEt(id);
    siparisleriYukle();
  } catch (hata) {
    buton.disabled = false;
    durumGoster(panelDurum, "hata", hataMesajlari(hata));
  }
}

function durumButonlariniGuncelle() {
  for (const buton of durumButonlari) {
    buton.classList.toggle("secili", buton.dataset.durum === seciliDurum);
  }
}

// ---------- Başlangıç ----------

export function yonetimiYukle() {
  urunVerileriniYenile();
  siparisleriYukle();
}

export function yonetimBaslat() {
  for (const kategori of KATEGORILER) {
    const secenek = eleman("option", "", kategori.ad);
    secenek.value = kategori.kod;
    urunKategori.append(secenek);
  }

  urunFormu.addEventListener("submit", urunuKaydet);
  vazgecButonu.addEventListener("click", () => {
    formuSifirla();
    durumGoster(urunFormDurum, null);
  });

  for (const buton of durumButonlari) {
    buton.addEventListener("click", () => {
      seciliDurum = buton.dataset.durum;
      durumButonlariniGuncelle();
      siparisleriYukle(buton);
    });
  }
  durumButonlariniGuncelle();

  yenileButonu.addEventListener("click", () => siparisleriYukle(yenileButonu));
}
