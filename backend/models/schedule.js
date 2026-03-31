const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  employee_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  work_date: { 
    type: Date, 
    required: true 
    // วันที่ต้องเข้างาน
  },
  assigned_by: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
    // Supervisor ที่เป็นคนจัดตารางวันนี้ให้
  }
}, { 
  timestamps: true 
});

// พนักงานคนนั้นๆห้ามถูกจัดตารางงานซ้ำในวันเดียวกัน
scheduleSchema.index({ employee_id: 1, work_date: 1 }, { unique: true });

module.exports = mongoose.model('Schedule', scheduleSchema);