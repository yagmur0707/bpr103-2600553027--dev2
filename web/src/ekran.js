// Sayfaya çizen fonksiyonlar. Kullanıcıdan ya da API'den gelen metinler yalnızca textContent ile konur.
import { KATEGORILER, DURUM_ADLARI } from "./config.js";

export function eleman(etiket, sinif, metin) {
  const yeni = document.createElement(etiket);
  if (sinif) {
    yeni.className = sinif;
  }
  if (metin !== undefined) {
    yeni.textContent = metin;
  }
  return yeni;
}

function buton(metin, sinif) {
  const yeni = eleman("button", sinif, metin);
  yeni.type = "button";
  return yeni;
}

export function kategoriAdi(kod) {
  const kategori = KATEGORILER.find((k) => k.kod === kod);
  return kategori ? kategori.ad : kod;
}

// Yakalanan hatayı kullanıcıya gösterilecek mesaj listesine çevirir.
export function hataMesajlari(hata) {
  if (hata.durumKodu === undefined) {
    return ["Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin."];
  }
  return [hata.message, ...hata.ayrintilar];
}

// Bir alanın durum kutusunu gösterir: "yukleniyor", "hata", "bos", "basari" ya da gizli (null).
export function durumGoster(kutu, tur, mesajlar) {
  kutu.replaceChildren();
  kutu.className = "durum-kutusu";
  if (tur === null) {
    kutu.hidden = true;
    return;
  }
  kutu.hidden = false;
  kutu.classList.add("durum-" + tur);

  const liste = Array.isArray(mesajlar) ? mesajlar : [mesajlar];
  if (liste.length === 1) {
    kutu.append(eleman("p", "", liste[0]));
  } else {
    kutu.append(eleman("p", "", liste[0]));
    const ul = eleman("ul");
    for (const mesaj of liste.slice(1)) {
      ul.append(eleman("li", "", mesaj));
    }
    kutu.append(ul);
  }
}

function paraMetni(sayi) {
  return sayi.toFixed(2).replace(".", ",");
}

export function fiyatMetni(fiyat, kurlar) {
  if (kurlar === null) {
    return fiyat + " TL";
  }
  return fiyat + " TL · ≈ " + paraMetni(fiyat * kurlar.euro) + " € · ≈ " + paraMetni(fiyat * kurlar.dolar) + " $";
}

export function durumRozeti(durum) {
  return eleman("span", "rozet durum-" + durum, DURUM_ADLARI[durum] || durum);
}

// ---------- Müşteri: menü ----------

export function urunKartlariniCiz(liste, urunler, kurlar, sepeteEkle) {
  liste.replaceChildren();
  for (const urun of urunler) {
    const kart = eleman("li", "urun-karti");
    if (!urun.stokta) {
      kart.classList.add("tukendi");
    }

    const ust = eleman("div", "kart-ust");
    ust.append(eleman("span", "etiket", kategoriAdi(urun.kategori)));
    if (urun.vejetaryen) {
      ust.append(eleman("span", "etiket etiket-yesil", "Vejetaryen"));
    }
    if (!urun.stokta) {
      ust.append(eleman("span", "etiket etiket-tukendi", "Tükendi"));
    }

    const ekle = buton("Sepete ekle", "buton");
    ekle.disabled = !urun.stokta;
    ekle.addEventListener("click", () => sepeteEkle(urun.id));

    kart.append(
      ust,
      eleman("h3", "", urun.ad),
      eleman("p", "aciklama", urun.aciklama),
      eleman("p", "fiyat", fiyatMetni(urun.fiyat, kurlar)),
      ekle
    );
    liste.append(kart);
  }
}

// ---------- Müşteri: sepet ----------

export function sepetiCiz(liste, toplamYazisi, sepet, tumUrunler, islemler) {
  liste.replaceChildren();
  let toplam = 0;

  if (sepet.length === 0) {
    liste.append(eleman("li", "bos-sepet", "Sepetiniz boş."));
  }

  for (const kalem of sepet) {
    // Ürün adı ve fiyatı, filtresiz istenen ürün listesinden id ile bulunur.
    const urun = tumUrunler === null ? undefined : tumUrunler.find((u) => u.id === kalem.urunId);
    const satir = eleman("li", "sepet-satiri");

    if (urun === undefined) {
      const yazi = tumUrunler === null ? "Ürün #" + kalem.urunId : "Bu ürün artık menüde yok";
      satir.append(eleman("span", "sepet-ad", yazi));
    } else {
      toplam += urun.fiyat * kalem.adet;
      satir.append(
        eleman("span", "sepet-ad", urun.ad),
        eleman("span", "sepet-tutar", urun.fiyat * kalem.adet + " TL")
      );
    }

    const kontroller = eleman("div", "sepet-kontrolleri");
    const azalt = buton("−", "kucuk-buton");
    azalt.setAttribute("aria-label", "Adedi azalt");
    azalt.addEventListener("click", () => islemler.azalt(kalem.urunId));

    const artir = buton("+", "kucuk-buton");
    artir.setAttribute("aria-label", "Adedi artır");
    artir.disabled = kalem.adet >= 10;
    artir.addEventListener("click", () => islemler.artir(kalem.urunId));

    const cikar = buton("Çıkar", "kucuk-buton buton-tehlike");
    cikar.addEventListener("click", () => islemler.cikar(kalem.urunId));

    kontroller.append(azalt, eleman("span", "adet", String(kalem.adet)), artir, cikar);
    satir.append(kontroller);
    liste.append(satir);
  }

  toplamYazisi.textContent = "Toplam: " + toplam + " TL";
}

// ---------- Sipariş özeti (onay ve takip) ----------

export function siparisOzetiCiz(kutu, siparis, baslik) {
  kutu.replaceChildren();
  kutu.hidden = false;
  kutu.className = "siparis-ozeti";

  const ust = eleman("div", "siparis-ust");
  ust.append(eleman("strong", "", baslik), durumRozeti(siparis.durum));

  const bilgi = eleman("p", "kucuk-yazi",
    "Sipariş no: " + siparis.id + " · Masa " + siparis.masaNo + " · " + saatMetni(siparis.olusturmaTarihi));

  const kalemler = eleman("ul", "kalem-listesi");
  for (const kalem of siparis.kalemler) {
    kalemler.append(eleman("li", "", kalem.adet + " × " + kalem.ad + " (" + kalem.birimFiyat + " TL) = " + kalem.araToplam + " TL"));
  }

  kutu.append(ust, bilgi, kalemler, eleman("p", "siparis-toplam", "Toplam: " + siparis.toplam + " TL"));
}

export function saatMetni(isoTarih) {
  return new Date(isoTarih).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// ---------- Yönetim ----------

export function istatistikleriCiz(kutu, istatistik) {
  kutu.replaceChildren();

  const kart = (baslik, deger) => {
    const yeni = eleman("div", "istatistik-karti");
    yeni.append(eleman("span", "istatistik-deger", String(deger)), eleman("span", "istatistik-baslik", baslik));
    return yeni;
  };

  kutu.append(
    kart("Ürün sayısı", istatistik.urunSayisi),
    kart("Ortalama fiyat", istatistik.ortalamaFiyat + " TL"),
    kart("Stokta olmayan", istatistik.stoktaOlmayan)
  );
  for (const kategori of KATEGORILER) {
    kutu.append(kart(kategori.ad, istatistik.kategoriler[kategori.kod] ?? 0));
  }
}

export function yonetimListesiniCiz(govde, urunler, islemler) {
  govde.replaceChildren();
  for (const urun of urunler) {
    const satir = eleman("tr");
    const stok = eleman("td");
    stok.append(eleman("span", urun.stokta ? "rozet stokta" : "rozet stokta-yok", urun.stokta ? "Stokta" : "Tükendi"));

    const duzenle = buton("Düzenle", "kucuk-buton");
    duzenle.addEventListener("click", () => islemler.duzenle(urun));
    const sil = buton("Sil", "kucuk-buton buton-tehlike");
    sil.addEventListener("click", () => islemler.sil(urun, sil));

    const islemHucresi = eleman("td", "islem-hucresi");
    islemHucresi.append(duzenle, sil);

    satir.append(
      eleman("td", "", urun.ad),
      eleman("td", "", kategoriAdi(urun.kategori)),
      eleman("td", "", urun.fiyat + " TL"),
      stok,
      islemHucresi
    );
    govde.append(satir);
  }
}

export function siparisPaneliniCiz(liste, siparisler, islemler) {
  liste.replaceChildren();
  for (const siparis of siparisler) {
    const kart = eleman("li", "panel-siparis");

    const ust = eleman("div", "siparis-ust");
    ust.append(eleman("strong", "", "#" + siparis.id + " · Masa " + siparis.masaNo), durumRozeti(siparis.durum));

    const kalemler = eleman("ul", "kalem-listesi");
    for (const kalem of siparis.kalemler) {
      kalemler.append(eleman("li", "", kalem.adet + " × " + kalem.ad + " = " + kalem.araToplam + " TL"));
    }

    const alt = eleman("div", "panel-alt");
    alt.append(eleman("span", "kucuk-yazi", saatMetni(siparis.olusturmaTarihi) + " · Toplam: " + siparis.toplam + " TL"));

    const butonlar = eleman("div", "panel-butonlar");
    if (siparis.durum === "hazirlaniyor") {
      const hazir = buton("Hazır", "kucuk-buton");
      hazir.addEventListener("click", () => islemler.ilerlet(siparis.id, "hazir", hazir));
      const iptal = buton("İptal et", "kucuk-buton buton-tehlike");
      iptal.addEventListener("click", () => islemler.iptal(siparis.id, iptal));
      butonlar.append(hazir, iptal);
    } else if (siparis.durum === "hazir") {
      const teslim = buton("Teslim edildi", "kucuk-buton");
      teslim.addEventListener("click", () => islemler.ilerlet(siparis.id, "teslim-edildi", teslim));
      butonlar.append(teslim);
    }
    alt.append(butonlar);

    kart.append(ust, kalemler, alt);
    liste.append(kart);
  }
}
