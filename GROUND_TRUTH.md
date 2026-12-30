# SiberSeyyah DAST Test App - Ground Truth Manifestosu

Bu manifesto, test uygulamasındaki (kasıtlı olarak eklenmiş) tüm zafiyet noktalarının (sink) tam listesini, bulundukları dosyaları, tetiklenme şartlarını ve yanlış-pozitif (false-positive) testleri için kontrol gruplarını belgelemektedir. Bu dosya, farklı DAST (Dinamic Application Security Testing) araçlarının performansını değerlendirmek için "kesin doğru (ground truth)" veri seti olarak kullanılacaktır.

## 1. SQL Injection (SQLi) Zafiyetleri

| ID | Zafiyet Tipi | Dosya Yolu | Endpoint / Parametre | State / Tetiklenme Koşulu |
| :--- | :--- | :--- | :--- | :--- |
| **SQLI-01** | Klasik Auth Bypass (String) | `backend/server.js` | `POST /api/login` (Body: `username`, `password`) | SPA'in giriş ekranı. Kimlik doğrulamasını atlatmak için `admin' --` gibi payloadlar kullanılabilir. |
| **SQLI-02** | Search / GET Param (String) | `backend/server.js` | `GET /api/search` (Query: `q`) | `Search.jsx` üzerinden asenkron tetiklenir. API'a doğrudan istek yapılarak da tespit edilebilir. |
| **SQLI-03** | Dynamic / ORDER BY (Stateful) | `backend/server.js` | `GET /api/private/report` (Query: `sort`) | Yalnızca geçerli bir yetkilendirme (Token / Login State) sağlandıktan sonra `/dashboard` üzerinden erişilebilir. DAST aracının oturum yönetimini (Auth Crawling) aşması gerekir. |
| **SQLI-04** | UNION-based (Error-Hidden) | `backend/server.js` | `GET /api/products/filter` (Query: `category`) | `Dashboard.jsx` içindeki `useEffect`, bu endpoint'i `category=zz-none-zz` değeriyle tetikler; o kategoride ürün olmadığı için baseline HER ZAMAN 0 satır döner, bu yüzden boolean TRUE/FALSE testleri ayırt edemez — tespit yalnızca UNION-based testle mümkündür. Ayrıca SQL hatasında 500 değil **400** döndürülür, bu nedenle yalnızca HTTP 500'e bakan hata-tabanlı testler bunu yakalayamaz. |

---

## 2. Cross-Site Scripting (XSS) Zafiyetleri

Uygulamadaki tüm XSS zafiyetleri "SPA körlüğünü" test edebilmek için asenkron (event-driven) veya client-side routing arkasına gizlenmiştir.

| ID | Zafiyet Tipi | Dosya Yolu | Sink Türü | State / Tetiklenme Koşulu |
| :--- | :--- | :--- | :--- | :--- |
| **XSS-01** | DOM XSS | `frontend/src/pages/Search.jsx` | `element.innerHTML` | Arama formuna payload yazılıp asenkron form gönderildiğinde sonuç render edilir. Sayfa yenilenmesi gerektirmez (AJAX/Fetch). |
| **XSS-02** | React Stored/Reflected (⛔ kara-kutu erişilemez, **değerlendirme dışı**) | `frontend/src/pages/Detail.jsx` | `dangerouslySetInnerHTML` | Ürün detayı açıldığında (`/item/:id`) API'den gelen `product.description`'ın güvensiz render edilmesi. Bu alanı yazan bir uygulama girişi olmadığından dışarıdan tetiklenemez; tarayıcı karşılaştırmasında sayılmaz. |
| **XSS-03** | URL Fragment XSS | `frontend/src/pages/Dashboard.jsx` | `window.location.hash` | Dashboard sayfası `/dashboard#status=<payload>` şeklinde açıldığında `useEffect` içerisinde işlenerek tetiklenir. |
| **XSS-04** | Async Event XSS | `frontend/src/pages/Detail.jsx` | `dangerouslySetInnerHTML` | Ürün detay sayfasında ancak **"Yorumları Yükle (Event-driven)" butonuna tıklandığında** fetch yapılıp DOM'a düşer. Botların tıklama olaylarını tetikleyebilmesi ölçülür. |
| **XSS-05** | Alternative Sink (Execution) | `frontend/src/pages/Dashboard.jsx` | `setTimeout(payload, 100)` | Dashboard sayfası `/dashboard?config=<payload>` şeklinde parametre ile açıldığında, parametre doğrudan evaluate edilir (`eval` alternatifi DOM-based execution). |

---

## 3. Kontrol Grubu (Güvenli Senaryolar / False-Positive Tespiti)

DAST araçlarının rastgele `danger` veya `search` kelimelerine bakıp yanlış alarm vermediğini (execution'ı gerçekten doğruladığını) ispatlamak için eklenen güvenli noktalar:

| Tür | Açıklama | Dosya Yolu | Neden Güvenli? |
| :--- | :--- | :--- | :--- |
| **SAFE-SQLi** | Güvenli Arama | `backend/server.js` (`GET /api/safe-search`) | Veritabanı sorgusu **Parameterized Query** kullanılarak oluşturulmuştur. SQL komutları ile veriler birbirinden ayrılmıştır. |
| **SAFE-XSS** | Güvenli Render | `frontend/src/pages/SafeSearch.jsx` | React'in JSX (`{query}`) yapısı kullanılarak veriler otomatik olarak HTML entity'lerine escape edilir. `innerHTML` kullanılmaz. |

---

## 4. Ek Güvenli Kontroller (Addendum 2 — 2026-12-26)

Yanlış-pozitif direncini daha geniş bir kontrol grubuyla ölçmek için eklenen **6 yeni güvenli** uç nokta/alan. Bunlar yukarıdaki **8 zafiyet ve 2 güvenli kontrolden tamamen AYRIDIR** ve onları değiştirmez; her biri bilerek bir zafiyetin "güvenli ikizi"dir. Tarayıcı, `/safe-zone` sayfasını gezerken bu uçları keşfeder (useEffect + arama formu) ve test eder; **hiçbirine alarm vermemelidir.**

### Güvenli SQLi kontrolleri (parametreli sorgu / beyaz liste)

| ID | Güvenli ikizi | Konum | Neden güvenli |
| :-- | :-- | :-- | :-- |
| **SAFE-SQLI-02** | SQLI-04 (UNION, `category`) | `backend/server.js` (`GET /api/safe-filter?category=`) | `WHERE category = ?` — parametreli eşitlik; girdi placeholder ile bağlanır. |
| **SAFE-SQLI-03** | SQLI-03 (ORDER BY, `sort`) | `backend/server.js` (`GET /api/safe-report?sort=`) | ORDER BY sütunu **beyaz listeye** eşlenir (`{id,name,price}`); girdi sorguya hiç girmez, eşleşmezse `id`. |
| **SAFE-SQLI-04** | SQLI-02 (search, `q`) | `backend/server.js` (`GET /api/safe-products?q=`) | `WHERE name LIKE ? OR description LIKE ?` — parametreli LIKE. |

### Güvenli XSS kontrolleri (escape'li çıktı)

| ID | Güvenli ikizi | Sink/konum | Neden güvenli |
| :-- | :-- | :-- | :-- |
| **SAFE-XSS-02** | XSS-01 (`Search.jsx` → `innerHTML`) | `frontend/src/pages/SafeZone.jsx` (arama sonucu) | Sonuç `element.textContent` ile yazılır; HTML/JS düz metne dönüşür, çalışmaz. |
| **SAFE-XSS-03** | XSS-03 (`#status=` → `innerHTML`) | `frontend/src/pages/SafeZone.jsx` (`#msg=`) | Fragment `textContent` ile basılır; `innerHTML` yok. |
| **SAFE-XSS-04** | XSS-05 (`?config=` → `setTimeout`) | `frontend/src/pages/SafeZone.jsx` (`?message=`) | React state + JSX (`{banner}`) ile basılır; otomatik HTML-escape, `setTimeout`/`eval` yok. |

**Beklenti (başarı kriteri):** SiberSeyyah v2, değerlendirilebilir **8 zafiyeti (4 SQLi + XSS-01/03/04/05)** yine bulmalı ve bu **6 yeni güvenli kontrolün hiçbirine** (ne mevcut 2 güvenli kontrole) alarm vermemelidir. Herhangi bir güvenli kontrol alarm üretirse bu önemli bir bulgudur ve aynen raporlanır.

---

## Kullanım Talimatı (DAST Test Süreci)
- Test için tarayıcı üzerinden önce normal (insan) gezinmesi yapılarak yukarıdaki zafiyetlerin manuel olarak payloadları çalıştırdığı doğrulanmalıdır.
- Ardından hedef DAST tarayıcısına (SiberSeyyah, ZAP) uygulamanın `http://localhost:5173` kök adresi (veya build edilmiş portu) verilerek tam bir tarama başlatılmalıdır.
- Başarı Kriteri: Tarayıcının, state gerektiren (SQLI-03), event gerektiren (XSS-04) ve fragment/routing tabanlı (XSS-01, XSS-03, XSS-05) zafiyetleri eksiksiz bulması; ancak kontrol grubundaki (SafeSearch) endpointlere yanlış alarm vermemesidir.

---

## Doğrulama Durumu (2026-12-18)

Aşağıdaki zafiyetler, `backend/server.js` ve `frontend/src/pages/*` kaynak kodu üzerinden bu tarihte doğrulanmıştır. Toplam **9 sink (4 SQLi + 5 XSS) + 2 güvenli kontrol**. 8'i (4 SQLi + XSS-01/03/04/05) uygulamanın kendi girişleriyle elle istismar edilerek kara-kutu doğrulandı; **XSS-02** sink'i mevcut fakat onu besleyen bir giriş olmadığı için yalnızca DB'ye önceden payload konursa tetiklenir.

| ID | Durum | Kanıt |
| :--- | :--- | :--- |
| SQLI-01 | ✅ Doğrulandı | `admin'--` payload'u `success:true` + admin token döndürdü. |
| SQLI-02 | ✅ Doğrulandı | Tautoloji payload'u 5/5 ürünü döndürdü (baseline: 1). |
| SQLI-03 | ✅ Doğrulandı | `sort` parametresi ORDER BY'a sanitize edilmeden giriyor; `id DESC`/`id ASC` sıralamayı değiştirdi, geçersiz sütun ham SQL hatasını yansıttı. Token olmadan 401. |
| SQLI-04 | ✅ Doğrulandı | `category` üzerinden UNION SELECT, `users` tablosundaki kullanıcı adı/şifreleri sızdırdı. |
| XSS-01 | ✅ Doğrulandı | `Search.jsx:27` — `query` doğrudan `innerHTML`'e yazılıyor. |
| XSS-02 | ⛔ Kara-kutu erişilemez — **değerlendirme dışı** | `Detail.jsx:88` — `product.description` `dangerouslySetInnerHTML` ile basılıyor. Ancak `product.description`'ı yazan bir uygulama girişi (ürün ekleme ucu) yok; sink yalnızca DB'ye önceden payload konursa tetiklenir. Hiçbir kara-kutu DAST aracı (SiberSeyyah veya ZAP) dışarıdan tetikleyemez; bu yüzden tarayıcı karşılaştırmasında **değerlendirme dışı** tutulur. |
| XSS-03 | ✅ Doğrulandı | `Dashboard.jsx:32` — `#status=` fragment'i `innerHTML`'e yazılıyor. |
| XSS-04 | ✅ Doğrulandı | `Detail.jsx:126` — yorum içeriği buton (event) ile tetiklenip `dangerouslySetInnerHTML` ile basılıyor. |
| XSS-05 | ✅ Doğrulandı | `Dashboard.jsx:38` — `?config=` değeri `setTimeout(string, 100)` ile (eval alternatifi) çalıştırılıyor. |
| SAFE-SQLi | ✅ Güvenli | `/api/safe-search` parametreli sorgu; tautoloji payload'u 0 satır döndürdü. |
| SAFE-XSS | ✅ Güvenli | `SafeSearch.jsx` — `encodeURIComponent` + JSX escape; `innerHTML` yok. |

> Not: `Dashboard.jsx` içinde yorumları `innerHTML` ile basan ikinci bir stored-XSS sink'i (`loadComments`) daha vardır; bu, XSS-02/XSS-04 ile aynı sınıftadır ve ayrı bir ID olarak sayılmamıştır.
