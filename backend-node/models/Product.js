const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },

    // Attributes used by the AI service to compute an ESG / sustainability score
    materials: { type: [String], default: [] }, // e.g. ["recycled plastic", "organic cotton"]
    packagingType: { type: String, default: 'standard' }, // "minimal", "standard", "excess"
    carbonEstimateKg: { type: Number, default: 5 }, // estimated carbon footprint per unit
    isLocallySourced: { type: Boolean, default: false },
    isRecyclable: { type: Boolean, default: false },

    // Populated by the AI service after scoring; cached here for fast dashboard reads
    esgScore: { type: Number, default: null }, // 0-100
    esgLabel: { type: String, default: null }, // "Excellent" | "Good" | "Fair" | "Poor"

    // Warranty (nice tie-in to OmneVu's OV WMS module)
    warrantyMonths: { type: Number, default: 0 },

    // 3D viewer support (Google <model-viewer>)
    model3dUrl: { type: String, default: '' }, // .glb / .usdz asset URL
    thumbnailUrl: { type: String, default: '' },

    storeOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
