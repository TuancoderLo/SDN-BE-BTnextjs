const Comment = require('../models/comment.model');
const Perfume = require('../models/perfume.model');
const Member = require('../models/member.model');

// Get comments for a specific perfume
const getPerfumeComments = async (req, res) => {
  try {
    const { perfumeId } = req.params;
    
    const comments = await Comment.find({ perfume: perfumeId, isApproved: true })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ message: 'Failed to fetch comments' });
  }
};

// Get all comments (admin only)
const getAllComments = async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate('user', 'name email')
      .populate('perfume', 'perfumeName brand')
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    console.error('Error fetching all comments:', error);
    res.status(500).json({ message: 'Failed to fetch comments' });
  }
};

// Add a new comment
const addComment = async (req, res) => {
  try {
    const { perfumeId } = req.params;
    const { content, rating } = req.body;
    const userId = req.user._id;

    // Check if perfume exists
    const perfume = await Perfume.findById(perfumeId);
    if (!perfume) {
      return res.status(404).json({ message: 'Perfume not found' });
    }

    // Check if user already commented on this perfume
    const existingComment = await Comment.findOne({ user: userId, perfume: perfumeId });
    if (existingComment) {
      return res.status(400).json({ message: 'You have already commented on this perfume' });
    }

    const comment = new Comment({
      user: userId,
      perfume: perfumeId,
      content,
      rating: rating || null
    });

    await comment.save();
    await comment.populate('user', 'name email');

    res.status(201).json(comment);
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Failed to add comment' });
  }
};

// Update a comment (admin only)
const updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { content, rating, isApproved } = req.body;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    comment.content = content || comment.content;
    comment.rating = rating !== undefined ? rating : comment.rating;
    comment.isApproved = isApproved !== undefined ? isApproved : comment.isApproved;

    await comment.save();
    await comment.populate('user', 'name email');

    res.json(comment);
  } catch (error) {
    console.error('Error updating comment:', error);
    res.status(500).json({ message: 'Failed to update comment' });
  }
};

// Delete a comment (admin only)
const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    await Comment.findByIdAndDelete(commentId);

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({ message: 'Failed to delete comment' });
  }
};

// Get comment statistics
const getCommentStats = async (req, res) => {
  try {
    const stats = await Comment.aggregate([
      {
        $group: {
          _id: null,
          totalComments: { $sum: 1 },
          approvedComments: {
            $sum: { $cond: ['$isApproved', 1, 0] }
          },
          averageRating: { $avg: '$rating' }
        }
      }
    ]);

    const result = stats[0] || {
      totalComments: 0,
      approvedComments: 0,
      averageRating: 0
    };

    res.json(result);
  } catch (error) {
    console.error('Error fetching comment stats:', error);
    res.status(500).json({ message: 'Failed to fetch comment statistics' });
  }
};

module.exports = {
  getPerfumeComments,
  getAllComments,
  addComment,
  updateComment,
  deleteComment,
  getCommentStats
};
