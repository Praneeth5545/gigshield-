# 🛡️ GigShield — AI-Powered Parametric Insurance for Gig Workers

> Guidewire DEVTrails 2026 Hackathon Submission
> Protecting India's food delivery workers from income loss due to external disruptions.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm

### 1. Clone & Setup

```bash
git clone <repo-url>
cd gigshield
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # Fill in your MongoDB URI
npm run dev
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm start
```

### 4. Access
- **Worker App**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin
- **Backend API**: http://localhost:5000

---

## 📁 Project Structure

```
gigshield/
├── backend/
│   ├── server.js               # Express server entry
│   ├── routes/
│   │   ├── auth.js             # Register / Login / Logout
│   │   ├── premium.js          # Premium calculation
│   │   ├── disruptions.js      # Disruption simulation & monitoring
│   │   ├── claims.js           # Claim processing engine
│   │   └── dashboard.js        # Admin analytics
│   ├── models/
│   │   ├── Worker.js
│   │   ├── Session.js
│   │   ├── Policy.js
│   │   ├── Claim.js
│   │   ├── Disruption.js
│   │   └── FraudAlert.js
│   ├── services/
│   │   ├── riskEngine.js       # AI risk scoring
│   │   ├── claimEngine.js      # Claim trigger logic
│   │   ├── fraudDetection.js   # Fraud detection
│   │   ├── payoutSimulator.js  # Mock Razorpay UPI
│   │   └── behavioralBaseline.js
│   ├── mock-data/
│   │   └── disruptions.json    # Sample disruption events
│   └── middleware/
│       └── auth.js
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── Register.jsx
        │   ├── Login.jsx
        │   ├── Dashboard.jsx
        │   └── Admin.jsx
        ├── components/
        │   ├── DisruptionAlert.jsx
        │   ├── ClaimCard.jsx
        │   ├── PremiumWidget.jsx
        │   ├── PolicyCard.jsx
        │   └── Navbar.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── services/
            └── api.js
```

---

## 🔑 .env Reference

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gigshield
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

---

## 🧠 Core Business Logic

### Premium Formula
```
Weekly Premium = 1.8% × Average Weekly Earning × Zone Risk Multiplier
Zone Multipliers: Low=0.9 | Medium=1.0 | High=1.2
Cap: ±15% change per week
```

### Claim Formula
```
Payout = Hourly Earning × Disruption Duration Overlap (hours)
Example: ₹80/hr × 2.3 hrs = ₹184
```

### Disruption Triggers
- Heavy Rain (>50mm/hr)
- Flood Alert
- Curfew / Strike
- Severe Pollution (AQI > 300)
- App Downtime (>45 min)

---

## 📽️ Demo Scenarios

1. Register as a Swiggy delivery worker in Coimbatore
2. Login to start active session
3. Go to Admin → Simulate a heavy rain disruption
4. Watch automatic claim trigger on worker dashboard
5. See instant UPI payout credited

---

## 🛡️ Coverage Exclusions (Per Guidewire Rules)
- ❌ No health insurance
- ❌ No accident coverage
- ❌ No vehicle repair
- ✅ Income loss ONLY
