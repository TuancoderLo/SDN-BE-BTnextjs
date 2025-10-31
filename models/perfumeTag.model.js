const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const perfumeTagSchema = new Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Member', 
    required: true 
  },
  perfume: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Perfume', 
    required: true 
  },
  tags: [{
    name: { type: String, required: true },
    color: { type: String, default: '#3B82F6' }, // Default blue color
    createdAt: { type: Date, default: Date.now }
  }],
  notes: { type: String, default: '' },
  rating: { type: Number, min: 1, max: 5, default: null },
  isFavorite: { type: Boolean, default: false },
  isWishlist: { type: Boolean, default: false }
}, { 
  timestamps: true,
  // Ensure one document per user-perfume combination
  indexes: [
    { user: 1, perfume: 1 }, 
    { unique: true }
  ]
});

module.exports = mongoose.model('PerfumeTag', perfumeTagSchema);
