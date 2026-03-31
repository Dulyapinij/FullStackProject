const mongoose = require('mongoose');

const learningMaterialSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String 
  },
  document_url: { 
    type: String, 
    required: true
  },
  created_by: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true // HR คนไหนเป็นคนอัปโหลด
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('LearningMaterial', learningMaterialSchema);