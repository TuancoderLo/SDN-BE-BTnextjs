const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const commentController = require('../controllers/commentController');

// Public routes
router.get('/perfume/:perfumeId', commentController.getPerfumeComments);

// Protected routes (require authentication)
router.use(authenticateToken);

// User routes
router.post('/perfume/:perfumeId', commentController.addComment);

// Admin routes
router.get('/all', requireAdmin, commentController.getAllComments);
router.get('/stats', requireAdmin, commentController.getCommentStats);

// Owner or Admin can update/delete (controller enforces authorization)
router.put('/:commentId', commentController.updateComment);
router.delete('/:commentId', commentController.deleteComment);

module.exports = router;
