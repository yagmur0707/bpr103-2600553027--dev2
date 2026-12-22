// API adresi: "npm run dev" ile çalışırken yerel API, yayında (npm run build) Render adresi.
const RENDER_ADRESI = "https://bpr103-odev2-api-ogrencino.onrender.com";
const YEREL_ADRES = "http://localhost:3000";
export const API_ADRESI = import.meta.env.DEV ? YEREL_ADRES : RENDER_ADRESI;

// Döviz kurları için Frankfurter API (v1, anahtar istemez).
export const DOVIZ_ADRESI = "https://api.frankfurter.dev/v1/latest";

// denetim.js'deki KATEGORILER listesiyle birebir aynı; ad alanı ekranda gösterilir.
export const KATEGORILER = [
  { kod: "kahve", ad: "Kahve" },
  { kod: "soguk-icecek", ad: "Soğuk içecek" },
  { kod: "tatli", ad: "Tatlı" },
  { kod: "atistirmalik", ad: "Atıştırmalık" }
];

export const DURUM_ADLARI = {
  hazirlaniyor: "Hazırlanıyor",
  hazir: "Hazır",
  "teslim-edildi": "Teslim edildi"
};

// localStorage anahtarları: Ödev 1'in kayıtlarıyla karışmasın diye ön ekli.
export const ANAHTAR_SEPET = "odev2-sepet";
export const ANAHTAR_SEKME = "odev2-sekme";
export const ANAHTAR_SON_SIPARIS = "odev2-sonSiparis";

export const KIMLIK_SATIRI = "BPR103 Ödev 2 | Yağmur Kaya | 260053027";
