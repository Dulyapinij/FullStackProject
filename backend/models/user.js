const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  first_name: { 
    type: String, 
    required: true 
  },
  last_name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    unique: true, 
    required: true,
    lowercase: true
  },
  password: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    enum: ['System Admin', 'HR Officer', 'Employee'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['Active', 'Disabled'], 
    default: 'Active' 
  },
  is_supervisor: { 
    type: Boolean, 
    default: false 
  },
  hr_in_charge: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  github_id: {
    type: String,
    default: null
  },
  totp_secret: {
    type: String,
    default: null
  },
  refresh_token: {
    type: String,
    default: null
  },
  reset_password_token: {
    type: String,
    default: null 
  },
  reset_password_expires: {
    type: Date,
    default: null 
  }
}, { 
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);