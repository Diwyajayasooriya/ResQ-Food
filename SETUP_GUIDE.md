# ResQ-Food Setup Guide - React + Express + MongoDB

## ✅ What Has Been Completed

You now have a **fully modern tech stack**:
- ✅ **Frontend**: React.js with React Router
- ✅ **Backend**: Express.js with MongoDB
- ✅ **Database**: MongoDB schema with Mongoose
- ✅ **Authentication**: JWT-based with bcryptjs
- ✅ **Same Look & Feel**: Original design maintained

---

## 🚀 Quick Start (5 minutes)

### 1. Install MongoDB

**Local Installation:**
- Download from: https://www.mongodb.com/try/download/community
- Follow installation guide for Windows
- MongoDB runs on `localhost:27017` by default

**OR Cloud Option (MongoDB Atlas):**
- Go to: https://www.mongodb.com/cloud/atlas
- Create free cluster
- Get connection string (starts with `mongodb+srv://`)

### 2. Start Backend

```bash
cd backend
npm start
```

Expected output:
```
🍽️ ResQ Food AI Platform
==================================================
🌐 Server running at: http://localhost:5000
==================================================
✅ MongoDB connected
```

### 3. Start Frontend (New Terminal)

```bash
cd frontend
npm start
```

Expected output:
```
Compiled successfully!
You can now view resq-food in the browser.
  http://localhost:3000
```

### 4. Test in Browser

Open http://localhost:3000 and test:
- 🏠 View home page with stats
- 📝 Register as restaurant
- 🔑 Login with credentials
- ➕ Add food items
- 🍽️ View available food listings

---

## 🔧 Configuration

### Backend Environment Variables

Edit `backend/.env`:
```env
# Server
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/resqfood
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/resqfood

# Security
JWT_SECRET=change-this-to-a-random-secret-in-production
```

### Frontend API Configuration

The frontend is pre-configured to:
- Call `http://localhost:5000/api` for local development
- Auto-redirect to `/login` when not authenticated
- Store auth token in localStorage

---

## 📁 File Structure Explanation

### Backend (`/backend`)

**Routes** (`/routes`):
- `auth.js` - Register, login, logout
- `food.js` - Add/update/delete food items
- `users.js` - Get restaurants, stats

**Models** (`/models`):
- `User.js` - User schema with password hashing
- `FoodItem.js` - Food item schema with expiry tracking

**Middleware** (`/middleware`):
- `auth.js` - JWT verification for protected routes

**Main** (`server.js`):
- Starts Express server
- Connects to MongoDB
- Sets up routes and CORS

### Frontend (`/frontend/src`)

**Pages** (`/pages`):
- `Home.js` - Landing page with stats
- `Login.js` - Login form
- `Register.js` - Registration with role selection
- `RestaurantDashboard.js` - Add/manage food items
- `CharityDashboard.js` - Charity features (coming soon)
- `Foods.js` - Public food listings
- `Post.js` - Post food landing page

**Components** (`/components`):
- `Navbar.js` - Navigation with user auth state

**Styles**:
- `index.css` - Global styles and CSS variables
- `[PageName].css` - Page-specific styles

---

## 🔑 Key Features

### Authentication ✅
- Register as restaurant or charity
- Login with email/password
- JWT tokens expire after 7 days
- Passwords hashed with bcryptjs (salt rounds: 12)

### Restaurant Dashboard ✅
- Add food items with emojis
- Set quantity in kg or pieces
- Auto-calculate hours until expiry
- Update/delete items
- Real-time stats (total items, weight, expiring soon)

### Food Listings ✅
- View all available food from restaurants
- Shows restaurant name and contact
- Color-coded expiry status (green/yellow/red)
- Responsive card layout

### Database ✅
- User profiles with role-based fields
- Food items linked to restaurants
- Timestamps on all records
- Expiry time tracking

---

## 🧪 Testing Workflow

### Test Restaurant Flow:
1. Register: Name, Email, Password, Select "Restaurant"
2. Fill restaurant details (optional but recommended)
3. Login with credentials
4. Go to Restaurant Dashboard
5. Add food items with expiry times
6. See items appear in "Available Food" page

### Test Charity Flow:
1. Register: Name, Email, Password, Select "Charity"
2. Login with credentials
3. Go to "Available Food" to see restaurant listings

---

## 📊 Database Schema Reference

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed by bcryptjs),
  phone: String,
  address: String,
  role: "restaurant" | "charity",
  isApproved: true (default),
  createdAt: Date,
  
  // Restaurant fields
  restaurantType: "Fine Dining" | "Casual" | "Fast Food" | "Café" | "Other",
  openingHours: String,
  
  // Charity fields
  charityRegistration: String,
  missionStatement: String
}
```

### FoodItems Collection
```javascript
{
  _id: ObjectId,
  restaurantId: ObjectId (Foreign Key to Users),
  foodName: String,
  emoji: String,
  quantityType: "kg" | "pieces",
  quantityKg: Number,
  description: String,
  expiryTime: Date,
  status: "available" | "claimed" | "expired",
  createdAt: Date,
  
  // Virtual fields (calculated)
  hoursLeft: Number (calculated from expiryTime)
}
```

---

## 🛠️ Common Tasks

### Add New Food Item
1. Go to Restaurant Dashboard
2. Fill in food name, select emoji
3. Choose quantity type (kg or pieces)
4. Set expiry date/time
5. Click "Post Surplus Food"
6. Item appears in "Available Food" immediately

### Update Food Item
Currently via delete and re-add (edit coming soon)

### Check Food Statistics
- Home page shows real-time stats
- Restaurant dashboard shows per-user stats

---

## 🔗 API Examples

### Register
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "My Restaurant",
  "email": "restaurant@example.com",
  "password": "securePassword123",
  "role": "restaurant",
  "restaurantType": "Fine Dining",
  "openingHours": "9AM-10PM"
}

Response:
{
  "message": "Registration successful!",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "My Restaurant",
    "email": "restaurant@example.com",
    "role": "restaurant"
  }
}
```

### Login
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "restaurant@example.com",
  "password": "securePassword123"
}

Response:
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### Add Food Item
```bash
POST http://localhost:5000/api/food/restaurant
Authorization: Bearer <token>
Content-Type: application/json

{
  "foodName": "Leftover Pizza",
  "emoji": "🍕",
  "quantityType": "kg",
  "quantityKg": 5,
  "description": "Margherita pizza, 4 hours old",
  "expiryTime": "2026-05-13T22:00:00"
}
```

---

## 🚨 Troubleshooting

### Error: `Cannot GET /api/auth/me`
- ❌ Backend not running
- ✅ Solution: Run `npm start` in backend folder

### Error: `CORS error`
- ❌ Frontend/backend ports mismatch
- ✅ Solution: Ensure frontend runs on 3000, backend on 5000

### Error: `MongoServerError: connect ECONNREFUSED`
- ❌ MongoDB not running
- ✅ Solutions:
  - Start MongoDB service (Windows: Services app)
  - Or use MongoDB Atlas cloud connection
  - Or check MONGODB_URI in .env

### Error: `Invalid token`
- ❌ Token expired or corrupted
- ✅ Solution: Clear localStorage and login again
  ```javascript
  // In browser console
  localStorage.clear()
  // Then refresh page
  ```

### Food items not appearing
- ❌ Check browser console for errors
- ❌ Verify restaurant is logged in
- ✅ Solution: Check network tab in DevTools for API errors

---

## 📈 Next Steps

1. **Test all features** using the workflow above
2. **Customize colors** in `frontend/src/index.css` (--primary, --secondary, etc.)
3. **Add more pages** by creating new components in `src/pages/`
4. **Implement charity dashboard** features
5. **Deploy** to production (see README.md for deployment guide)

---

## 📞 Quick Reference

| Command | Purpose |
|---------|---------|
| `npm start` (backend) | Start Express server |
| `npm start` (frontend) | Start React dev server |
| `npm run build` (frontend) | Build optimized production app |
| `npm install <pkg>` | Add new package |

---

## 🎯 You're Ready!

Your ResQ-Food application is now:
✅ Built with React + Express + MongoDB
✅ Fully styled with the original design
✅ Ready to test with sample data
✅ Ready to deploy to production

**Start the app and begin testing! 🚀**
