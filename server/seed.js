const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/userModel');
const Food = require('./models/foodModel');

dotenv.config();

const usersData = [
  { "name": "A2B Restaurant", "email": "a2b@gmail.com", "password": "123456", "role": "donor", "location": { "lat": 13.0827, "lng": 80.2707 }, "trustScore": 5 },
  { "name": "Saravana Bhavan", "email": "saravana@gmail.com", "password": "123456", "role": "donor", "location": { "lat": 9.9252, "lng": 78.1198 }, "trustScore": 4 },
  { "name": "Madurai NGO Trust", "email": "ngo1@gmail.com", "password": "123456", "role": "ngo", "location": { "lat": 9.93, "lng": 78.12 }, "trustScore": 5 },
  { "name": "Chennai Helping Hands", "email": "ngo2@gmail.com", "password": "123456", "role": "ngo", "location": { "lat": 13.08, "lng": 80.27 }, "trustScore": 5 },
  { "name": "Volunteer Raj", "email": "vol1@gmail.com", "password": "123456", "role": "volunteer", "location": { "lat": 13.05, "lng": 80.25 }, "trustScore": 4 },
  { "name": "Volunteer Priya", "email": "vol2@gmail.com", "password": "123456", "role": "volunteer", "location": { "lat": 9.92, "lng": 78.11 }, "trustScore": 5 },
  { "name": "Hotel Taj", "email": "taj@gmail.com", "password": "123456", "role": "donor", "location": { "lat": 12.97, "lng": 77.59 }, "trustScore": 5 },
  { "name": "Coimbatore NGO", "email": "ngo3@gmail.com", "password": "123456", "role": "ngo", "location": { "lat": 11.0168, "lng": 76.9558 }, "trustScore": 4 },
  { "name": "Volunteer Arun", "email": "vol3@gmail.com", "password": "123456", "role": "volunteer", "location": { "lat": 11.01, "lng": 76.95 }, "trustScore": 4 },
  { "name": "Food Paradise", "email": "food@gmail.com", "password": "123456", "role": "donor", "location": { "lat": 10.7905, "lng": 78.7047 }, "trustScore": 5 }
];

const foodData = [
  { "title": "Veg Meals", "quantity": 20, "expiryTime": "2026-03-29T18:00:00Z", "location": { "lat": 13.0827, "lng": 80.2707 }, "status": "LISTED", "safetyScore": 85 },
  { "title": "Idli", "quantity": 50, "expiryTime": "2026-03-29T12:00:00Z", "location": { "lat": 9.9252, "lng": 78.1198 }, "status": "MATCHED", "safetyScore": 90 },
  { "title": "Rice Packets", "quantity": 30, "expiryTime": "2026-03-29T15:00:00Z", "location": { "lat": 12.97, "lng": 77.59 }, "status": "ASSIGNED", "safetyScore": 88 },
  { "title": "Chapati", "quantity": 25, "expiryTime": "2026-03-29T14:00:00Z", "location": { "lat": 11.0168, "lng": 76.9558 }, "status": "PICKED", "safetyScore": 80 },
  { "title": "Biryani", "quantity": 40, "expiryTime": "2026-03-29T20:00:00Z", "location": { "lat": 10.7905, "lng": 78.7047 }, "status": "DELIVERED", "safetyScore": 92 },
  { "title": "Sambar Rice", "quantity": 15, "expiryTime": "2026-03-29T13:00:00Z", "location": { "lat": 13.05, "lng": 80.25 }, "status": "LISTED", "safetyScore": 85 },
  { "title": "Curd Rice", "quantity": 18, "expiryTime": "2026-03-29T16:00:00Z", "location": { "lat": 9.93, "lng": 78.12 }, "status": "MATCHED", "safetyScore": 87 },
  { "title": "Dosa Batter", "quantity": 10, "expiryTime": "2026-03-29T17:00:00Z", "location": { "lat": 11.01, "lng": 76.95 }, "status": "ASSIGNED", "safetyScore": 89 },
  { "title": "Paneer Curry", "quantity": 12, "expiryTime": "2026-03-29T19:00:00Z", "location": { "lat": 13.08, "lng": 80.27 }, "status": "PICKED", "safetyScore": 91 },
  { "title": "Poori", "quantity": 22, "expiryTime": "2026-03-29T11:00:00Z", "location": { "lat": 12.97, "lng": 77.59 }, "status": "DELIVERED", "safetyScore": 84 }
];

const seedData = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    
    // 1. Delete old data
    await User.deleteMany({});
    await Food.deleteMany({});
    console.log("🗑️  Old Data Deleted Successfully");

    // 2. Prepare Users with Hashed Passwords
    const salt = await bcrypt.genSalt(10);
    const usersToInsert = [];

    for (const u of usersData) {
      const hashedPassword = await bcrypt.hash(u.password, salt);
      usersToInsert.push({ ...u, password: hashedPassword });
    }

    // Insert directly into the collection to bypass pre-save hooks
    const insertedUsers = await User.insertMany(usersToInsert);
    console.log("👥  10 Users Seeded Successfully (Manual Hashing)");

    const donors = insertedUsers.filter(u => u.role === 'donor');
    const ngos = insertedUsers.filter(u => u.role === 'ngo');
    const volunteers = insertedUsers.filter(u => u.role === 'volunteer');


    // 3. Insert Food Items (linking to users)
    for (let i = 0; i < foodData.length; i++) {
        const item = foodData[i];
        const donor = donors[i % donors.length];
        const ngo = ngos[i % ngos.length];
        const volunteer = volunteers[i % volunteers.length];

        await Food.create({
            ...item,
            donorId: donor._id,
            ngoId: item.status !== "LISTED" ? ngo._id : null,
            volunteerId: (item.status === "ASSIGNED" || item.status === "PICKED" || item.status === "DELIVERED") ? volunteer._id : null,
            transactionHash: item.status === "DELIVERED" ? `0x${Math.random().toString(16).substr(2, 40)}` : null
        });
    }

    console.log("🍱  10 Food Items Seeded Successfully");
    console.log("✨  Data Seeded Successfully");
    process.exit();
  } catch (error) {
    console.error("❌  Error seeding data:", error);
    process.exit(1);
  }
};

seedData();
