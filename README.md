# Dalga Kafe – Kafe Sipariş Sistemi

**Ders:** BPR103 Web Tasarımı ve Kodlama  
**Ödev:** 2  
**Öğrenci:** Yağmur Kaya – 260053027  
**Program:** Bilgisayar Programcılığı

Dalga Kafe; müşterilerin menüyü inceleyip sipariş verebildiği, yönetimin ise ürünleri ve siparişleri takip edebildiği bir web uygulamasıdır. Ürün ve sipariş verileri Node.js API'si tarafından JSON dosyalarında saklanır.

## Özellikler

- Ürünleri kategoriye, ada, stok durumuna ve vejetaryen seçeneğine göre filtreleme; fiyata göre sıralama.
- Sepete ürün ekleme, masa numarasıyla sipariş verme ve sipariş takibi.
- Yönetim ekranında ürün ekleme, düzenleme ve silme; sipariş durumunu güncelleme.
- Ürün istatistikleri ve döviz servisine erişilebildiğinde yaklaşık döviz fiyatları.

## Kullanılan teknolojiler

HTML, CSS, JavaScript, Vite, Node.js ve Express kullanılmıştır. Ön yüzde `canvas-confetti`, sunucu tarafında CORS paketi bulunur. Döviz bilgileri Frankfurter API'sinden alınır.

## Dosyalar

| Dosya veya klasör | Açıklama |
| --- | --- |
| `web/index.html` | Sayfanın HTML yapısı |
| `web/src/style.css` | Görünüm ve yerleşim stilleri |
| `web/src/main.js` | Ön yüz giriş noktası ve sekmeler |
| `web/src/musteri.js`, `yonetim.js` | Müşteri ve yönetim ekranlarının işlemleri |
| `web/src/api.js`, `config.js`, `doviz.js`, `ekran.js` | API istekleri, ayarlar ve ekran yardımcıları |
| `api/server.js` | API sunucusu ve yolları |
| `api/denetim.js`, `depo.js` | Veri doğrulama ve JSON dosyası işlemleri |
| `api/urunler.json`, `siparisler.json` | Ürünler ve siparişler |
| `docs/` | GitHub Pages için ön yüzün derlenmiş dosyaları |
| `package.json` | API bağımlılıkları ve çalıştırma komutları; `web/` içinde ön yüze ait ayrı bir dosya bulunur |

## Bilgisayarda çalıştırma

Node.js 24 ve npm kullanılması önerilir. ZIP'i çıkarıp proje klasöründe iki ayrı terminal açın.

**1. API:** Birinci terminalde proje kökünde:

```bash
npm install
npm run dev
```

API varsayılan olarak `http://localhost:3000` adresinde açılır.

**2. Web:** İkinci terminalde proje kökünden:

```bash
cd web
npm install
npm run dev
```

Terminalin verdiği adresi tarayıcıda açın; varsayılan adres `http://localhost:5173` olur. Web uygulaması yerel API'yi kullandığı için iki terminali de açık tutun. Sayfayı HTML dosyasına çift tıklamak yerine Vite ile başlatın.

## GitHub'a yükleme ve yayın

ZIP'i çıkarın ve **içindeki** dosya ve klasörleri deponun ana dizinine yükleyin. `README.md` dosyası ana dizinde olduğu için depo sayfasında görüntülenir.

Uygulamayı GitHub Pages üzerinden kullanmak için:

1. API'yi Node.js çalıştırabilen bir sunucuda yayınlayın ve adresini alın. GitHub Pages yalnızca ön yüz dosyalarını sunar.
2. `web/src/config.js` içindeki `RENDER_ADRESI` değerini kendi API adresinizle değiştirin. Arşivden gelen adres bir örnek değerdir.
3. `api/server.js` içindeki `IZINLI_KOKENLER` listesine GitHub Pages kaynağınızı ekleyin. Örneğin kullanıcı adınız `yagmur0707` ise kaynak `https://yagmur0707.github.io` biçimindedir.
4. `web` klasöründe `npm install` ve ardından `npm run build` çalıştırın. Yeni derleme proje kökündeki `docs/` klasörüne yazılır.
5. Güncellenen dosyaları GitHub'a yükleyin. Depo ayarlarında **Pages → Deploy from a branch → main → /docs** seçimini yapın.

API adresi ve CORS ayarları tamamlanmadan yayınlanan sayfa ürünleri sunucudan alamaz. JSON verilerinin kalıcılığı, API'nin çalıştığı sunucunun disk özelliklerine bağlıdır.

API uç noktaları için [API açıklamasına](api/README.md), ön yüz özellikleri için [web açıklamasına](web/README.md) bakın. Kaynak arşivinde ekran görüntüleri bulunmuyordu.
