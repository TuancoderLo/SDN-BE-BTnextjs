const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const commentSchema = new Schema({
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
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: null
  },
  isApproved: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  indexes: [
    { user: 1, perfume: 1 },
    { perfume: 1, createdAt: -1 }
  ]
});

module.exports = mongoose.model('Comment', commentSchema);