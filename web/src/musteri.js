// Müşteri sekmesinin olayları: menü, filtreler, sepet, sipariş ve sipariş takibi.
import confetti from "canvas-confetti";
import { KATEGORILER, ANAHTAR_SEPET, ANAHTAR_SON_SIPARIS } from "./config.js";
import { urunleriGetir, urunYolu, siparisGonder, siparisGetir } from "./api.js";
import { kurlariGetir } from "./doviz.js";
import {
  eleman,
  durumGoster,
  hataMesajlari,
  urunKartlariniCiz,
  sepetiCiz,
  siparisOzetiCiz
} from "./ekran.js";

const kategoriKutusu = document.querySelector("#kategori-butonlari");
const aramaFormu = document.querySelector("#arama-formu");
const aramaKutusu = document.querySelector("#arama-kutusu");
const araButonu = document.querySelector("#ara-butonu");
const vejetaryenKutusu = document.querySelector("#vejetaryen-kutusu");
const stoktaKutusu = document.querySelector("#stokta-kutusu");
const siralamaButonlari = document.querySelectorAll("[data-sirala]");
const istekYolu = document.querySelector("#istek-yolu");
const kurBilgisi = document.querySelector("#kur-bilgisi");
const menuDurum = document.querySelector("#menu-durum");
const urunListesi = document.querySelector("#urun-listesi");

const sepetListesi = document.querySelector("#sepet-listesi");
const sepetToplam = document.querySelector("#sepet-toplam");
const siparisFormu = document.querySelector("#siparis-formu");
const masaNo = document.querySelector("#masa-no");
const siparisButonu = document.querySelector("#siparis-butonu");
const siparisDurum = document.querySelector("#siparis-durum");
const siparisSonuc = document.querySelector("#siparis-sonuc");

const takipFormu = document.querySelector("#takip-formu");
const takipNo = document.querySelector("#takip-no");
const takipButonu = document.querySelector("#takip-butonu");
const takipDurum = document.querySelector("#takip-durum");
const takipSonuc = document.querySelector("#takip-sonuc");

// Seçili filtreler; boş olanlar adrese hiç eklenmez.
const secimler = {
  kategori: "",
  ara: "",
  vejetaryen: false,
  stokta: false,
  sirala: ""
};

let tumUrunler = null; // filtresiz ürün listesi (sepette ad ve fiyatı bulmak için)
let kurlar = null;
let sepet = sepetiOku();

// ---------- Yardımcılar ----------

function sepetiOku() {
  const kayit = localStorage.getItem(ANAHTAR_SEPET);
  if (kayit === null) {
    return [];
  }
  try {
    const liste = JSON.parse(kayit);
    return Array.isArray(liste) ? liste : [];
  } catch {
    return [];
  }
}

function sepetiKaydet() {
  localStorage.setItem(ANAHTAR_SEPET, JSON.stringify(sepet));
}

function parametreleriOlustur() {
  const parametreler = new URLSearchParams();
  if (secimler.kategori) {
    parametreler.append("kategori", secimler.kategori);
  }
  if (secimler.ara) {
    parametreler.append("ara", secimler.ara);
  }
  if (secimler.vejetaryen) {
    parametreler.append("vejetaryen", "true");
  }
  if (secimler.stokta) {
    parametreler.append("stokta", "true");
  }
  if (secimler.sirala) {
    parametreler.append("sirala", secimler.sirala);
  }
  return parametreler;
}

function seciliButonlariGuncelle() {
  for (const buton of kategoriKutusu.querySelectorAll("button")) {
    buton.classList.toggle("secili", buton.dataset.kategori === secimler.kategori);
  }
  for (const buton of siralamaButonlari) {
    buton.classList.toggle("secili", buton.dataset.sirala === secimler.sirala);
  }
}

function kurBilgisiniYaz() {
  kurBilgisi.classList.toggle("uyari", kurlar === null);
  if (kurlar === null) {
    kurBilgisi.textContent = "Döviz kurları şu an alınamıyor.";
  } else {
    const tarih = new Date(kurlar.tarih).toLocaleDateString("tr-TR");
    kurBilgisi.textContent = "Döviz kurları " + tarih + " tarihlidir (Frankfurter).";
  }
}

function menuyuGoster(urunler) {
  if (urunler.length === 0) {
    urunListesi.replaceChildren();
    durumGoster(menuDurum, "bos", "Aradığınız özelliklerde ürün bulunamadı.");
    return;
  }
  durumGoster(menuDurum, null);
  urunKartlariniCiz(urunListesi, urunler, kurlar, sepeteEkle);
}

function menuHatasiGoster(hata) {
  urunListesi.replaceChildren();
  durumGoster(menuDurum, "hata", hataMesajlari(hata));
}

// ---------- Menü istekleri ----------

// Sayfa açılınca ürünler ve döviz kurları aynı anda istenir.
async function ilkYukleme() {
  const parametreler = parametreleriOlustur();
  istekYolu.textContent = "İstek: " + urunYolu(parametreler);
  durumGoster(menuDurum, "yukleniyor", "Yükleniyor...");

  try {
    const [urunler, gelenKurlar] = await Promise.all([urunleriGetir(parametreler), kurlariGetir()]);
    tumUrunler = urunler;
    kurlar = gelenKurlar;
    kurBilgisiniYaz();
    menuyuGoster(urunler);
  } catch (hata) {
    menuHatasiGoster(hata);
  }
  sepetiYenidenCiz();
}

// Bir filtre değişince API'ye yeni istek gider; isteği başlatan eleman istek bitene kadar pasif olur.
async function filtreleriUygula(tetikleyen) {
  const parametreler = parametreleriOlustur();
  istekYolu.textContent = "İstek: " + urunYolu(parametreler);
  durumGoster(menuDurum, "yukleniyor", "Yükleniyor...");
  tetikleyen.disabled = true;

  try {
    const urunler = await urunleriGetir(parametreler);
    menuyuGoster(urunler);
  } catch (hata) {
    menuHatasiGoster(hata);
  } finally {
    tetikleyen.disabled = false;
  }
}

// Müşteri sekmesine dönülünce menü ve sepetteki ürün bilgileri tazelenir.
export async function menuyuYenile() {
  const parametreler = parametreleriOlustur();
  istekYolu.textContent = "İstek: " + urunYolu(parametreler);
  durumGoster(menuDurum, "yukleniyor", "Yükleniyor...");

  try {
    const filtresiz = parametreler.toString() === "";
    const [tumListe, filtreliListe] = await Promise.all([
      urunleriGetir(),
      filtresiz ? null : urunleriGetir(parametreler)
    ]);
    tumUrunler = tumListe;
    menuyuGoster(filtresiz ? tumListe : filtreliListe);
  } catch (hata) {
    menuHatasiGoster(hata);
  }
  sepetiYenidenCiz();
}

// ---------- Sepet ----------

function sepetiYenidenCiz() {
  sepetiCiz(sepetListesi, sepetToplam, sepet, tumUrunler, {
    artir: (urunId) => adetDegistir(urunId, 1),
    azalt: (urunId) => adetDegistir(urunId, -1),
    cikar: sepettenCikar
  });
}

function sepeteEkle(urunId) {
  const kalem = sepet.find((k) => k.urunId === urunId);
  if (kalem === undefined) {
    sepet = [...sepet, { urunId, adet: 1 }];
  } else if (kalem.adet < 10) {
    sepet = sepet.map((k) => (k.urunId === urunId ? { urunId, adet: k.adet + 1 } : k));
  }
  sepetiKaydet();
  sepetiYenidenCiz();
}

function adetDegistir(urunId, fark) {
  sepet = sepet
    .map((k) => (k.urunId === urunId ? { urunId, adet: Math.min(10, k.adet + fark) } : k))
    .filter((k) => k.adet > 0);
  sepetiKaydet();
  sepetiYenidenCiz();
}

function sepettenCikar(urunId) {
  sepet = sepet.filter((k) => k.urunId !== urunId);
  sepetiKaydet();
  sepetiYenidenCiz();
}

// ---------- Sipariş ----------

async function siparisiGonder(olay) {
  olay.preventDefault();

  // Yalnızca masa numarası ve { urunId, adet } gönderilir; fiyat ve toplamı sunucu hesaplar.
  const siparis = {
    masaNo: Number(masaNo.value),
    kalemler: sepet.map((k) => ({ urunId: Number(k.urunId), adet: Number(k.adet) }))
  };

  siparisSonuc.hidden = true;
  durumGoster(siparisDurum, "yukleniyor", "Yükleniyor...");
  siparisButonu.disabled = true;

  try {
    const yeniSiparis = await siparisGonder(siparis);
    durumGoster(siparisDurum, null);
    siparisOzetiCiz(siparisSonuc, yeniSiparis, "Siparişiniz alındı!");

    sepet = [];
    sepetiKaydet();
    sepetiYenidenCiz();
    siparisFormu.reset();

    localStorage.setItem(ANAHTAR_SON_SIPARIS, String(yeniSiparis.id));
    takipNo.value = yeniSiparis.id;
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.7 } });
  } catch (hata) {
    durumGoster(siparisDurum, "hata", hataMesajlari(hata));
  } finally {
    siparisButonu.disabled = false;
  }
}

// ---------- Sipariş takibi ----------

async function siparisiSorgula(olay) {
  olay.preventDefault();

  takipSonuc.hidden = true;
  durumGoster(takipDurum, "yukleniyor", "Yükleniyor...");
  takipButonu.disabled = true;

  try {
    const siparis = await siparisGetir(takipNo.value.trim());
    durumGoster(takipDurum, null);
    siparisOzetiCiz(takipSonuc, siparis, "Sipariş #" + siparis.id);
  } catch (hata) {
    durumGoster(takipDurum, "hata", hataMesajlari(hata));
  } finally {
    takipButonu.disabled = false;
  }
}

// ---------- Başlangıç ----------

function kategoriButonlariniOlustur() {
  const secenekler = [{ kod: "", ad: "Tümü" }, ...KATEGORILER];
  for (const kategori of secenekler) {
    const buton = eleman("button", "filtre-butonu", kategori.ad);
    buton.type = "button";
    buton.dataset.kategori = kategori.kod;
    buton.addEventListener("click", () => {
      secimler.kategori = kategori.kod;
      seciliButonlariGuncelle();
      filtreleriUygula(buton);
    });
    kategoriKutusu.append(buton);
  }
}

export function musteriBaslat() {
  kategoriButonlariniOlustur();
  seciliButonlariGuncelle();

  aramaFormu.addEventListener("submit", (olay) => {
    olay.preventDefault();
    secimler.ara = aramaKutusu.value.trim();
    filtreleriUygula(araButonu);
  });

  vejetaryenKutusu.addEventListener("change", () => {
    secimler.vejetaryen = vejetaryenKutusu.checked;
    filtreleriUygula(vejetaryenKutusu);
  });

  stoktaKutusu.addEventListener("change", () => {
    secimler.stokta = stoktaKutusu.checked;
    filtreleriUygula(stoktaKutusu);
  });

  for (const buton of siralamaButonlari) {
    buton.addEventListener("click", () => {
      // Seçili sıralamaya yeniden basılırsa sıralama kaldırılır.
      secimler.sirala = secimler.sirala === buton.dataset.sirala ? "" : buton.dataset.sirala;
      seciliButonlariGuncelle();
      filtreleriUygula(buton);
    });
  }

  siparisFormu.addEventListener("submit", siparisiGonder);
  takipFormu.addEventListener("submit", siparisiSorgula);

  const sonSiparis = localStorage.getItem(ANAHTAR_SON_SIPARIS);
  if (sonSiparis !== null) {
    takipNo.value = sonSiparis;
  }

  sepetiYenidenCiz();
  ilkYukleme();
}
