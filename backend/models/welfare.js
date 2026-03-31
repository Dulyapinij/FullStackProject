const mongoose = require('mongoose');

const welfareSchema = new mongoose.Schema({
    employee_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'user', 
        required: true 
    },
    type: { 
        type: String, 
        enum: ['Medical', 'Leave', 'Family'], 
        required: true 
    },
    details: { type: String, required: true },
    reference_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Welfare',
        default: null
    },
    version: { type: Number, default: 1 }
}, { timestamps: true });

module.exports = mongoose.model('Welfare', welfareSchema);