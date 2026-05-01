const mongoose = require('mongoose');
const admin = require('./config/firebase');
const User = require('./models/User');
require('dotenv').config();

const seedUsers = async () => {
  try {
    // Connect to DB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/taskmanager');
    console.log('Connected to MongoDB for seeding...');

    const usersToCreate = [
      { email: 'admin@test.com', password: 'password123', name: 'Admin User', role: 'admin' },
      { email: 'member@test.com', password: 'password123', name: 'Standard Member', role: 'member' }
    ];

    for (let u of usersToCreate) {
      let firebaseUser;
      try {
        // Check if user already exists in Firebase by email
        firebaseUser = await admin.auth().getUserByEmail(u.email);
        console.log(`Firebase user ${u.email} already exists.`);
        // If we want to reset password
        await admin.auth().updateUser(firebaseUser.uid, { password: u.password });
      } catch (err) {
        if (err.code === 'auth/user-not-found') {
          // Create in Firebase
          firebaseUser = await admin.auth().createUser({
            email: u.email,
            password: u.password,
            displayName: u.name,
          });
          console.log(`Created Firebase user: ${u.email}`);
        } else {
          throw err;
        }
      }

      // Upsert in MongoDB
      await User.findOneAndUpdate(
        { email: u.email },
        { 
          firebaseUid: firebaseUser.uid,
          name: u.name,
          email: u.email,
          role: u.role
        },
        { upsert: true, new: true }
      );
      console.log(`Upserted MongoDB user: ${u.email} with role: ${u.role}`);
    }

    console.log('\n✅ Seeding complete!');
    console.log('You can now log in to the frontend using:');
    console.log('Admin: admin@test.com / password123');
    console.log('Member: member@test.com / password123\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();
