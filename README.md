# Tasklane – Personal To-Do App

**Theme: Lagoon** – A calm, modern color palette featuring deep navy and teal for focus, coral for urgency, and amber and sky blue for priority levels.

Tasklane is a multi-user personal task management application that helps users organize tasks, track productivity, and manage their daily goals.

Each user has their own secure account and can only view, create, update, and delete their own tasks. User privacy is strictly enforced on the backend.

---

## ✨ Key Features

### Required Features

- **User Authentication:** Register, log in, and log out using JWT authentication.
- **Password Security:** Passwords are securely hashed using bcryptjs.
- **Task Management:** Create, view, edit, and delete tasks.
- **Task Completion:** Mark tasks as completed or reopen them.
- **Task Details:** Each task includes:
  - Title
  - Description
  - Priority (Low, Medium, High)
  - Due date and time
- **Task Overview:** View pending, upcoming, overdue, and completed tasks.
- **Search & Filters:** Search tasks and filter them by priority.
- **Profile Management:** Update personal details and change passwords.
- **Data Privacy:** Strict backend-level user isolation ensures users can only access their own tasks.

### 🚀 Extra Features

**Productivity Dashboard**
- Personalized greeting
- Daily goal progress ring
- Completion streak
- Task statistics cards
- Seven-day task completion chart

**Calendar View**
- Monthly calendar grid
- Priority indicators
- Daily task details
- Add tasks for selected dates

**Focus Timer**
- 15, 25, and 45-minute focus sessions
- 5-minute break timer
- Link focus sessions to tasks
- Daily focus session counter

**Quick Task Management**
- Quick-add task bar
- Quick due-date options (Today, Tomorrow, Next Week)
- Task sorting options

**Enhanced Profile**
- Custom avatar color
- Job title and location
- Personal bio
- Daily productivity goal
- Personal statistics
- Password strength indicator

**Responsive Design**
- Mobile-friendly interface
- Slide-in navigation menu
- Automatic dark mode

---

## 🧭 Navigation

The application sidebar contains the following sections:

**Workspace**
- Dashboard
- All Tasks
- Calendar
- Profile

**Task Views**
- Upcoming
- Overdue
- Completed

**Account**
- Log Out

---

## 🛠️ Tech Stack

**Frontend**
- React 18
- Vite
- React Router

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Security & Authentication**
- JWT (JSON Web Tokens)
- bcryptjs (Password Hashing)
- Helmet
- CORS
- express-rate-limit

---

## 📁 Project Structure

```text
todo-app/
│
├── backend/
│   ├── server.js
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       ├── auth.js
│       ├── profile.js
│       └── tasks.js
│
├── frontend/
│   └── src/
│       ├── api.js
│       ├── utils.js
│       ├── useTaskActions.js
│       ├── AuthContext.jsx
│       │
│       ├── pages/
│       │   ├── Auth
│       │   ├── Dashboard
│       │   ├── Tasks
│       │   ├── Calendar
│       │   └── Profile
│       │
│       ├── components/
│       │   ├── Layout
│       │   ├── TaskCard
│       │   ├── TaskModal
│       │   ├── FocusTimer
│       │   ├── Icon
│       │   └── Avatar
│       │
│       └── styles.css
│
├── screenshots/
│   ├── login.png
│   ├── dashboard.png
│   ├── calendar.png
│   └── profile.png
│
├── README.md
└── .gitignore
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js 18 or above
- MongoDB (local installation or MongoDB Atlas account)
- npm
- Git (optional)

### 1. Clone the Repository

```bash
git clone <https://github.com/sanika-gawade-10/todo-app.git>
cd todo-app
```

### 2. Backend Setup

Open a terminal and execute:

```bash
cd backend
npm install
```

Create your environment file.

**For Windows:**

```bash
copy .env.example .env
```

**For macOS/Linux:**

```bash
cp .env.example .env
```

Open the `.env` file and configure the required environment variables.

Start the backend server:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at:

`http://localhost:5173`

Open the application in your browser:

**http://localhost:5173**

Register a new account and start managing your tasks!

---

## 🔐 Environment Variables

### Backend – `backend/.env`

- `PORT` – Backend server port (default: 5000).
- `MONGO_URI` – MongoDB connection string.
- `JWT_SECRET` – Secret key used to sign JWT tokens.
- `JWT_EXPIRES_IN` – Token expiration time (e.g., `7d`).
- `CLIENT_ORIGIN` – Frontend URL allowed by CORS.

### Frontend – `frontend/.env`

- `VITE_API_URL` – Backend API URL for production builds.

In development, Vite proxies `/api` requests to the backend running on port 5000.

**Important:** Never commit your `.env` file or expose your JWT secret publicly.

---

## 🔗 API Documentation

### Authentication

- `POST /api/auth/register` – Register a new user.
- `POST /api/auth/login` – Log in to an account.

### Profile

- `GET /api/profile` – Retrieve user profile.
- `PUT /api/profile` – Update user profile.
- `PUT /api/profile/password` – Change account password.

### Tasks

- `GET /api/tasks` – Retrieve the user's tasks.
- `GET /api/tasks/stats?tz=` – Retrieve task statistics.
- `POST /api/tasks` – Create a new task.
- `GET /api/tasks/:id` – Retrieve a specific task.
- `PUT /api/tasks/:id` – Update a task.
- `DELETE /api/tasks/:id` – Delete a task.
- `PATCH /api/tasks/:id/complete` – Complete or reopen a task.

### Supported Task Query Parameters

- `status` – Filter by pending, completed, overdue, or upcoming.
- `priority` – Filter by low, medium, or high.
- `q` – Search tasks by keyword.

**Example API Request:**

```http
GET /api/tasks?status=pending&priority=high&q=project
```

---

## 🛡️ Authentication & Data Privacy

Tasklane follows a secure user-specific data access approach.

1. When a user logs in, the backend generates a JWT token.
2. The frontend sends the token with every authenticated API request using the `Authorization: Bearer <token>` header.
3. Authentication middleware verifies the JWT and identifies the logged-in user through `req.user`.
4. When a task is created, its owner is assigned using `req.user._id`.
5. Every task operation (list, read, update, complete, delete, and summary) is restricted using the authenticated user's ID.
6. If a user attempts to access another user's task ID, the server returns **404 Not Found**, just as if the task does not exist.

### Important Security Principles

- User IDs are never trusted from request bodies, URLs, or query parameters for ownership.
- Passwords are stored as bcrypt hashes.
- JWT authentication protects private API routes.
- User data isolation is enforced on the backend, not merely through frontend restrictions.
- There is no admin, task sharing, or task assignment functionality.

This ensures that each account can access and manage only its own tasks.

---

## 📸 Screenshots

Here are some previews of the Tasklane application.

### 1. Login Page

![Tasklane Login Page](screenshots/login.png)

### 2. Dashboard

![Tasklane Dashboard](screenshots/dashboard.png)

### 3. Calendar

![Tasklane Calendar](screenshots/calendar.png)

### 4. Profile Page

![Tasklane Profile](screenshots/profile.png)

---

## 🎨 Theme – Lagoon

Tasklane uses a Lagoon-inspired design focused on calm productivity and clarity.

- **Deep Navy:** Main backgrounds and navigation.
- **Teal:** Primary actions and focus elements.
- **Coral:** Urgent tasks and overdue indicators.
- **Amber:** Medium-priority tasks.
- **Sky Blue:** Low-priority tasks.

The interface also supports responsive layouts and automatic dark mode.

---

## 👩‍💻 Author

Developed as a personal task management application using the MERN stack.

---

**Tasklane – Plan Smart. Stay Focused. Get Things Done.**