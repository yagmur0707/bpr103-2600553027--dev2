// Giriş noktası: stil, sekmeler ve iki sekmenin başlatılması.
import "./style.css";
import { ANAHTAR_SEKME, KIMLIK_SATIRI } from "./config.js";
import { musteriBaslat, menuyuYenile } from "./musteri.js";
import { yonetimBaslat, yonetimiYukle } from "./yonetim.js";

console.log(KIMLIK_SATIRI);

const sekmeButonlari = document.querySelectorAll(".sekme-butonu");
const bolumler = document.querySelectorAll(".sekme-bolumu");

function sekmeyiGoster(sekme) {
  for (const bolum of bolumler) {
    bolum.classList.toggle("gizli", bolum.id !== sekme);
  }
  for (const buton of sekmeButonlari) {
    const secili = buton.dataset.sekme === sekme;
    buton.classList.toggle("secili", secili);
    buton.setAttribute("aria-pressed", String(secili));
  }
  localStorage.setItem(ANAHTAR_SEKME, sekme);
}

for (const buton of sekmeButonlari) {
  buton.addEventListener("click", () => {
    const sekme = buton.dataset.sekme;
    sekmeyiGoster(sekme);
    if (sekme === "yonetim") {
      yonetimiYukle();
    } else {
      menuyuYenile();
    }
  });
}

musteriBaslat();
yonetimBaslat();

const kayitliSekme = localStorage.getItem(ANAHTAR_SEKME) === "yonetim" ? "yonetim" : "musteri";
sekmeyiGoster(kayitliSekme);
if (kayitliSekme === "yonetim") {
  yonetimiYukle();
}
