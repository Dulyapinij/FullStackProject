const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true // หัวข้องาน
  },
  description: { 
    type: String // รายละเอียดงาน
  },
  assignees: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
    // 1 งานมอบหมายได้หลายคน
  }],
  deadline: { 
    type: Date, 
    required: true // วันกำหนดส่ง
  },
  status: { 
    type: String, 
    enum: ['Ongoing', 'Completed'], 
    default: 'Ongoing' // ค่าเริ่มต้นคือ Ongoing กำลังดำเนินงาน
  },
  assigned_by: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
    // เก็บว่า Supervisor คนไหนเป็นคนสั่งงานนี้
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Task', taskSchema);