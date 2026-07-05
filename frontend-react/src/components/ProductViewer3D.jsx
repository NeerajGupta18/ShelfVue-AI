import React from 'react';

// Thin wrapper around the <model-viewer> web component (loaded via CDN in
// index.html). Falls back to a placeholder message when a product has no
// 3D asset yet, since most SMB catalogs won't have every product modeled.
export default function ProductViewer3D({ modelUrl, name }) {
  if (!modelUrl) {
    return <div className="muted">No 3D model available for this product yet.</div>;
  }

  return (
    <model-viewer
      src={modelUrl}
      alt={`3D model of ${name}`}
      camera-controls
      auto-rotate
      shadow-intensity="1"
    ></model-viewer>
  );
}
