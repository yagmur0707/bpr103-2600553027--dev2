// Dosya okuma ve yazma işleri: veriler JSON dosyalarında saklanır.
import { readFile, writeFile } from "node:fs/promises";

const urunlerDosyasi = new URL("./urunler.json", import.meta.url);
const siparislerDosyasi = new URL("./siparisler.json", import.meta.url);

async function jsonOku(dosya) {
  const metin = await readFile(dosya, "utf8");
  return JSON.parse(metin);
}

async function jsonYaz(dosya, veri) {
  await writeFile(dosya, JSON.stringify(veri, null, 2) + "\n", "utf8");
}

export function urunleriOku() {
  return jsonOku(urunlerDosyasi);
}

export function urunleriYaz(urunler) {
  return jsonYaz(urunlerDosyasi, urunler);
}

export function siparisleriOku() {
  return jsonOku(siparislerDosyasi);
}

export function siparisleriYaz(siparisler) {
  return jsonYaz(siparislerDosyasi, siparisler);
}
