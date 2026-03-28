const mongoose = require('mongoose');

const foodSchema = mongoose.Schema({
  title: { type: String, required: true },
  quantity: { type: Number, required: true },
  expiryTime: { type: Date, required: true },
  manufacturingDate: { type: Date, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ngoId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: {
    type: String,
    enum: ["LISTED", "MATCHED", "ASSIGNED", "PICKED", "DELIVERED"],
    default: "LISTED"
  },
  safetyStatus: {
    type: String,
    enum: ["SAFE", "MODERATE", "LOW", "URGENT", "EXPIRED"],
    default: "SAFE"
  },
  safetyScore: { type: Number, default: 0 },
  isVerifiedByDonor: { type: Boolean, default: false },
  image: { type: String },
  transactionHash: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Food', foodSchema);
