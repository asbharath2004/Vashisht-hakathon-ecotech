const mongoose = require('mongoose');
const User = require('./models/userModel');
const Food = require('./models/foodModel');
require('dotenv').config();

const test = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOne({ email: 'a2b@gmail.com' });
    if (!user) {
        console.log('User not found!');
        process.exit();
    }
    const foods = await Food.find({ donorId: user._id });
    const allFoodsCount = await Food.countDocuments();
    console.log('--- TEST RESULTS ---');
    console.log('Donor:', user.name, '(', user.role, ')');
    console.log('Donor ID:', user._id);
    console.log('Food Count for this Donor:', foods.length);
    console.log('Total Foods in DB:', allFoodsCount);
    process.exit();
};

test();
