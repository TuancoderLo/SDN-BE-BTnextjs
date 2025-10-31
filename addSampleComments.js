const mongoose = require('mongoose');
const Perfume = require('./models/perfume.model');
const Member = require('./models/member.model');

async function addSampleComments() {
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
    
    // Find the perfume
    const perfume = await Perfume.findById('68edd0786842e4c856350596');
    if (!perfume) {
      console.log('Perfume not found');
      return;
    }
    
    // Add sample comments
    const sampleComments = [
      {
        rating: 5,
        content: 'Amazing fragrance! Long lasting and perfect for daily wear.',
        author: member._id
      },
      {
        rating: 4,
        content: 'Great scent, but a bit expensive. Worth it though.',
        author: member._id
      },
      {
        rating: 5,
        content: 'Love this perfume! My girlfriend loves it too.',
        author: member._id
      }
    ];
    
    // Add comments to perfume
    perfume.comments.push(...sampleComments);
    await perfume.save();
    
    console.log('Added', sampleComments.length, 'comments to perfume:', perfume.perfumeName);
    
    // Verify comments were added
    const updatedPerfume = await Perfume.findById('68edd0786842e4c856350596')
      .populate('comments.author', 'name email');
    
    console.log('Updated perfume comments:', updatedPerfume.comments.length);
    console.log('Comments:', JSON.stringify(updatedPerfume.comments, null, 2));
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addSampleComments();
