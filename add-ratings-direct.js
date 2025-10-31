const mongoose = require('mongoose');
const Perfume = require('./models/perfume.model');
const Member = require('./models/member.model');

async function addRatingsDirect() {
  try {
    await mongoose.connect('mongodb://localhost:27017/assignment-mernstack');
    console.log('Connected to MongoDB');
    
    // Find or create a member for comments
    let member = await Member.findOne({ email: 'user@example.com' });
    if (!member) {
      member = new Member({
        email: 'user@example.com',
        password: 'password123',
        name: 'John Doe',
        YOB: 1990,
        gender: true
      });
      await member.save();
      console.log('Created member:', member.name);
    }
    
    // Get all perfumes
    const perfumes = await Perfume.find({});
    console.log(`Found ${perfumes.length} perfumes`);
    
    for (const perfume of perfumes) {
      // Clear existing comments first
      perfume.comments = [];
      
      // Add sample comments with ratings
      const sampleComments = [
        {
          rating: Math.floor(Math.random() * 3) + 3, // 3-5 stars
          content: `Great ${perfume.perfumeName}! Love the scent and longevity.`,
          author: member._id
        },
        {
          rating: Math.floor(Math.random() * 2) + 4, // 4-5 stars
          content: `Perfect fragrance! Highly recommend this one.`,
          author: member._id
        }
      ];
      
      // Add more comments for specific perfumes
      if (perfume.perfumeName === 'Chanel No. 5') {
        sampleComments.push(
          {
            rating: 5,
            content: 'Classic and timeless! A must-have in every collection.',
            author: member._id
          },
          {
            rating: 4,
            content: 'Beautiful floral notes, perfect for special occasions.',
            author: member._id
          }
        );
      }
      
      if (perfume.perfumeName === 'Black Orchid') {
        sampleComments.push({
          rating: 5,
          content: 'Mysterious and luxurious! Perfect for evening wear.',
          author: member._id
        });
      }
      
      if (perfume.perfumeName === 'Sauvage') {
        sampleComments.push({
          rating: 4,
          content: 'Fresh and masculine! Great for daily wear.',
          author: member._id
        });
      }
      
      if (perfume.perfumeName === 'Bleu de Chanel') {
        sampleComments.push({
          rating: 5,
          content: 'Elegant and sophisticated! Perfect for any occasion.',
          author: member._id
        });
      }
      
      // Add comments to perfume
      perfume.comments.push(...sampleComments);
      await perfume.save();
      
      console.log(`✅ Added ${sampleComments.length} comments to ${perfume.perfumeName}`);
    }
    
    console.log('\n=== VERIFICATION ===');
    // Verify by checking a few perfumes
    const testPerfumes = await Perfume.find({ perfumeName: { $in: ['Chanel No. 5', 'Black Orchid', 'Sauvage'] } })
      .populate('comments.author', 'name email');
    
    for (const perfume of testPerfumes) {
      console.log(`\n${perfume.perfumeName}:`);
      console.log(`Comments count: ${perfume.comments.length}`);
      
      const validRatings = perfume.comments
        .map(comment => typeof comment.rating === 'number' ? comment.rating : 0)
        .filter(rating => rating > 0);
      
      const avgRating = validRatings.length > 0 
        ? validRatings.reduce((sum, rating) => sum + rating, 0) / validRatings.length 
        : 0;
      
      console.log(`Average rating: ${avgRating.toFixed(2)}`);
      console.log(`Stars to show: ${Math.round(avgRating)}`);
      
      perfume.comments.forEach((comment, i) => {
        console.log(`  Comment ${i + 1}: rating=${comment.rating}, content="${comment.content}"`);
      });
    }
    
    console.log('\n✅ All perfumes updated with ratings!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

addRatingsDirect();
