// Kendi API'mize giden bütün istekler bu dosyadan geçer.
import { API_ADRESI } from "./config.js";

// Tek yardımcı fonksiyon: 204'ü ayrıca ele alır, başarısız cevaplarda hata fırlatır.
// Ağ hatasında (sunucu kapalı, internet yok) fetch kendisi hata fırlatır; durumKodu olmayan hata ağ hatasıdır.
async function istekGonder(yol, ayarlar = {}) {
  const cevap = await fetch(API_ADRESI + yol, ayarlar);

  if (cevap.status === 204) {
    return null;
  }

  let veri;
  try {
    veri = await cevap.json();
  } catch {
    veri = { hata: "Sunucudan beklenmeyen bir cevap geldi (" + cevap.status + ")." };
  }

  if (!cevap.ok) {
    const hata = new Error(veri.hata);
    hata.durumKodu = cevap.status;
    hata.ayrintilar = veri.ayrintilar || [];
    throw hata;
  }

  return veri;
}

function jsonAyarlari(yontem, govde) {
  return {
    method: yontem,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(govde)
  };
}

// Sorgu parametrelerinden istek yolunu oluşturur; ekranda da bu yol gösterilir.
export function urunYolu(parametreler) {
  const sorgu = parametreler.toString();
  return sorgu === "" ? "/api/urunler" : "/api/urunler?" + sorgu;
}

export function urunleriGetir(parametreler = new URLSearchParams()) {
  return istekGonder(urunYolu(parametreler));
}

export function istatistikGetir() {
  return istekGonder("/api/urunler/istatistik");
}

export function urunEkle(urun) {
  return istekGonder("/api/urunler", jsonAyarlari("POST", urun));
}

export function urunGuncelle(id, urun) {
  return istekGonder("/api/urunler/" + id, jsonAyarlari("PUT", urun));
}

export function urunSil(id) {
  return istekGonder("/api/urunler/" + id, { method: "DELETE" });
}

export function siparisleriGetir(durum) {
  const parametreler = new URLSearchParams();
  if (durum) {
    parametreler.append("durum", durum);
  }
  const sorgu = parametreler.toString();
  return istekGonder(sorgu === "" ? "/api/siparisler" : "/api/siparisler?" + sorgu);
}

export function siparisGetir(id) {
  return istekGonder("/api/siparisler/" + id);
}

export function siparisGonder(siparis) {
  return istekGonder("/api/siparisler", jsonAyarlari("POST", siparis));
}

export function siparisDurumuDegistir(id, durum) {
  return istekGonder("/api/siparisler/" + id, jsonAyarlari("PUT", { durum }));
}

export function siparisIptalEt(id) {
  return istekGonder("/api/siparisler/" + id, { method: "DELETE" });
}
