# Apex Tracker

Apex Tracker is a high-performance, modern issue tracking application built with a **FastAPI** backend and a **React (Vite)** frontend. It features a stunning dark-themed dashboard, real-time statistics, a drag-free Kanban board, interactive table lists, robust filtering, and instant toast notifications.

---

## 🚀 Features

- 📊 **Real-time Stats**: Track total, open, in-progress, and closed issues at a glance.
- 📋 **Flexible Layouts**: Toggle seamlessly between a column-based **Kanban Board** and a detailed **Table List** view.
- 🔍 **Filters & Search**: Fast search filter over issue titles/descriptions, plus select filters for Priority (`High`, `Medium`, `Low`) and Status (`Open`, `In Progress`, `Closed`).
- ⚡ **Full CRUD Integration**:
  - Add issues via modals with priority card selectors.
  - Update status inline directly on issue cards.
  - Full issue detail editing and deletions with instant screen feedback.
- 🔔 **Toast Alerts**: Micro-animated alert banners confirming all CRUD actions.
- 📱 **Fully Responsive**: Sleek layout collapses and reformats dynamically for mobile displays.

---

## 🛠️ Tech Stack

- **Backend**: Python, FastAPI, Pydantic, Uvicorn, Local JSON Storage
- **Frontend**: React (Vite), JavaScript (ES6+), Vanilla CSS (Flexbox, Grid, custom keyframes)

---

## 📂 Project Structure

```text
fast-api-issue-tracker/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   └── issues.py     # Issue API endpoints (GET, POST, PUT, DELETE)
│   │   ├── schemas.py        # Pydantic data validation schemas
│   │   └── storage.py        # Local JSON database actions
│   ├── data/
│   │   └── issues.json       # Persisted issues DB (git-ignored)
│   ├── main.py               # FastAPI application entrypoint & CORS middleware
│   └── .venv/                # Python virtual environment
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main React Dashboard & API Fetching
│   │   ├── index.css         # Custom responsive stylesheets
│   │   └── main.jsx          # React app DOM mounter
│   ├── index.html            # App entry index & SEO tags
│   ├── package.json          # Node dependencies and scripts
│   └── vite.config.js        # Vite configurations
└── .gitignore                # Global git-ignored files
```

---

## 💻 Getting Started

### 1. Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install fastapi uvicorn pydantic watchfiles
   # Or install fastapi with all standard extras:
   pip install "fastapi[standard]"
   ```
4. Start the development server:
   ```bash
   fastapi dev main.py
   # Or using uvicorn:
   uvicorn main:app --reload --port 8000
   ```
The backend API documentation will be available at **`http://localhost:8000/docs`**.

---

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install the packages:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
The application will be hosted at **`http://localhost:5173`**.

---

## 🔌 API Reference

| Endpoint | Method | Description | Request Body |
|---|---|---|---|
| `/api/issues/` | `GET` | Get all issues | None |
| `/api/issues/` | `POST` | Create a new issue | `{ title, desc, priority }` |
| `/api/issues/{id}` | `GET` | Get issue details | None |
| `/api/issues/{id}` | `PUT` | Update issue details/status | `{ title, desc, priority, status }` |
| `/api/issues/{id}` | `DELETE` | Delete an issue | None |
