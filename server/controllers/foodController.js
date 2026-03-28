const Food = require('../models/foodModel');
const User = require('../models/userModel');
const calculateDistance = require('../utils/haversine');
const crypto = require('crypto');

const generateBlockchainHash = () => {
  return '0x' + crypto.randomBytes(20).toString('hex');
};

const matchFoodToNGO = async (food) => {
  const ngos = await User.find({ role: 'ngo' });
  if (ngos.length === 0) return null;

  let bestNGO = null;
  let minScore = Infinity;

  const now = new Date();
  const timeToExpiry = (new Date(food.expiryTime) - now) / (1000 * 60 * 60); // hours

  for (const ngo of ngos) {
    const distance = calculateDistance(food.location.lat, food.location.lng, ngo.location.lat, ngo.location.lng);
    // score = (distance * 0.5) + (timeToExpiry * 0.5)
    // Actually, smaller score is better. Distance should be low. Expiry is constant for all NGOs.
    // Wait, the prompt says select NGO with lowest score.
    // score = (distance * 0.5) + (timeToExpiry * 0.5)
    // If we want nearest, distance * 0.5 makes sense. timeToExpiry * 0.5 is constant for all NGOs for a single food item.
    // So it basically picks the nearest NGO.
    const score = (distance * 0.5) + (timeToExpiry * 0.5);

    if (score < minScore) {
      minScore = score;
      bestNGO = ngo;
    }
  }

  if (bestNGO) {
    food.ngoId = bestNGO._id;
    food.status = 'MATCHED';
    await food.save();
    return bestNGO;
  }
};

const assignVolunteer = async (food) => {
  const volunteers = await User.find({ role: 'volunteer' });
  if (volunteers.length === 0) return null;

  let bestVolunteer = null;
  let minDistance = Infinity;

  for (const vol of volunteers) {
    const distance = calculateDistance(food.location.lat, food.location.lng, vol.location.lat, vol.location.lng);
    if (distance < minDistance) {
      minDistance = distance;
      bestVolunteer = vol;
    }
  }

  if (bestVolunteer) {
    food.volunteerId = bestVolunteer._id;
    food.status = 'ASSIGNED';
    await food.save();
    return bestVolunteer;
  }
};

const addFood = async (req, res) => {
  try {
    const { title, quantity, expiryTime, manufacturingDate, location, isVerifiedByDonor } = req.body;

    // Handle Location parsing (from FormData string)
    let parsedLocation = location;
    if (typeof location === 'string') {
      try {
        parsedLocation = JSON.parse(location);
      } catch (e) {
        return res.status(400).json({ message: "Invalid location format" });
      }
    }

    const expTime = new Date(expiryTime);
    const now = new Date();

    // 1. Image Data handling
    const imagePath = req.file ? req.file.filename : '';

    // 2. AI Safety Score Generation (Simulated)
    // Range 75-95 as requested
    const safetyScore = Math.floor(Math.random() * (95 - 75 + 1)) + 75;

    // 3. Safety Status Logic
    // 85–95 → SAFE, 75–84 → MODERATE, <75 → LOW
    let safetyStatus = "LOW";
    if (safetyScore >= 85) safetyStatus = "SAFE";
    else if (safetyScore >= 75) safetyStatus = "MODERATE";

    // 4. Create Food
    const food = await Food.create({
      title,
      quantity: Number(quantity),
      expiryTime: expTime,
      manufacturingDate: new Date(manufacturingDate),
      location: parsedLocation,
      donorId: req.user._id,
      image: imagePath,
      safetyScore,
      safetyStatus,
      isVerifiedByDonor: isVerifiedByDonor === 'true' || isVerifiedByDonor === true
    });

    if (food) {
      // Trigger Matching & Assignment logic
      await matchFoodToNGO(food);
      await assignVolunteer(food);
      
      console.log(`📸 Image Analysis Complete: ${safetyStatus} (${safetyScore}%) for ${title}`);
      res.status(201).json(food);
    } else {
      res.status(400).json({ message: 'Error adding food' });
    }
  } catch (error) {
    console.error("Add food error:", error);
    res.status(500).json({ message: error.message || 'Server error adding food' });
  }
};



const getFood = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'donor') query = { donorId: req.user._id };
    else if (req.user.role === 'ngo') query = { ngoId: req.user._id };
    else if (req.user.role === 'volunteer') query = { volunteerId: req.user._id };

    // Fetch food sorted by newest first
    const foods = await Food.find(query)
      .sort({ createdAt: -1 })
      .populate('donorId ngoId volunteerId');
      
    res.json(foods);
  } catch (error) {
    console.error("Fetch food error:", error);
    res.status(500).json({ message: 'Error fetching food data' });
  }
};


const pickFood = async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (food) {
    food.status = 'PICKED';
    await food.save();
    res.json(food);
  } else {
    res.status(404).json({ message: 'Food not found' });
  }
};

const deliverFood = async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (food) {
    food.status = 'DELIVERED';
    food.transactionHash = generateBlockchainHash();
    await food.save();
    res.json(food);
  } else {
    res.status(404).json({ message: 'Food not found' });
  }
};

module.exports = { addFood, getFood, pickFood, deliverFood };
