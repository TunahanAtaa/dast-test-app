import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const getImageForProduct = (name) => {
  const n = name?.toUpperCase() || "";
  if (n.includes("KİTAP") || n.includes("KITAP")) return "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&auto=format&fit=crop";
  if (n.includes("PUSULA")) return "https://images.unsplash.com/photo-1532153975070-2e9ab71f1b14?w=400&auto=format&fit=crop";
  if (n.includes("TARAYICI")) return "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&auto=format&fit=crop";
  if (n.includes("EĞİTİM") || n.includes("EGITIM")) return "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400&auto=format&fit=crop";
  return "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop";
};

export default function SafeSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:3001/api/safe-search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.results || []);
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
                  Secure Search
                </h2>
                <span className="text-xs font-medium bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full border border-blue-100">
                  Control Group
                </span>
              </div>
              <p className="text-sm text-gray-500">Sanitized input. Protected against SQLi & XSS.</p>
            </div>
            
            <form onSubmit={handleSearch} className="flex w-full md:w-auto gap-3">
              <div className="relative flex-1 md:w-72">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input 
                  type="text" 
                  placeholder="Safe search..." 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200 focus:bg-white transition-all text-sm"
                />
              </div>
              <button 
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-xl transition-colors text-sm whitespace-nowrap"
              >
                Search
              </button>
            </form>
          </div>
          
          {query && results.length > 0 && (
            <div className="mb-6 flex items-center gap-2 text-sm text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              Found results for "<span className="font-semibold text-gray-900">{query}</span>"
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map(item => (
              <div key={item.id} className="group relative bg-white border border-gray-100 rounded-2xl flex flex-col hover:shadow-lg hover:border-gray-200 transition-all">
                <div className="h-48 w-full overflow-hidden rounded-t-2xl relative bg-blue-50">
                  <img 
                    src={getImageForProduct(item.name)} 
                    alt={item.name}
                    className="w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop"; }}
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur text-blue-700 text-[10px] font-bold px-2 py-1 rounded-md shadow-sm border border-blue-100">
                    SAFE
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.name}</h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
          
          {results.length === 0 && (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 bg-blue-50/50 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-200">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              </div>
              <p className="text-gray-500">Perform a safe search using the form above.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
