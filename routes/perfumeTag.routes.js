const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const perfumeTagController = require('../controllers/perfumeTagController');

// All routes require authentication
router.use(authenticateToken);

// Get user's tags for a specific perfume
router.get('/perfume/:perfumeId', perfumeTagController.getPerfumeTags);

// Get all user's tagged perfumes
router.get('/user/tagged', perfumeTagController.getUserTaggedPerfumes);

// Get user's tag statistics
router.get('/user/stats', perfumeTagController.getUserTagStats);

// Add or update tags for a perfume
router.post('/perfume/:perfumeId', perfumeTagController.addPerfumeTags);

// Add a single tag to a perfume
router.post('/perfume/:perfumeId/tag', perfumeTagController.addTag);

// Remove a tag from a perfume
router.delete('/perfume/:perfumeId/tag/:tagName', perfumeTagController.removeTag);

// Toggle favorite status
router.patch('/perfume/:perfumeId/favorite', perfumeTagController.toggleFavorite);

// Toggle wishlist status
router.patch('/perfume/:perfumeId/wishlist', perfumeTagController.toggleWishlist);

module.exports = router;
