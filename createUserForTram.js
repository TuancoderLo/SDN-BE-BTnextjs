const mongoose = require('mongoose');
const Member = require('./models/member.model');
const bcrypt = require('bcrypt');

async function createUserForTram() {
  try {
    await mongoose.connect('mongodb://localhost:27017/assignment-mernstack');
    console.log('Connected to MongoDB');
    
    // Check if user already exists
    let user = await Member.findOne({ email: 'tramcung622@gmai.com' });
    if (user) {
      console.log('User already exists:', user.email);
      return;
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    // Create user for Tram
    user = new Member({
      email: 'tramcung622@gmai.com',
      password: hashedPassword,
      name: 'Tram Cung',
      YOB: 1995,
      gender: false
    });
    
    await user.save();
    console.log('User created for Tram:', user.email);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createUserForTram();
