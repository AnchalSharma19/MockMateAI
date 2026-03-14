# MockMate AI — AI-Powered Interview Preparation Platform

## Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB (Mongoose)
- **AI**: Google Gemini 1.5 Flash API
- **Auth**: JWT + bcrypt

---

## Setup & Run

### 1. Get a Gemini API Key
- Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
- Create a free API key

### 2. Configure Backend
```bash
cd backend
cp .env.example .env
# Edit .env and fill in your values:
# MONGO_URI=mongodb://localhost:27017/mockmate
# JWT_SECRET=any_random_secret_string
# GEMINI_API_KEY=your_gemini_api_key
```

### 3. Run MongoDB
Make sure MongoDB is running locally:
```bash
mongod  # or use MongoDB Atlas URI in .env
```

### 4. Start Backend
```bash
cd backend
npm run dev   # uses nodemon for hot reload
# OR
npm start
```

### 5. Start Frontend
```bash
cd frontend
npm run dev
```

### 6. Open App
Visit: http://localhost:5173

---

## Features
- JWT Authentication (Register/Login)
- Role-based interview question generation (10 job roles)
- Resume PDF upload → AI parses and personalizes questions
- 9 questions per session: 3 Technical, 3 HR, 3 Coding
- Real-time AI evaluation: Accuracy Score, Clarity Score, Feedback, Suggestions
- Overall report: Confidence Score, Strengths, Weaknesses
- Dashboard with performance history and charts
- Detailed Results page with per-question breakdown
- Resume from interrupted sessions

---

## API Endpoints
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | No | Register new user |
| POST | /api/auth/login | No | Login user |
| POST | /api/resume/parse | Yes | Parse PDF resume |
| POST | /api/interview/start | Yes | Generate questions & create session |
| POST | /api/interview/:id/answer | Yes | Submit and evaluate an answer |
| POST | /api/interview/:id/complete | Yes | Finalize session & get report |
| GET | /api/interview/sessions | Yes | Get all sessions for user |
| GET | /api/interview/:id | Yes | Get single session |

---

## Project Structure
```
project folder/
├── backend/
│   ├── server.js
│   ├── .env              ← fill this in
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── InterviewSession.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── interviewRoutes.js
│   │   └── resumeRoutes.js
│   └── services/geminiService.js
└── frontend/
    └── src/
        ├── context/AuthContext.jsx
        ├── pages/ (Landing, Login, Register, Dashboard, InterviewSetup, InterviewSession, Results)
        └── components/ (Navbar, QuestionCard, ScoreCard, ResumeUpload)
```
