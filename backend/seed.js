require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/user'); 

const seedUsers = async () => {
  try {
    const { MONGO_URI } = process.env;
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await User.deleteMany({});
    console.log('Cleared existing users...');

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash('Password@123', saltRounds);

    const usersToCreate = [
        { first_name: 'One', last_name: 'Penad', email: 'admin1@system.com', password: hashedPassword, role: 'System Admin' },
        { first_name: 'Two', last_name: 'Aduay', email: 'admin2@system.com', password: hashedPassword, role: 'System Admin' },

        { first_name: 'Suni', last_name: 'Au', email: 'hr1@system.com', password: hashedPassword, role: 'HR Officer' },
        { first_name: 'Jesi', last_name: 'Wang', email: 'hr2@system.com', password: hashedPassword, role: 'HR Officer' },

        { first_name: 'Pantai', last_name: 'Sai', email: 'sup1@system.com', password: hashedPassword, role: 'Employee', is_supervisor: true },
        { first_name: 'Kampang', last_name: 'Kaow', email: 'sup2@system.com', password: hashedPassword, role: 'Employee', is_supervisor: true },

        { first_name: 'To', last_name: 'Mai', email: 'emp1@system.com', password: hashedPassword, role: 'Employee', is_supervisor: false },
        { first_name: 'Maitee', last_name: 'Tee', email: 'emp2@system.com', password: hashedPassword, role: 'Employee', is_supervisor: false },
        { first_name: 'Bor', last_name: 'Nhang', email: 'emp3@system.com', password: hashedPassword, role: 'Employee', is_supervisor: false },
        { first_name: 'Peng', last_name: 'Fun', email: 'emp4@system.com', password: hashedPassword, role: 'Employee', is_supervisor: false }
    ];

    await User.insertMany(usersToCreate);
    console.log(`Successfully seeded ${usersToCreate.length} users!`);

    mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedUsers();