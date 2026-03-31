require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/user');
const AuditLog = require('./models/auditLog');

const seedAdmin = async () => {
    try {
        // เชื่อมต่อ Database
        const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/welfare_db';
        await mongoose.connect(uri);
        console.log('Connected to DB, preparing to seed...');

        await User.deleteMany({});
        await AuditLog.deleteMany({});
        // const Task = require('./models/Task');
        // const Schedule = require('./models/Schedule');
        // await Task.deleteMany({});
        // await Schedule.deleteMany({});
        console.log('🧹 Cleared old users and logs...');

        // เข้ารหัสผ่าน
        const hashedPassword = await bcrypt.hash('admin123', 10);

        // สร้าง System Admin คนใหม่
        const adminUser = await User.create({
            first_name: 'Super',
            last_name: 'Admin',
            email: 'admin@system.com',
            password: hashedPassword,
            role: 'System Admin'
        });

        console.log('System Admin created successfully!');
        console.log(`Email: ${adminUser.email}`);
        console.log(`Password: admin123`);
        process.exit(0);

    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedAdmin();