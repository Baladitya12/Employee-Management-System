# Enterprise Employee Management System (EMS)

A high-fidelity, full-stack Employee Management System designed to administer employee directories, organizational hierarchies, and shift scheduling conflict resolution. 

This project features custom algorithm implementations for hierarchical tree traversal and greedy interval scheduling.

---

## 🚀 Key Features

*   **Operations Dashboard:** Live operational statistics, departmental budgets, salary averages, and reviews feed.
*   **Employee Directory:** Complete CRUD features for employee records, featuring real-time search, sorting, and department filters.
*   **Collapsible Org Chart:** Visualization of the reporting structure from the CEO downwards, powered by a backend **Tree Traversal** algorithm.
*   **Shift Planner & Conflict Resolver:** Highlights shift overlaps on a timeline and features an automated **Greedy Interval Scheduling** resolver to auto-correct overlapping shifts.

---

## 🛠️ Tech Stack

*   **Frontend:** React (Vite), ES Modules, Vanilla CSS (Glassmorphic theme).
*   **Backend:** Node.js, Express.js.
*   **Database:** SQLite (`sqlite3` driver) for local relational storage.

---

## 📂 Project Structure

```text
Employ management system/
├── backend/
│   ├── db.js             # SQLite initialization & schema
│   ├── employees.db      # Local SQLite database file
│   ├── orgChart.js       # Tree-traversal organization builder
│   ├── scheduler.js      # Greedy interval scheduling algorithm
│   ├── seed.js           # Database seed script
│   └── server.js         # Express REST API endpoints
└── frontend/
    ├── index.html        # Main HTML file
    ├── vite.config.js    # Vite configuration
    └── src/
        ├── App.jsx       # Layout & navigation shell
        ├── index.css     # Design tokens & global CSS system
        ├── main.jsx      # Entry point
        └── components/
            ├── Dashboard.jsx  # Metrics overview
            ├── Directory.jsx  # Employee sheet table & forms
            ├── OrgChart.jsx   # Collapsible reporting tree
            └── Scheduler.jsx  # Timeline planner & conflict resolver
```

---

## 🏁 How to Run

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### 1. Launch the Backend API
Navigate to the `backend` folder, install packages, and start the server:
```bash
cd backend
npm install
npm start
```
*The backend server will run on **http://localhost:5000**.*

### 2. Launch the Frontend
In a new terminal window, navigate to the `frontend` folder, install packages, and start the development server:
```bash
cd frontend
npm install
npm run dev
```
*The dev server will run on **http://localhost:5173**.*

---

## 👥 Seeded Org Structure
By default, the database is seeded with a reporting tree:
*   **Sophia Vance** (CEO)
    *   **John Doe** (Engineering Director)
        *   **Alice Smith** (Engineering Manager)
            *   **Bob Jones** (Senior Frontend Engineer)
            *   **Charlie Brown** (Backend Developer)
    *   **Emma Watson** (HR Director)
        *   **David Miller** (HR Specialist)
    *   **Frank Miller** (Finance Director)
        *   **Grace Hopper** (Financial Analyst)
    *   **Elena Rostova** (Operations Director)
        *   **Kevin Durant** (Logistics Lead)
