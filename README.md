# SpendSense — Full Stack Expense Tracker

A production-ready expense tracker built with React + Vite + Tailwind (frontend) and Node.js + Express + MongoDB (backend).

---

## Folder Structure

```
expense-tracker/
├── backend/
│   ├── controllers/      # Business logic
│   ├── middleware/        # Auth middleware
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routes
│   ├── uploads/           # Profile images (auto-created)
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/ui/ # Layout, shared UI
    │   ├── context/        # Auth + Theme context
    │   ├── pages/          # All pages
    │   └── utils/          # Axios instance
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## Prerequisites

- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com))

---

## Backend Setup

```bash
cd backend
npm install

# Create .env from example
cp .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET

mkdir uploads   # for profile image uploads

npm run dev     # starts on http://localhost:5000
```

### Environment Variables (backend/.env)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
NODE_ENV=development
```

---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev     # starts on http://localhost:5173
```

---

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Transactions
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/transactions | List (with filters) |
| GET | /api/transactions/summary | Dashboard summary |
| GET | /api/transactions/chart/monthly | Monthly chart data |
| GET | /api/transactions/chart/weekly | Weekly chart data |
| POST | /api/transactions | Create |
| PUT | /api/transactions/:id | Update |
| DELETE | /api/transactions/:id | Delete |

### Budget
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/budget | Get budget + usage |
| POST | /api/budget | Set budget |

### Reports
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/reports/monthly | Monthly report |
| GET | /api/reports/download/pdf | Download PDF |
| GET | /api/reports/download/csv | Download CSV |

### Profile
| Method | Route | Description |
|--------|-------|-------------|
| PUT | /api/profile | Update name/photo |
| PUT | /api/profile/password | Change password |
| DELETE | /api/profile | Delete account |

---

## Features

- ✅ JWT Authentication (register, login, protected routes)
- ✅ Dashboard with stats, category breakdown, recent transactions
- ✅ Add / Edit / Delete transactions with filters & search
- ✅ Analytics — Pie, Bar, Line charts (Chart.js)
- ✅ Budget tracker with progress bar + 80% warning
- ✅ Monthly reports + PDF & CSV download
- ✅ Profile — update name, photo, password
- ✅ Dark mode toggle
- ✅ Fully responsive + mobile sidebar
- ✅ Toast notifications + loading skeletons

---

## Deployment

**Backend** → Railway, Render, or any Node.js host  
**Frontend** → Vercel (set `VITE_API_URL` if backend is on a different domain, update `vite.config.js` proxy accordingly)  
**Database** → MongoDB Atlas (free tier available)
