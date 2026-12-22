// Denetim fonksiyonları: istemciden gelen hiçbir veriye güvenilmez.

export const KATEGORILER = ["kahve", "soguk-icecek", "tatli", "atistirmalik"];
export const DURUMLAR = ["hazirlaniyor", "hazir", "teslim-edildi"];

function tamSayiAraliktaMi(deger, enAz, enFazla) {
  return Number.isInteger(deger) && deger >= enAz && deger <= enFazla;
}

// Ürün gövdesindeki bütün kuralları kontrol eder, bulunan bütün hataları döndürür.
export function urunDenetle(govde) {
  const hatalar = [];

  if (typeof govde.ad !== "string") {
    hatalar.push("Ürün adı metin olarak gönderilmeli.");
  } else {
    const kirpilmisAd = govde.ad.trim();
    if (kirpilmisAd.length < 2 || kirpilmisAd.length > 40) {
      hatalar.push("Ürün adı 2 ile 40 karakter arasında olmalı.");
    }
  }

  if (!KATEGORILER.includes(govde.kategori)) {
    hatalar.push("Kategori şunlardan biri olmalı: " + KATEGORILER.join(", ") + ".");
  }

  if (!tamSayiAraliktaMi(govde.fiyat, 1, 2000)) {
    hatalar.push("Fiyat 1 ile 2000 arasında bir tam sayı olmalı.");
  }

  if (typeof govde.aciklama !== "string") {
    hatalar.push("Açıklama metin olarak gönderilmeli.");
  } else if (govde.aciklama.length > 200) {
    hatalar.push("Açıklama en fazla 200 karakter olabilir.");
  }

  if (typeof govde.vejetaryen !== "boolean") {
    hatalar.push("Vejetaryen alanı true ya da false olmalı.");
  }

  if (typeof govde.stokta !== "boolean") {
    hatalar.push("Stokta alanı true ya da false olmalı.");
  }

  return hatalar;
}

// Sipariş gövdesini (masaNo ve kalemler) kontrol eder; hatalar hangi kalemde olduğunu söyler.
export function siparisDenetle(govde, urunler) {
  const hatalar = [];

  if (!tamSayiAraliktaMi(govde.masaNo, 1, 30)) {
    hatalar.push("Masa numarası 1 ile 30 arasında bir tam sayı olmalı.");
  }

  if (!Array.isArray(govde.kalemler) || govde.kalemler.length === 0) {
    hatalar.push("Sipariş en az bir kalem içeren bir liste olmalı.");
    return hatalar;
  }

  const gorulenUrunler = [];

  govde.kalemler.forEach((kalem, sira) => {
    const onEk = sira + 1 + ". kalem: ";

    if (typeof kalem !== "object" || kalem === null || Array.isArray(kalem)) {
      hatalar.push(onEk + "Kalem { urunId, adet } biçiminde bir nesne olmalı.");
      return;
    }

    const urun = urunler.find((u) => u.id === kalem.urunId);

    if (!Number.isInteger(kalem.urunId) || urun === undefined) {
      hatalar.push(onEk + "Böyle bir ürün yok.");
    } else if (!urun.stokta) {
      hatalar.push(onEk + "Bu ürün şu an stokta yok.");
    }

    if (gorulenUrunler.includes(kalem.urunId)) {
      hatalar.push(onEk + "Bu ürün siparişte birden fazla kalemde geçiyor.");
    }
    gorulenUrunler.push(kalem.urunId);

    if (!tamSayiAraliktaMi(kalem.adet, 1, 10)) {
      hatalar.push(onEk + "Adet 1 ile 10 arasında bir tam sayı olmalı.");
    }
  });

  return hatalar;
}

// Yol parametresindeki id'yi sayıya çevirir; geçersizse null döner.
export function idCevir(metin) {
  if (!/^\d+$/.test(metin)) {
    return null;
  }
  const id = Number(metin);
  return id >= 1 ? id : null;
}
