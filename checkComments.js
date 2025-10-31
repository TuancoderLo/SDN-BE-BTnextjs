const mongoose = require('mongoose');
const Perfume = require('./models/perfume.model');

async function checkComments() {
  try {
    await mongoose.connect('mongodb://localhost:27017/assignment-mernstack');
    console.log('Connected to MongoDB');
    
    const perfume = await Perfume.findById('68edd0786842e4c856350596')
      .populate('comments.author', 'name email');
    
    if (perfume) {
      console.log('Perfume found:', perfume.perfumeName);
      console.log('Comments count:', perfume.comments.length);
      console.log('Comments:', JSON.stringify(perfume.comments, null, 2));
    } else {
      console.log('Perfume not found');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkComments();
