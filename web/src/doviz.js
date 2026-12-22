// Frankfurter API'sinden Türk lirası tabanlı EUR ve USD kurlarını alır.
import { DOVIZ_ADRESI } from "./config.js";

async function jsonGetir(adres) {
  const cevap = await fetch(adres);
  if (!cevap.ok) {
    throw new Error("Döviz isteği başarısız: " + cevap.status);
  }
  return cevap.json();
}

// Hata olursa kendisi yakalar ve null döndürür; böylece menü döviz olmadan da gösterilir.
export async function kurlariGetir() {
  const parametreler = new URLSearchParams({ base: "TRY", symbols: "EUR,USD" });
  try {
    const veri = await jsonGetir(DOVIZ_ADRESI + "?" + parametreler.toString());
    return { tarih: veri.date, euro: veri.rates.EUR, dolar: veri.rates.USD };
  } catch {
    return null;
  }
}
