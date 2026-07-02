# ResQ-Food - Food Waste Reduction Platform

## 🍽️ Project Overview
ResQ-Food is an AI-powered platform connecting restaurants with charities to reduce food waste and feed communities. This version uses modern web technologies for a scalable, production-ready solution.

## 🏗️ Tech Stack

### Frontend
- **React.js 18** - Modern UI library with hooks
- **React Router DOM 6** - Client-side routing
- **Axios** - HTTP client for API requests
- **CSS3** - Modern styling with CSS variables and Grid/Flexbox

### Backend
- **Node.js + Express.js** - Fast, scalable server
- **MongoDB + Mongoose** - NoSQL database with schema validation
- **JWT (jsonwebtoken)** - Secure authentication
- **bcryptjs** - Password hashing
- **Express-validator** - Input validation
- **CORS** - Cross-origin resource sharing

### Database
- **MongoDB** - Document-based NoSQL database
  - Collections: Users, FoodItems
  - Indexes on email and expiry times for performance

---

## 📁 Project Structure

```
ResQ-Food/
├── backend/                    # Express.js API Server
│   ├── server.js              # Main server entry point
│   ├── package.json           # Backend dependencies
│   ├── .env                   # Environment variables
│   ├── middleware/            # Express middleware
│   │   └── auth.js            # JWT authentication
│   ├── models/                # Mongoose schemas
│   │   ├── User.js            # User model
│   │   └── FoodItem.js        # Food item model
│   ├── routes/                # API endpoints
│   │   ├── auth.js            # /api/auth/*
│   │   ├── food.js            # /api/food/*
│   │   └── users.js           # /api/users/*
│   └── node_modules/          # Dependencies
│
├── frontend/                  # React.js App
│   ├── public/
│   │   └── index.html         # HTML entry point
│   ├── src/
│   │   ├── index.js           # React DOM render
│   │   ├── App.js             # Main app component
│   │   ├── App.css            # Global styles
│   │   ├── index.css          # Root styles & CSS variables
│   │   ├── components/        # Reusable components
│   │   │   ├── Navbar.js      # Navigation bar
│   │   │   └── Navbar.css
│   │   ├── pages/             # Page components
│   │   │   ├── Home.js        # Landing page
│   │   │   ├── Login.js       # Login page
│   │   │   ├── Register.js    # Registration page
│   │   │   ├── Dashboard.js   # Auth check & redirect
│   │   │   ├── RestaurantDashboard.js
│   │   │   ├── CharityDashboard.js
│   │   │   ├── Foods.js       # Food listings
│   │   │   ├── Post.js        # Post food page
│   │   │   └── *.css
│   │   └── node_modules/
│   └── package.json
│
└── README.md                  # This file
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 14+ (includes npm)
- **MongoDB** 4.4+ (local or MongoDB Atlas cloud)
- **Git** (optional)

### Backend Setup

1. **Navigate to backend:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure .env:**
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/resqfood
   JWT_SECRET=your-secret-key-change-in-production
   ```

4. **Start server:**
   ```bash
   npm start
   ```
   Runs on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   ```
   Opens at `http://localhost:3000`

---

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (requires token)
- `POST /api/auth/logout` - User logout

### Food Management
- `GET /api/food/listings` - Get all available food
- `GET /api/food/restaurant` - Get user's food items (restaurant only)
- `POST /api/food/restaurant` - Add new food item
- `PUT /api/food/restaurant/:id` - Update food item
- `DELETE /api/food/restaurant/:id` - Delete food item

### Users & Stats
- `GET /api/users/restaurants` - Get all restaurants
- `GET /api/users/stats` - Get platform statistics

---

## 🔐 Authentication Flow

1. Register/login via React form
2. Backend validates and returns JWT token
3. Token stored in localStorage
4. Requests include: `Authorization: Bearer <token>`
5. Backend middleware verifies token on protected routes

---

## 🗄️ Database Schema

### Users
```javascript
{
  name, email, password (hashed), phone, address,
  role ("restaurant" | "charity"), isApproved, createdAt,
  restaurantType, openingHours,  // for restaurants
  charityRegistration, missionStatement  // for charities
}
```

### FoodItems
```javascript
{
  restaurantId, foodName, emoji, quantityType,
  quantityKg, description, expiryTime,
  status ("available" | "claimed" | "expired"), createdAt
}
```

---

## 🎨 Design System

**Colors**: Orange (#F59E0B), Blue (#3B82F6), Purple (#8B5CF6)
**Responsive**: Mobile, tablet, desktop optimized
**Components**: Navbar, forms, cards, grids, modals

---

## 🔧 Running Both Services

**Terminal 1:**
```bash
cd backend && npm start
```

**Terminal 2:**
```bash
cd frontend && npm start
```

---

## 📦 Building for Production

### Backend
Set production environment variables and deploy to Node.js hosting (Heroku, Railway, etc.)

### Frontend
```bash
npm run build
```
Deploy `build/` folder to static hosting (Vercel, Netlify, etc.)

---

## 📚 Tech Stack Details

- **Frontend**: React 18 with hooks, CSS Grid/Flexbox, Axios
- **Backend**: Express.js, MongoDB/Mongoose, JWT
- **Authentication**: bcryptjs password hashing, JWT tokens
- **Validation**: express-validator on backend
- **Styling**: CSS3 variables, modern responsive design

---

## ✅ Features Implemented

✅ User registration (restaurant & charity roles)
✅ Secure JWT-based authentication
✅ Restaurant dashboard - add/manage food items
✅ Public food listings with real-time data
✅ Platform statistics
✅ Responsive design
✅ Input validation
✅ Error handling

---

## 🚧 Coming Soon

- Charity dashboard features
- Food claiming system
- Advanced filtering/search
- Real-time notifications
- Payment integration

---

## 🐛 Troubleshooting

**Backend won't connect to MongoDB**: Verify MONGODB_URI in .env
**CORS errors**: Check origins in server.js match your frontend URL
**Frontend API calls failing**: Ensure backend is running on port 5000
**Auth not working**: Clear localStorage and re-login

---

**Version**: 2.0 (React + Express + MongoDB)
**Last Updated**: May 2026
