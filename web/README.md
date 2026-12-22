# BPR 103 Ödev 2 – Kafe Sipariş Sistemi

- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: Yağmur Kaya
- Öğrenci No: 260053027
- Program: Bilgisayar Programcılığı

## Dalga Kafe – Sipariş Uygulaması

Dalga Kafe'nin masalardaki telefonlardan kullanılan sipariş uygulaması. Vite (Vanilla JavaScript) ile yazıldı; veriyi kendi Kafe API'mizden, döviz kurlarını Frankfurter API'sinden alır.

### Ekran görüntüleri

Kaynak arşivinde ekran görüntüleri bulunmuyordu.

### Özellikler

**Müşteri sekmesi**

- Ürünler ve döviz kurları sayfa açılınca `Promise.all` ile aynı anda istenir.
- Her ürün kartında ad, açıklama, kategori, vejetaryen etiketi ve TL, avro ve dolar fiyatı (ör. `85 TL · ≈ 1,54 € · ≈ 1,67 $`) yazar; kurun tarihi listenin üstünde gösterilir.
- Döviz isteği başarısız olursa menü yine görünür, fiyatlar yalnızca TL yazılır ve "Döviz kurları şu an alınamıyor." uyarısı çıkar.
- Stokta olmayan ürünler soluk görünür, üzerinde "Tükendi" yazar ve sepete ekleme butonu pasiftir.
- Kategori butonları, arama formu, "Yalnızca vejetaryen", "Yalnızca stokta olanlar" ve fiyata göre artan/azalan sıralama. Her seçim API'ye sorgu parametresi olarak gider; gönderilen istek yolu listenin üstünde yazar.
- Sepet `localStorage`'da saklanır; adet artırma, azaltma ve çıkarma vardır. Sepetteki toplam yalnızca bilgi amaçlıdır.
- Masa numarasıyla sipariş gönderme; başarılı olunca sunucunun hesapladığı sipariş gösterilir ve konfeti patlar, başarısız olunca sunucunun bütün hata mesajları liste halinde gösterilir.
- Sipariş takibi: son verilen siparişin numarası kendiliğinden yazılır, durum Türkçe ve renkli gösterilir.

**Yönetim sekmesi**

- İstatistik kartları: ürün sayısı, ortalama fiyat, stokta olmayan ürün sayısı ve kategorilere göre ürün sayıları.
- Ürün listesi ve ürün formu: ekleme (`POST`), düzenleme (`PUT`), onaylı silme (`DELETE`). Sunucunun denetim hataları formun üstünde liste halinde gösterilir.
- Sipariş paneli: en yeni sipariş en üstte, durum filtresi (Tümü / Hazırlanıyor / Hazır / Teslim edildi), durumu ilerletme, iptal ve yenileme.

**Genel**

- Seçili sekme `localStorage`'da saklanır, sayfa yeniden açılınca son sekme açılır.
- API'den veri gösteren her alan yükleniyor, hata, boş sonuç ve başarılı durumlarını gösterir.
- Önce mobil tasarım, iki kırılma noktası (40rem ve 64rem), Flexbox ve Grid.
- `localStorage` anahtarları: `odev2-sepet`, `odev2-sekme`, `odev2-sonSiparis`.

### Kullanılan teknolojiler

- HTML, CSS, JavaScript (ES modülleri)
- Vite (Vanilla JavaScript şablonu)
- `canvas-confetti` npm paketi: sayfaya bir `<canvas>` ekleyip konfeti animasyonu çizer. Sipariş başarıyla gönderilince `confetti()` fonksiyonu çağrılır.

### Dış API: Frankfurter

- Belgeler: https://frankfurter.dev
- Kullanılan uç nokta (v1): `https://api.frankfurter.dev/v1/latest?base=TRY&symbols=EUR,USD`
- Cevaptaki `rates.EUR` ve `rates.USD` değerleri 1 TL'nin karşılığıdır; `date` alanı kurun tarihidir. API anahtarı istemez.

### Dosyalar

| Dosya | Görevi |
| --- | --- |
| `src/config.js` | API adresi, kategori listesi, `localStorage` anahtarları |
| `src/api.js` | Kendi API'mize giden bütün istekler (tek yardımcı fonksiyon: `istekGonder`) |
| `src/doviz.js` | Frankfurter isteği |
| `src/ekran.js` | Sayfaya çizen fonksiyonlar |
| `src/musteri.js` | Müşteri sekmesinin olayları |
| `src/yonetim.js` | Yönetim sekmesinin olayları |
| `src/main.js` | Giriş: stil, sekmeler |
| `src/style.css` | Stiller |

### Kendi bilgisayarında çalıştırma

Bu komutları `web` klasöründe çalıştırın:

```bash
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır. `npm run dev` ile çalışırken uygulama `http://localhost:3000` adresindeki yerel API'yi kullanır; bu yüzden API de proje kökünde `npm run dev` ile çalışıyor olmalı. Yayın için:

```bash
npm run build
```

Bu komut proje kökündeki `docs` klasörünü üretir. GitHub Pages kullanıldığında `main` dalının `/docs` klasörü seçilebilir. Yayından önce `src/config.js` içindeki örnek API adresini kendi API adresinizle değiştirin ve yeniden derleyin.

### Bilinen sınırlar

API bir barındırma hizmetinde yayınlandığında, servisin uyku ve disk kalıcılığı koşulları sağlayıcıya bağlıdır. Kalıcı olmayan bir diskte sunucu yeniden başlatıldığında `urunler.json` ve `siparisler.json` üzerindeki değişiklikler kaybolabilir. Kalıcı veri gereken uygulamalarda bir veritabanı kullanılabilir.
