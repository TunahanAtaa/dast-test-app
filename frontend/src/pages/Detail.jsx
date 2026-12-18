import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const getImageForProduct = (name) => {
  const n = name?.toUpperCase() || "";
  if (n.includes("KİTAP") || n.includes("KITAP")) return "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&auto=format&fit=crop";
  if (n.includes("PUSULA")) return "https://images.unsplash.com/photo-1532153975070-2e9ab71f1b14?w=400&auto=format&fit=crop";
  if (n.includes("TARAYICI")) return "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&auto=format&fit=crop";
  if (n.includes("EĞİTİM") || n.includes("EGITIM")) return "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400&auto=format&fit=crop";
  return "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop";
};

export default function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    fetch(`http://localhost:3001/api/products/${id}`)
      .then(res => res.json())
      .then(data => setProduct(data.result))
      .catch(err => console.error(err));
  }, [id]);

  const loadComments = () => {
    fetch(`http://localhost:3001/api/comments/${id}`)
      .then(res => res.json())
      .then(data => {
        setComments(data.results || []);
        setShowComments(true);
      })
      .catch(err => console.error(err));
  };

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin"></div>
          <span className="text-gray-500 font-medium">Loading details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-2">
        <button 
          onClick={() => navigate('/search')}
          className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Back to Search
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Product Image Box */}
        <div className="bento-card md:col-span-5 overflow-hidden flex flex-col">
          <div className="h-64 md:h-full w-full relative">
            <img 
              src={getImageForProduct(product.name)} 
              alt={product.name}
              className="w-full h-full object-cover absolute inset-0"
              onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop"; }}
            />
          </div>
        </div>
        
        {/* Product Details Box */}
        <div className="bento-card md:col-span-7 p-6 md:p-8 flex flex-col justify-center">
          <div className="inline-flex items-center justify-center bg-blue-50 text-blue-600 text-xs font-semibold px-2.5 py-1 rounded-full w-max mb-4">
            Item ID: {id}
          </div>
          <h2 className="text-3xl font-semibold text-gray-900 mb-4">{product.name}</h2>
          
          <div className="flex items-center mb-6">
            <span className="text-2xl font-bold text-gray-900">
              {product.price} ₺
            </span>
          </div>
          
          <div className="text-gray-600 leading-relaxed border-t border-gray-100 pt-6">
            <div dangerouslySetInnerHTML={{ __html: product.description }} />
          </div>
        </div>

        {/* Comments Box */}
        <div className="bento-card md:col-span-12 p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              Customer Reviews
            </h3>
            
            {!showComments && (
              <button 
                onClick={loadComments}
                className="bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium py-2 px-4 rounded-xl transition-colors text-sm"
              >
                Load comments
              </button>
            )}
          </div>
          
          {showComments && (
            <div className="space-y-4 mt-8 border-t border-gray-100 pt-8">
              {comments.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No reviews yet for this product.
                </div>
              )}
              {comments.map(c => (
                <div key={c.id} className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-gray-900 font-semibold shadow-sm border border-gray-100">
                      {c.username.charAt(0).toUpperCase()}
                    </div>
                    <strong className="text-gray-900 font-medium">{c.username}</strong>
                  </div>
                  <div className="text-gray-600 pl-13">
                    <span dangerouslySetInnerHTML={{ __html: c.content }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
