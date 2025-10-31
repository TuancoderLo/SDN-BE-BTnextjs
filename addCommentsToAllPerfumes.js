const mongoose = require('mongoose');
const Perfume = require('./models/perfume.model');
const Member = require('./models/member.model');

async function addCommentsToAllPerfumes() {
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
      
      // Add sample comments based on perfume
      const sampleComments = [
        {
          rating: Math.floor(Math.random() * 3) + 3, // 3-5 stars
          content: `Great ${perfume.perfumeName}! Love the scent and longevity.`,
          author: member._id
        },
        {
          rating: Math.floor(Math.random() * 2) + 4, // 4-5 stars
          content: `Perfect for ${perfume.targetAudience === 'male' ? 'men' : perfume.targetAudience === 'female' ? 'women' : 'everyone'}. Highly recommend!`,
          author: member._id
        }
      ];
      
      // Add more comments for some perfumes
      if (perfume.perfumeName === 'Chanel No. 5') {
        sampleComments.push({
          rating: 5,
          content: 'Classic and timeless! A must-have in every collection.',
          author: member._id
        });
        sampleComments.push({
          rating: 4,
          content: 'Beautiful floral notes, perfect for special occasions.',
          author: member._id
        });
      }
      
      if (perfume.perfumeName === 'Black Orchid') {
        sampleComments.push({
          rating: 5,
          content: 'Mysterious and luxurious! Perfect for evening wear.',
          author: member._id
        });
      }
      
      // Add comments to perfume
      perfume.comments.push(...sampleComments);
      await perfume.save();
      
      console.log(`Added ${sampleComments.length} comments to ${perfume.perfumeName}`);
    }
    
    console.log('All perfumes updated with comments!');
    
    // Verify by checking one perfume
    const testPerfume = await Perfume.findOne({ perfumeName: 'Chanel No. 5' })
      .populate('comments.author', 'name email');
    
    if (testPerfume) {
      console.log(`\nTest perfume: ${testPerfume.perfumeName}`);
      console.log(`Comments count: ${testPerfume.comments.length}`);
      testPerfume.comments.forEach((comment, i) => {
        console.log(`Comment ${i + 1}: rating=${comment.rating}, content="${comment.content}"`);
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addCommentsToAllPerfumes();
