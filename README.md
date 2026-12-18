# QuickTask - MERN Stack Task Management Application

QuickTask is a modern, full-stack Task Management web application built with the **MERN** stack (MongoDB, Express.js, React, Node.js) and styled with responsive CSS. It allows users to efficiently create, read, update, complete, and delete tasks with real-time feedback and filtering options.

---

## Features

- **Full CRUD Operations**: Create, read, update status, and delete tasks.
- **Backend Validation**: Ensures task titles are provided (returns `400 Bad Request` if missing).
- **Task Filtering**: Filter tasks by **All**, **Pending**, or **Completed**.
- **Responsive UI**: Clean, professional layout optimized for both desktop and mobile devices.
- **Interactive Feedback**: Toast notifications (`react-hot-toast`) for successful actions or error messages.
- **RESTful API**: Well-structured MVC backend architecture.

---

## Project Structure

```text
QuickTask/
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── taskController.js
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── tasks.js
│   ├── .env.example
│   ├── index.js
│   └── package.json
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TaskForm.jsx
│   │   │   ├── TaskItem.jsx
│   │   │   ├── TaskList.jsx
│   │   │   └── TaskManager.jsx
│   │   ├── styles/
│   │   │   ├── App.css
│   │   │   └── index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB Atlas** account (or local MongoDB instance)

---

## Setup & Installation Instructions

### 1. Clone or Navigate to Project Directory
```bash
cd QuickTask
```

### 2. Backend Setup
1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server/` directory based on `.env.example`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/quicktask?retryWrites=true&w=majority
   PORT=5000
   NODE_ENV=development
   ```
4. Start the backend server (using nodemon for development):
   ```bash
   npm run dev
   ```
   The server will run on `http://localhost:5000`.

### 3. Frontend Setup
1. Open a new terminal and navigate to the client directory:
   ```bash
   cd QuickTask/client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `client/` directory based on `.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```
   The client will run on `http://localhost:3000` (proxied to port 5000 for API requests).

---

## API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Query Params | Description | Request Body / Response |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/tasks` | `completed=true/false` (optional) | Get all tasks (with optional status filter) | Returns JSON array of tasks |
| **POST** | `/tasks` | - | Create a new task | Body: `{ "title": "String*", "description": "String" }`<br>Returns created task object (`201 Created`) or error `400` if title missing |
| **PUT** | `/tasks/:id` | - | Toggle task completed status | Returns updated task object |
| **DELETE** | `/tasks/:id` | - | Delete a task | Returns `{ "message": "Task removed" }` |
| **GET** | `/health` | - | Server health check | Returns `{ "status": "OK", ... }` |

---

## License

This project is open-source and available under the MIT License.
