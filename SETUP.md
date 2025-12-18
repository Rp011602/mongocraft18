# 📋 SETUP CHECKLIST - Internship Application Tracker

## ✅ Pre-Installation

- [ ] Node.js installed (check: `node --version`)
- [ ] npm installed (check: `npm --version`)
- [ ] MongoDB installed or MongoDB Atlas account ready
- [ ] Git installed (optional, for version control)

---

## 📦 Installation Steps

### 1. Navigate to Project
```bash
cd "c:\Users\Aayush Patel\OneDrive\Desktop\mongodb\project"
```

### 2. Install Dependencies
```bash
npm install
```

**What this installs:**
- Express.js (web server)
- Mongoose (MongoDB driver)
- bcryptjs (password hashing)
- jsonwebtoken (JWT auth)
- cors (cross-origin)
- dotenv (environment variables)

**Time:** ~2-3 minutes

### 3. Configure Environment
```bash
# Copy example to actual env file
cp .env.example .env
```

**Edit `.env` with your settings:**
```
MONGODB_URI=mongodb://localhost:27017/internship-tracker
JWT_SECRET=your-secret-key-here
PORT=3000
NODE_ENV=development
```

### 4. MongoDB Setup

#### Option A: Local MongoDB
```bash
# Windows
mongod

# macOS
mongod --dbpath /usr/local/var/mongodb

# Linux
sudo service mongod start
```

#### Option B: MongoDB Atlas (Cloud)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Get connection string
5. Update MONGODB_URI in .env

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/internship-tracker
```

---

## 🚀 Running the Project

### Terminal 1: Start Backend
```bash
npm start
```

**Expected output:**
```
✅ MongoDB connected
🚀 Server running on http://localhost:3000
```

Keep this terminal open!

### Terminal 2 (Optional): Development Mode
```bash
npm run dev
```

This enables auto-restart on file changes (requires nodemon).

### Open Frontend
```
Browser: http://localhost:3000/frontend/index.html
```

Or open directly:
```
File: project/frontend/index.html
```

---

## 🔑 First Login

### Demo Account
```
Email: demo@example.com
Password: demo123
```

### Or Create New Account
1. Click "Sign Up" tab
2. Enter details
3. Create password (min 6 chars)
4. Accept terms
5. Click "Sign Up"

---

## 🎯 What To Test

After login, visit:

1. **Dashboard** (Home)
   - [ ] Shows metrics cards
   - [ ] Charts render
   - [ ] Activities display
   - [ ] Upcoming interviews visible

2. **Tracker**
   - [ ] Applications table shows data
   - [ ] Filter button works
   - [ ] Search bar works
   - [ ] Can click "View" for details
   - [ ] Export CSV works

3. **Analytics**
   - [ ] All 6 metrics cards show
   - [ ] Charts render (pie, bar, line)
   - [ ] Skills analysis displays
   - [ ] Recommendations show
   - [ ] Insights visible

4. **Add Application**
   - [ ] Form loads
   - [ ] Skills input works
   - [ ] Rating slider works
   - [ ] Can submit form

5. **Profile**
   - [ ] Profile info displays
   - [ ] Can add skills
   - [ ] Can update preferences
   - [ ] Password change form works

---

## 🔍 Verify Everything Works

### Backend Connectivity
1. Open browser DevTools (F12)
2. Go to Network tab
3. Refresh page
4. Should see API calls:
   - `/api/applications`
   - `/api/analytics/metrics`
   - `/api/analytics/status-distribution`

### Database Connection
1. Open MongoDB (MongoDB Compass or shell)
2. Check `internship-tracker` database
3. Collections should exist:
   - `users`
   - `applications`
   - `companies`

### Console Check
1. DevTools → Console tab
2. Should be no red errors
3. May see normal logs

---

## 📊 Load Sample Data (Optional)

The app comes with sample data. To add more:

1. Edit `backend/sampleData.js`
2. Add more applications or companies
3. Restart backend
4. Sample data loads on first request

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 3000 in use | Change PORT in .env |
| MongoDB not found | Start MongoDB first |
| Can't login | Check MongoDB connection |
| Frontend blank | Check browser console for errors |
| API not responding | Verify backend running on correct port |
| Slow performance | Check MongoDB indexes |

---

## 📁 Important Directories

```
project/
├── backend/server.js          ← Main server file
├── frontend/index.html         ← Home page (start here)
├── frontend/pages/             ← Other pages
├── frontend/js/api.js          ← API configuration
├── package.json               ← Dependencies
└── .env                       ← Configuration
```

---

## 🎓 Understanding the Flow

```
User opens browser
         ↓
Frontend loads HTML/CSS/JS
         ↓
JavaScript connects to backend API
         ↓
Backend queries MongoDB
         ↓
Returns JSON data
         ↓
JavaScript renders on page
         ↓
User sees dashboard
```

---

## 🔐 Security Notes

- ✅ Passwords hashed with bcryptjs
- ✅ API protected with JWT tokens
- ✅ CORS enabled for localhost
- ✅ Input validation on backend
- ⚠️ Change JWT_SECRET before production

---

## 📈 Performance Optimization

### Database
- Indexes created on frequently queried fields
- Aggregation pipelines for analytics
- Connection pooling enabled

### Frontend
- Lazy loading for charts
- Efficient DOM updates
- LocalStorage caching

### API
- Response compression
- Connection keep-alive
- Error handling

---

## 🚀 Next Steps

### Short Term
1. Test all features
2. Try advanced filters
3. Check analytics
4. Review code

### Medium Term
1. Customize colors/branding
2. Add more features
3. Optimize performance
4. Add error handling

### Long Term
1. Deploy to cloud
2. Add more analytics
3. Mobile app
4. AI features

---

## 📝 Project Structure

```
Frontend (Vanilla JS)
├── HTML pages
├── CSS styling
└── JavaScript logic

        ↓ API calls ↓

Backend (Express.js)
├── Routes
├── Middleware
└── Database queries

        ↓

Database (MongoDB)
├── Users collection
├── Applications collection
└── Companies collection
```

---

## 🎉 You're All Set!

Your project is ready to:
- ✅ Develop and test
- ✅ Demo to judges
- ✅ Deploy to production
- ✅ Share with others

---

## 💬 Quick Reference

### Common Commands
```bash
npm start              # Start backend
npm run dev           # Start with auto-reload
npm install           # Install dependencies
```

### File Edits
- Change colors: `frontend/css/styles.css`
- Change API: `frontend/js/api.js`
- Change server: `backend/server.js`
- Change config: `.env`

### Debug
- Browser console (F12)
- Network tab (F12)
- MongoDB Compass
- Server logs

---

## ✨ Tips for Hackathon

1. **Before Demo:**
   - [ ] Test all features
   - [ ] Clear console errors
   - [ ] Pre-load sample data
   - [ ] Have login ready

2. **During Demo:**
   - [ ] Show network tab (API calls)
   - [ ] Explain MongoDB queries
   - [ ] Highlight unique features
   - [ ] Show responsive design

3. **After Demo:**
   - [ ] Share GitHub link
   - [ ] Explain technical choices
   - [ ] Discuss future plans
   - [ ] Thank judges

---

**🎊 Happy Hacking! 🚀**

For detailed documentation, see: `README.md`
For quick start, see: `QUICK_START.md`
