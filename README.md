# Smart FoodBridge 🍱

Connecting Surplus Food with Those in Need using Real-time Matching and Blockchain Verification.

## 🚀 Overview
Smart FoodBridge is a production-ready MERN stack application designed to combat food waste. It connects restaurants (Donors) with NGOs and Volunteers to ensure surplus food reaches recipients efficiently and safely.

### Key Features
- **Real-time Matching Engine**: Automatically connects food listings to the nearest NGO using Haversine distance and expiry time scoring.
- **Volunteer Assignment**: Assigns the closest available volunteer for pickup and delivery.
- **Blockchain Verification**: Generates unique transaction hashes upon delivery to ensure transparency and trust.
- **Smart Dashboard**: Real-time impact tracking (Food Saved, People Fed, CO₂ Reduced).
- **AI-Powered Safety Score**: Simulated AI inspection to verify food quality.
- **Haversine Formula**: Precise distance calculations for optimal matching.

---

## 🛠️ Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Framer Motion, Axios, Lucide Icons.
- **Backend**: Node.js, Express.js, JWT, Bcrypt.
- **Database**: MongoDB Atlas.

---

## 🏗️ Project Structure
- **/client**: React frontend with Tailwind CSS.
- **/server**: Node.js API with modular architecture (Models, Controllers, Routes, Middleware).

---

## 🚦 Getting Started

### Prerequisites
- Node.js (v14+)
- MongoDB Atlas account

### 1. Setup Backend
```bash
cd server
npm install
npm run dev
```
*Note: Create a `.env` file in the server directory with your MONGO_URI and JWT_SECRET.*

### 2. Setup Frontend
```bash
cd client
npm install
npm run dev
```

---

## 📝 Demo Flow
1. **Signup**: Register as a **Donor** (Restaurant).
2. **Add Food**: Enter food details or use the "AI Auto-Fill" button.
3. **Matching**: The system automatically assigns a nearby NGO and Volunteer.
4. **Log in as Volunteer**: See your assigned task.
5. **Pick & Deliver**: Update the status. Watch the Blockchain hash being generated.
6. **Dashboard**: View the global impact metrics updated in real-time.

---

## 🌍 Impact Calculation
- **Total Food Saved**: Sum of quantity for all `DELIVERED` food.
- **People Fed**: `quantity / 0.5`
- **CO₂ Reduced**: `quantity * 2.5` kg

---

Developed for 36-hour Hackathon demo readiness. ⚡
