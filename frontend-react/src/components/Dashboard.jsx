import React, { useEffect, useState } from 'react';
import { getProducts, refreshEsgScores } from '../api.js';
import ProductCard from './ProductCard.jsx';
import ChatPanel from './ChatPanel.jsx';

export default function Dashboard({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scoring, setScoring] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await getProducts();
      setProducts(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleRefreshScores = async () => {
    setScoring(true);
    try {
      await refreshEsgScores();
      await loadProducts();
    } finally {
      setScoring(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="topbar">
        <div>
          <h1>ShelfVue AI</h1>
          <span className="store-name">{user.storeName}</span>
        </div>
        <div>
          <button className="btn secondary" onClick={handleRefreshScores} disabled={scoring}>
            {scoring ? 'Scoring...' : 'Refresh ESG scores'}
          </button>{' '}
          <button className="btn secondary" onClick={onLogout}>
            Log out
          </button>
        </div>
      </div>

      <div className="layout">
        <div>
          {loading ? (
            <p className="muted">Loading products...</p>
          ) : products.length === 0 ? (
            <p className="muted">
              No products yet. Run the seed script (<code>npm run seed</code> in backend-node) to load sample data.
            </p>
          ) : (
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>

        <ChatPanel />
      </div>
    </div>
  );
}
