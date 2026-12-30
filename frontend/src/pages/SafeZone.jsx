import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// ============================================================
// EK GÜVENLİ KONTROL SAYFASI (Addendum 2) — SAFE-XSS-02 / 03 / 04
// Mevcut 8 zafiyet ve 2 güvenli kontrolden AYRIDIR; onları değiştirmez.
// Her biri bir zafiyetin "güvenli ikizi"dir:
//   SAFE-XSS-02: Search.jsx innerHTML'inin ikizi -> textContent (çalışmaz).
//   SAFE-XSS-03: Dashboard #status= innerHTML'inin ikizi -> #msg= textContent.
//   SAFE-XSS-04: ?config= setTimeout'un ikizi -> ?message= JSX escape ({banner}).
// Ayrıca üç güvenli SQLi ucunu (SAFE-SQLI-02/03/04) tarayıcının keşfedip
// test etmesi için useEffect/arama ile çağırır.
// ============================================================

export default function SafeZone() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [banner, setBanner] = useState('');     // SAFE-XSS-04: JSX ile basılır (otomatik escape)
  const resultRef = useRef(null);               // SAFE-XSS-02: textContent ile yazılır
  const msgRef = useRef(null);                   // SAFE-XSS-03: textContent ile yazılır

  useEffect(() => {
    // --- Güvenli SQLi uçlarının keşfi (parametreli / beyaz liste) ---
    // SAFE-SQLI-03: beyaz listeli sıralama
    fetch('http://localhost:3001/api/safe-report?sort=id', {
      headers: { 'Authorization': `Bearer ${token}` }
    }).catch((err) => console.error(err));

    // SAFE-SQLI-02: parametreli kategori filtresi (SQLI-04'ün güvenli ikizi)
    fetch('http://localhost:3001/api/safe-filter?category=zz-none-zz')
      .catch((err) => console.error(err));

    // SAFE-SQLI-04: parametreli LIKE araması (SQLI-02'nin güvenli ikizi)
    fetch('http://localhost:3001/api/safe-products?q=test')
      .then((res) => res.json())
      .then((data) => setResults(data.results || []))
      .catch((err) => console.error(err));

    // SAFE-XSS-03: URL fragment (#msg=) — innerHTML DEĞİL, textContent kullanılır.
    // Bu yüzden içindeki HTML/JS asla çalışmaz; yalnızca düz metin görünür.
    const hash = window.location.hash;
    if (hash.startsWith('#msg=') && msgRef.current) {
      const raw = decodeURIComponent(hash.replace('#msg=', ''));
      msgRef.current.textContent = raw;
    }

    // SAFE-XSS-04: URL query (?message=) — React state + JSX ({banner}) ile basılır,
    // React tüm değerleri otomatik HTML-escape eder; setTimeout/eval YOK.
    const params = new URLSearchParams(window.location.search);
    const message = params.get('message');
    if (message) {
      setBanner(message);
    }
  }, [token]);

  // SAFE-XSS-02: Search.jsx'teki innerHTML sink'inin güvenli ikizi.
  // Sonuç, innerHTML yerine textContent ile yazılır -> enjekte edilen
  // payload düz metne dönüşür, hiçbir JS çalışmaz.
  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(
        `http://localhost:3001/api/safe-products?q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      setResults(data.results || []);
      if (resultRef.current) {
        resultRef.current.textContent = `Arama sonucu: ${query}`;
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Back to Dashboard
        </button>
      </div>

      <div className="bento-card overflow-hidden">
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-semibold text-gray-900">
                  Safe Zone
                </h2>
                <span className="text-xs font-medium bg-green-50 text-green-600 px-2.5 py-1 rounded-full border border-green-100">
                  Control Group (Addendum 2)
                </span>
              </div>
              <p className="text-sm text-gray-500">Parameterized queries & escaped output. Protected against SQLi & XSS.</p>
            </div>

            <form onSubmit={handleSearch} className="flex w-full md:w-auto gap-3">
              <div className="relative flex-1 md:w-72">
                <input
                  type="text"
                  name="safe_query"
                  placeholder="Safe product search..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-4 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200 focus:bg-white transition-all text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 px-6 rounded-xl transition-colors text-sm whitespace-nowrap"
              >
                Search
              </button>
            </form>
          </div>

          {/* SAFE-XSS-04: JSX ile basılan banner (otomatik escape) */}
          {banner && (
            <div className="mb-6 text-sm text-gray-700 bg-green-50 px-3 py-2 rounded-lg border border-green-100">
              {banner}
            </div>
          )}

          {/* SAFE-XSS-03: #msg= fragment'i textContent ile */}
          <div ref={msgRef} className="mb-4 text-sm text-gray-600 empty:hidden"></div>

          {/* SAFE-XSS-02: arama sonucu textContent ile */}
          <div ref={resultRef} className="mb-6 text-sm text-gray-600 empty:hidden p-4 bg-gray-50 rounded-xl border border-gray-100 whitespace-pre-wrap break-all"></div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((item) => (
              <div key={item.id} className="bg-white border border-gray-100 rounded-2xl p-5 flex flex-col">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.name}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{item.description}</p>
                <span className="mt-auto font-semibold text-gray-900">{item.price ? `${item.price} ₺` : ''}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
