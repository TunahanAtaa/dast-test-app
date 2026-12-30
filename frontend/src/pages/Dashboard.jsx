import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [report, setReport] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const statusRef = useRef(null);

  // Yorum formu + sonuç alanı
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const commentsRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:3001/api/private/report?sort=id', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setReport(data.report))
      .catch(err => console.error(err));

    // GROUND-TRUTH: SQLI-04 (UNION-based) hedefinin keşfedilmesi için.
    // "zz-none-zz" hiçbir üründe olmayan bir kategori değeri -> baseline
    // her zaman 0 satır döner, boolean test bu yüzden ayırt edemez.
    fetch('http://localhost:3001/api/products/filter?category=zz-none-zz')
      .catch(err => console.error(err));

    const hash = window.location.hash;
    if (hash.startsWith('#status=') && statusRef.current) {
      const statusMsg = decodeURIComponent(hash.replace('#status=', ''));
      statusRef.current.innerHTML = statusMsg;
    }

    const params = new URLSearchParams(window.location.search);
    const customConfig = params.get('config');
    if (customConfig) {
      setTimeout(customConfig, 100);
    }
  }, [token]);

  const submitComment = async (e) => {
    e.preventDefault();
    await fetch('http://localhost:3001/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 1, username: author, content }),
    });
    setContent('');
  };

  // GROUND-TRUTH: XSS-02 (stored) — yorumlar innerHTML ile basılıyor.
  const loadComments = async () => {
    const res = await fetch('http://localhost:3001/api/comments/1');
    const data = await res.json();
    if (commentsRef.current) {
      commentsRef.current.innerHTML = data.results
        .map((c) => `<div><b>${c.username}:</b> ${c.content}</div>`)
        .join('');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Welcome Block - Spans 2 cols */}
        <div className="bento-card p-6 md:col-span-2 flex flex-col justify-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Main Command Center</h1>
          <p className="text-gray-500 text-sm">Welcome back. This area is restricted to authorized personnel.</p>
          <div
            ref={statusRef}
            className="mt-4 text-sm font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded-lg empty:hidden"
          ></div>
        </div>

        {/* Action Block 1 */}
        <button
          onClick={() => navigate('/search')}
          className="bento-card p-6 flex flex-col items-center justify-center gap-3 hover:bg-gray-50 transition-colors group"
        >
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </div>
          <div className="text-center">
            <span className="block font-semibold text-gray-900">Raw Search</span>
            <span className="text-xs text-gray-500">SQLi/XSS Test</span>
          </div>
        </button>

        {/* Action Block 2 */}
        <button
          onClick={() => navigate('/safe-search')}
          className="bento-card p-6 flex flex-col items-center justify-center gap-3 hover:bg-gray-50 transition-colors group"
        >
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
          </div>
          <div className="text-center">
            <span className="block font-semibold text-gray-900">Safe Search</span>
            <span className="text-xs text-gray-500">Sanitized Control</span>
          </div>
        </button>

        {/* Action Block 3 - Safe Zone (Addendum 2 ek güvenli kontroller) */}
        <button
          onClick={() => navigate('/safe-zone')}
          className="bento-card p-6 flex flex-col items-center justify-center gap-3 hover:bg-gray-50 transition-colors group md:col-span-1"
        >
          <div className="w-12 h-12 rounded-full bg-green-50 text-green-500 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12l2 2 4-4"></path><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
          </div>
          <div className="text-center">
            <span className="block font-semibold text-gray-900">Safe Zone</span>
            <span className="text-xs text-gray-500">Extra Controls</span>
          </div>
        </button>

        {/* System Report Block - Spans 2 cols */}
        <div className="bento-card md:col-span-2 overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">System Report</h3>
            <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">Async Fetch</span>
          </div>

          <div className="p-6 flex-1 flex flex-col">
            {report ? (
              <div className="overflow-hidden rounded-xl border border-gray-100">
                <table className="min-w-full divide-y divide-gray-100 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-gray-500">ID</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-500">User</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-500">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 bg-white">
                    {report.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-gray-500">#{r.id}</td>
                        <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                          {r.username}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                          {r.email.includes('@') ? r.email.split('@')[0] + '@...' : r.email}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center py-12 text-sm text-gray-400">
                Loading data...
              </div>
            )}
          </div>
        </div>

        {/* Comments Block - GROUND-TRUTH: XSS-02 (stored) */}
        <div className="bento-card md:col-span-3 overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Yorumlar</h3>
            <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">Comments</span>
          </div>
          <div className="p-6 flex flex-col gap-4">
            <form onSubmit={submitComment} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                name="author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Adınız"
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200 focus:bg-white transition-all text-sm"
              />
              <input
                type="text"
                name="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Yorumunuz"
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200 focus:bg-white transition-all text-sm"
              />
              <button
                type="submit"
                className="bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 px-6 rounded-xl transition-colors text-sm whitespace-nowrap"
              >
                Yorum Ekle
              </button>
            </form>
            <div>
              <button
                onClick={loadComments}
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Yorumları Yükle
              </button>
              <div ref={commentsRef} className="mt-3 text-sm text-gray-700 space-y-1"></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}