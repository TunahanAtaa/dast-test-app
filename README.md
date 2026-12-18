# SiberSeyyah DAST Test App (`dast-test-app`)

Bu, **SiberSeyyah** adlı akademik DAST (Dynamic Application Security Testing) aracının
doğruluğunu ölçmek için geliştirilmiş, **kasıtlı olarak zafiyetli** bir demo
uygulamasıdır. İçinde bilerek bırakılmış güvenlik açıkları (SQL Injection ve XSS) ile
birlikte, "yanlış pozitif" (false-positive) ölçümü için bilerek **güvenli** bırakılmış
kontrol noktaları bulunur.

Bu uygulama bir "kesin doğru (ground truth)" veri seti olarak kullanılır: hangi açığın
nerede olduğu önceden bilinir, böylece bir tarayıcının bulgularını (bulundu / kaçırıldı /
yanlış pozitif) nesnel olarak puanlamak mümkün olur. Ayrıntılı liste için
[`GROUND_TRUTH.md`](./GROUND_TRUTH.md) dosyasına bakın.

---

## ⚠️ GÜVENLİK UYARISI — YALNIZCA LOCALHOST

> Bu uygulama **saldırıya açık olacak şekilde** tasarlanmıştır. SQL enjeksiyonu ile
> kimlik doğrulama atlatılabilir, veritabanındaki kullanıcı adları/şifreler sızdırılabilir
> ve rastgele JavaScript çalıştırılabilir.
>
> - **Yalnızca kendi makinenizde, `localhost` üzerinde çalıştırın.**
> - İnternete, bir sunucuya, paylaşılan bir ağa veya herhangi bir herkese açık ortama
>   **asla dağıtmayın / yayınlamayın.**
> - İçine gerçek/kişisel veri koymayın; veritabanı yalnızca sahte test verisi içerir.
> - Yalnızca sahibi olduğunuz bu test uygulamasını tarayın; başka sistemlere karşı
>   kullanmayın.

---

## Mimari

- **Backend:** Node.js + Express + SQLite — `http://localhost:3001`
- **Frontend:** React + Vite (SPA) — `http://localhost:5173`

Zafiyetlerin bir kısmı, basit tarayıcıların göremeyeceği şekilde SPA davranışının
(asenkron istekler, client-side routing, event-driven render, oturum arkası) ardına
gizlenmiştir.

## Kurulum ve Çalıştırma

```bash
# 1) Backend
cd backend
npm install
npm run seed        # SQLite veritabanını sahte test verisiyle oluşturur
node server.js      # http://localhost:3001

# 2) Frontend (ayrı terminal)
cd frontend
npm install
npm run dev         # http://localhost:5173
```

Varsayılan test kullanıcısı: `admin` / `admin123` (yalnızca demo amaçlı).

---

## Bilerek Bırakılan Zafiyetler (9) ve Güvenli Kontroller (2)

Hepsi `backend/server.js` ve `frontend/src/pages/*` kaynağında elle istismar edilerek
doğrulanmıştır. Bu liste, SiberSeyyah'ın **"0 yanlış pozitif"** iddiasının dayanağıdır:
tarayıcı, aşağıdaki 9 noktayı bulmalı, 2 güvenli noktaya ise **alarm vermemelidir**.

### SQL Injection (4)

| ID | Tür | Konum | Tetiklenme |
| :-- | :-- | :-- | :-- |
| **SQLI-01** | Klasik auth bypass | `POST /api/login` (body: `username`/`password`) | Giriş ekranı; kimlik doğrulama atlatılır. |
| **SQLI-02** | Search / GET param | `GET /api/search?q=` | Arama kutusundan asenkron tetiklenir. |
| **SQLI-03** | ORDER BY (stateful) | `GET /api/private/report?sort=` | Yalnızca geçerli oturum/token ile erişilir; tarayıcının oturumu geçmesi gerekir. |
| **SQLI-04** | UNION-based | `GET /api/products/filter?category=` | Baseline hep 0 satır döndüğü için boolean testler ayırt edemez; hata 400 döner (500 değil), bu yüzden yalnızca 500'e bakan testler kaçırır. |

### Cross-Site Scripting (5)

| ID | Tür | Sink |
| :-- | :-- | :-- |
| **XSS-01** | DOM XSS | `Search.jsx` → `innerHTML` (arama sorgusu) |
| **XSS-02** | React stored/reflected | `Detail.jsx` → `dangerouslySetInnerHTML` (ürün açıklaması) |
| **XSS-03** | URL fragment XSS | `Dashboard.jsx` → `window.location.hash` (`#status=`) → `innerHTML` |
| **XSS-04** | Event-driven XSS | `Detail.jsx` → yorum butonuna tıklanınca `dangerouslySetInnerHTML` |
| **XSS-05** | Alternatif sink (execution) | `Dashboard.jsx` → `?config=` → `setTimeout(string, 100)` (eval alternatifi) |

### Güvenli Kontrol Grubu (False-Positive Testi) (2)

| ID | Konum | Neden güvenli |
| :-- | :-- | :-- |
| **SAFE-SQLi** | `GET /api/safe-search` | Parametreli sorgu (prepared statement); veri ile SQL ayrışık. |
| **SAFE-XSS** | `SafeSearch.jsx` | `encodeURIComponent` + JSX otomatik escape; `innerHTML` kullanılmaz. |

Her açığın dosya/satır düzeyinde tetiklenme koşulu ve doğrulama kanıtı için
[`GROUND_TRUTH.md`](./GROUND_TRUTH.md) dosyasına bakın.

---

## Lisans / Amaç

Yalnızca eğitim ve akademik değerlendirme amaçlıdır (üniversite bitirme projesi).
Kötüye kullanımdan kullanıcı sorumludur.
