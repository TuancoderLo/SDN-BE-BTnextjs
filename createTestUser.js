const mongoose = require('mongoose');
const Member = require('./models/member.model');

async function createTestUser() {
  try {
    await mongoose.connect('mongodb://localhost:27017/assignment-mernstack');
    console.log('Connected to MongoDB');
    
    // Check if user already exists
    let user = await Member.findOne({ email: 'test@example.com' });
    if (user) {
      console.log('User already exists:', user.email);
      return;
    }
    
    // Create test user
    user = new Member({
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
      YOB: 1990,
      gender: true
    });
    
    await user.save();
    console.log('Test user created:', user.email);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createTestUser();
