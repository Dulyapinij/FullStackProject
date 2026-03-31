const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  user_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
    // ใครเป็นคนทำ Action นี้
  },
  action: { 
    type: String, 
    required: true 
    // เช่น 'CREATE_HR', 'ASSIGN_TASK', 'DISABLE_USER'
  },
  target_user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
    // คนที่ถูกกระทำ
  },
  details: { 
    type: mongoose.Schema.Types.Mixed, 
    default: {} 
    // เวลาดึงข้อมูล ค่อยไปเขียน Logic บังคับว่า Admin เห็นแค่ไหน HR เห็นแค่ไหน
  }
}, { 
  timestamps: { createdAt: true, updatedAt: false }
});

module.exports = mongoose.model('auditLog', auditLogSchema);