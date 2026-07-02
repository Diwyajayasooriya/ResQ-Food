# ✅ ResQ-Food Setup Checklist

Complete these steps to verify your migration is working correctly.

---

## 📋 Pre-Setup

- [ ] Node.js installed? (`node --version` should show 14+)
- [ ] npm installed? (`npm --version` should show 6+)
- [ ] MongoDB installed or MongoDB Atlas account created?
- [ ] Terminal/PowerShell ready with 2 windows?

---

## 🔧 Backend Setup (5 minutes)

- [ ] Navigate to `/backend` folder
- [ ] Run `npm install` (should add ~140 packages)
- [ ] Create/update `.env` file with:
  ```env
  PORT=5000
  MONGODB_URI=mongodb://localhost:27017/resqfood
  JWT_SECRET=your-secret-key
  ```
- [ ] Start backend: `npm start`
- [ ] See message: `✅ Server running at: http://localhost:5000`
- [ ] See message: `✅ MongoDB connected`

---

## 🎨 Frontend Setup (3 minutes)

- [ ] Open new terminal, navigate to `/frontend`
- [ ] Run `npm install` (should add ~1500 packages)
- [ ] Start frontend: `npm start`
- [ ] Browser opens automatically to `http://localhost:3000`
- [ ] See ResQ-Food home page with hero image

---

## 🧪 Feature Testing

### Homepage
- [ ] Home page loads with hero section
- [ ] Stats cards display (0 restaurants, 0 charities initially)
- [ ] Navigation bar visible at top
- [ ] Responsive on mobile (reduce browser width)

### Registration Flow
- [ ] Click "Register" or "Get Started"
- [ ] See role selection (Restaurant / Charity)
- [ ] Select "Restaurant"
- [ ] Fill in form:
  - [ ] Name: "Test Restaurant"
  - [ ] Email: "test@restaurant.com"
  - [ ] Password: "password123"
  - [ ] Phone: "+1-555-0123"
  - [ ] Address: "123 Main St"
  - [ ] Restaurant Type: "Fine Dining"
  - [ ] Opening Hours: "9AM-10PM"
- [ ] Click "Create Account"
- [ ] Should redirect to dashboard with welcome message
- [ ] Check MongoDB: User should exist in `users` collection

### Restaurant Dashboard
- [ ] Stats show "0" items initially
- [ ] Add food form is visible
- [ ] Fill in form:
  - [ ] Food Name: "Leftover Pizza"
  - [ ] Emoji: Select 🍕
  - [ ] Quantity Type: "Kilograms (kg)"
  - [ ] Quantity: "5.5"
  - [ ] Description: "Fresh pizza, 2 hours old"
  - [ ] Expiry: Set to 4 hours from now
- [ ] Click "Post Surplus Food"
- [ ] See success message
- [ ] Food item appears in "My Food Items" grid
- [ ] Stats update: "1 Total Items", "5.5kg Total Weight"
- [ ] Check MongoDB: FoodItem should exist in `fooditems` collection

### Available Food Listings
- [ ] Click "Available Food" in navbar
- [ ] See the pizza item you just added
- [ ] Card shows:
  - [ ] Pizza emoji
  - [ ] Food name
  - [ ] Restaurant name
  - [ ] Quantity "5.5 kg"
  - [ ] Expiry time status
  - [ ] Contact button

### Login/Logout
- [ ] Click navbar "Logout" button
- [ ] Token removed from localStorage
- [ ] Redirects to home page
- [ ] Try to access `/restaurant-dashboard` → redirects to login
- [ ] Click "Login"
- [ ] Login with credentials from registration
- [ ] Token stored in localStorage
- [ ] Redirects to dashboard

### Charity Registration
- [ ] Logout
- [ ] Register as "Charity" instead
- [ ] Fill form:
  - [ ] Name: "Help Center"
  - [ ] Email: "charity@example.com"
  - [ ] Password: "password123"
  - [ ] Charity Registration: "CHARITY-123"
  - [ ] Mission: "Feeding homeless"
- [ ] Should register successfully
- [ ] Can view "Available Food" page
- [ ] Cannot access Restaurant Dashboard

---

## 📊 Database Verification

### Check MongoDB Connection

**Using MongoDB Shell:**
```bash
# Connect to local MongoDB
mongosh

# Switch to database
use resqfood

# Check collections
show collections

# View users
db.users.find()

# View food items
db.fooditems.find()
```

### Expected Data
- [ ] At least 2 users (restaurant + charity)
- [ ] At least 1 food item
- [ ] Passwords are hashed (not plain text)
- [ ] `createdAt` timestamps exist
- [ ] `restaurantId` references match user `_id`

---

## 🔐 Authentication Verification

### JWT Token Testing

1. **After login, check localStorage:**
   - Open Developer Tools (F12)
   - Go to "Application" → "Local Storage" → "http://localhost:3000"
   - Should see `token` and `user` keys
   - Token should start with `eyJ` (JWT format)

2. **Token expiration:**
   - JWT expires after 7 days
   - After expiry, re-login required
   - New token issued on successful login

3. **Protected endpoints:**
   - Try accessing `/api/food/restaurant` without token → 401 error
   - Add `Authorization: Bearer <token>` header → 200 success

---

## 🌐 API Testing (Optional)

### Using cURL or Postman

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Test User",
    "email":"test@example.com",
    "password":"test123",
    "role":"restaurant"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"test123"
  }'
```

**Get current user (with token):**
```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Get available food:**
```bash
curl http://localhost:5000/api/food/listings
```

---

## ❌ Troubleshooting Checklist

If something doesn't work:

### Backend Issues
- [ ] Is backend running? (`npm start` in `/backend`)
- [ ] Port 5000 free? (check `netstat -ano | findstr :5000`)
- [ ] MongoDB running? (check Services or MongoDB Atlas connection)
- [ ] `.env` file exists with correct URI?
- [ ] Node version 14+? (`node --version`)

### Frontend Issues
- [ ] Is frontend running? (`npm start` in `/frontend`)
- [ ] Port 3000 free?
- [ ] Clear cache? (Ctrl+Shift+Del)
- [ ] Clear localStorage? (DevTools → Application → Storage → Clear All)
- [ ] React version correct? (`npm list react` should show 18.x)

### API Connection Issues
- [ ] Backend shows MongoDB connected?
- [ ] Frontend console shows API calls in Network tab?
- [ ] CORS errors? (Check server.js origin settings)
- [ ] 404 errors? (Verify endpoint URLs match exactly)

### Database Issues
- [ ] MongoDB service running? (Windows Services → MongoDB)
- [ ] Connection string correct? (Check `.env`)
- [ ] Database created? (`use resqfood` in mongosh)
- [ ] Collections exist? (`show collections`)

---

## 🎯 Success Criteria

You're done when:

✅ Backend running without errors
✅ Frontend loads at http://localhost:3000
✅ Can register as restaurant
✅ Can login/logout successfully
✅ Can add food items
✅ Food items appear in listings
✅ Stats update in real-time
✅ Data persists in MongoDB
✅ Responsive design works
✅ All pages accessible

---

## 📊 Performance Check

### Frontend Performance
- [ ] Home page loads in < 2 seconds
- [ ] Navigation is smooth
- [ ] No console errors
- [ ] Network tab shows all requests succeed

### Backend Performance
- [ ] API responds in < 100ms
- [ ] Database queries are fast
- [ ] No errors in terminal

---

## 🚀 Next Steps

Once everything works:

1. **Customize**: Change colors in `frontend/src/index.css`
2. **Expand**: Add features to charity dashboard
3. **Test**: Try edge cases (expired food, invalid dates, etc.)
4. **Deploy**: Follow deployment guide in README.md
5. **Optimize**: Add more features and improvements

---

## 📞 Need Help?

If stuck:
1. Check `.env` file has correct values
2. Verify both servers are running
3. Clear browser cache and localStorage
4. Check browser console for errors
5. Check terminal for server errors
6. Review API response in Network tab

---

**Estimated Total Time**: 15-20 minutes

**Start date**: ____________
**Completion date**: ____________
**Any issues**: ____________

---

✅ **All checks passed? Congratulations! Your ResQ-Food app is ready to go!** 🎉
