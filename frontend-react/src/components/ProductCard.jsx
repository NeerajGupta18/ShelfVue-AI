import React, { useState } from 'react';
import ProductViewer3D from './ProductViewer3D.jsx';

function esgBadgeClass(label) {
  switch (label) {
    case 'Excellent': return 'badge esg-excellent';
    case 'Good': return 'badge esg-good';
    case 'Fair': return 'badge esg-fair';
    case 'Poor': return 'badge esg-poor';
    default: return 'badge';
  }
}

export default function ProductCard({ product }) {
  const [show3D, setShow3D] = useState(false);
  const isLowStock = product.stock <= (product.lowStockThreshold ?? 5);

  return (
    <div className="product-card">
      <h3>{product.name}</h3>
      <div className="meta">{product.category} - Rs.{product.price}</div>

      <span className={isLowStock ? 'badge stock-low' : 'badge stock-ok'}>
        {isLowStock ? `Low stock: ${product.stock}` : `In stock: ${product.stock}`}
      </span>

      {product.esgLabel && (
        <span className={esgBadgeClass(product.esgLabel)}>
          ESG {product.esgScore}/100 - {product.esgLabel}
        </span>
      )}

      {product.model3dUrl && (
        <div className="viewer-toggle">
          <button className="btn secondary" onClick={() => setShow3D((v) => !v)}>
            {show3D ? 'Hide 3D view' : 'View in 3D'}
          </button>
        </div>
      )}

      {show3D && <ProductViewer3D modelUrl={product.model3dUrl} name={product.name} />}
    </div>
  );
}
