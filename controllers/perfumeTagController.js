const mongoose = require('mongoose');
const PerfumeTag = require('../models/perfumeTag.model');
const Perfume = require('../models/perfume.model');

// Get user's tags for a specific perfume
const getPerfumeTags = async (req, res) => {
  try {
    const { perfumeId } = req.params;
    const userId = req.user._id;

    const perfumeTag = await PerfumeTag.findOne({ 
      user: userId, 
      perfume: perfumeId 
    }).populate('perfume', 'perfumeName brand');

    if (!perfumeTag) {
      return res.json({
        perfumeId,
        tags: [],
        notes: '',
        rating: null,
        isFavorite: false,
        isWishlist: false
      });
    }

    res.json(perfumeTag);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all user's tagged perfumes
const getUserTaggedPerfumes = async (req, res) => {
  try {
    const userId = req.user._id;
    const { tag, favorite, wishlist } = req.query;

    let filter = { user: userId };
    
    if (tag) {
      filter['tags.name'] = { $regex: tag, $options: 'i' };
    }
    if (favorite === 'true') {
      filter.isFavorite = true;
    }
    if (wishlist === 'true') {
      filter.isWishlist = true;
    }

    const taggedPerfumes = await PerfumeTag.find(filter)
      .populate('perfume', 'perfumeName brand price uri description')
      .sort({ updatedAt: -1 });

    res.json(taggedPerfumes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add or update tags for a perfume
const addPerfumeTags = async (req, res) => {
  try {
    const { perfumeId } = req.params;
    const userId = req.user._id;
    const { tags, notes, rating, isFavorite, isWishlist } = req.body;

    // Verify perfume exists
    const perfume = await Perfume.findById(perfumeId);
    if (!perfume) {
      return res.status(404).json({ message: 'Perfume not found' });
    }

    // Find existing tag document or create new one
    let perfumeTag = await PerfumeTag.findOne({ user: userId, perfume: perfumeId });

    if (perfumeTag) {
      // Update existing tags
      if (tags) perfumeTag.tags = tags;
      if (notes !== undefined) perfumeTag.notes = notes;
      if (rating !== undefined) perfumeTag.rating = rating;
      if (isFavorite !== undefined) perfumeTag.isFavorite = isFavorite;
      if (isWishlist !== undefined) perfumeTag.isWishlist = isWishlist;
    } else {
      // Create new tag document
      perfumeTag = new PerfumeTag({
        user: userId,
        perfume: perfumeId,
        tags: tags || [],
        notes: notes || '',
        rating: rating || null,
        isFavorite: isFavorite || false,
        isWishlist: isWishlist || false
      });
    }

    await perfumeTag.save();
    
    // Populate perfume data for response
    await perfumeTag.populate('perfume', 'perfumeName brand price uri description');
    
    res.json(perfumeTag);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Add a single tag to a perfume
const addTag = async (req, res) => {
  try {
    const { perfumeId } = req.params;
    const userId = req.user._id;
    const { name, color } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Tag name is required' });
    }

    let perfumeTag = await PerfumeTag.findOne({ user: userId, perfume: perfumeId });

    if (!perfumeTag) {
      perfumeTag = new PerfumeTag({
        user: userId,
        perfume: perfumeId,
        tags: []
      });
    }

    // Check if tag already exists
    const existingTag = perfumeTag.tags.find(tag => 
      tag.name.toLowerCase() === name.toLowerCase()
    );

    if (existingTag) {
      return res.status(400).json({ message: 'Tag already exists' });
    }

    // Add new tag
    perfumeTag.tags.push({
      name,
      color: color || '#3B82F6'
    });

    await perfumeTag.save();
    await perfumeTag.populate('perfume', 'perfumeName brand price uri description');
    
    res.json(perfumeTag);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Remove a tag from a perfume
const removeTag = async (req, res) => {
  try {
    const { perfumeId, tagName } = req.params;
    const userId = req.user._id;

    const perfumeTag = await PerfumeTag.findOne({ user: userId, perfume: perfumeId });

    if (!perfumeTag) {
      return res.status(404).json({ message: 'Perfume tags not found' });
    }

    // Remove tag by name
    perfumeTag.tags = perfumeTag.tags.filter(tag => 
      tag.name.toLowerCase() !== tagName.toLowerCase()
    );

    await perfumeTag.save();
    await perfumeTag.populate('perfume', 'perfumeName brand price uri description');
    
    res.json(perfumeTag);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Toggle favorite status
const toggleFavorite = async (req, res) => {
  try {
    const { perfumeId } = req.params;
    const userId = req.user._id;

    let perfumeTag = await PerfumeTag.findOne({ user: userId, perfume: perfumeId });

    if (!perfumeTag) {
      perfumeTag = new PerfumeTag({
        user: userId,
        perfume: perfumeId,
        tags: []
      });
    }

    perfumeTag.isFavorite = !perfumeTag.isFavorite;
    await perfumeTag.save();
    await perfumeTag.populate('perfume', 'perfumeName brand price uri description');
    
    res.json(perfumeTag);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Toggle wishlist status
const toggleWishlist = async (req, res) => {
  try {
    const { perfumeId } = req.params;
    const userId = req.user._id;

    let perfumeTag = await PerfumeTag.findOne({ user: userId, perfume: perfumeId });

    if (!perfumeTag) {
      perfumeTag = new PerfumeTag({
        user: userId,
        perfume: perfumeId,
        tags: []
      });
    }

    perfumeTag.isWishlist = !perfumeTag.isWishlist;
    await perfumeTag.save();
    await perfumeTag.populate('perfume', 'perfumeName brand price uri description');
    
    res.json(perfumeTag);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Get user's tag statistics
const getUserTagStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const stats = await PerfumeTag.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          totalTaggedPerfumes: { $sum: 1 },
          totalFavorites: { $sum: { $cond: ['$isFavorite', 1, 0] } },
          totalWishlist: { $sum: { $cond: ['$isWishlist', 1, 0] } },
          averageRating: { $avg: '$rating' },
          totalTags: { $sum: { $size: '$tags' } }
        }
      }
    ]);

    // Get most used tags
    const tagUsage = await PerfumeTag.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      { $unwind: '$tags' },
      {
        $group: {
          _id: '$tags.name',
          count: { $sum: 1 },
          color: { $first: '$tags.color' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      ...stats[0] || {
        totalTaggedPerfumes: 0,
        totalFavorites: 0,
        totalWishlist: 0,
        averageRating: 0,
        totalTags: 0
      },
      mostUsedTags: tagUsage
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getPerfumeTags,
  getUserTaggedPerfumes,
  addPerfumeTags,
  addTag,
  removeTag,
  toggleFavorite,
  toggleWishlist,
  getUserTagStats
};
