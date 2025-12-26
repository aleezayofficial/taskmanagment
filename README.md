# Task Flow - Task Management System

A full-stack task management application built with FastAPI (Python) backend and React.js frontend.

## Features

- User authentication (Register/Login)
- Project management (Create, View, Update, Delete)
- Task management within projects (Create, Update, Delete, Change Status)
- Task status tracking (Pending, In Progress, Completed)
- User profile page
- Responsive design with Tailwind CSS
- Toast notifications for user feedback
- Protected routes with JWT authentication

## Tech Stack

### Backend
- Python 3.x
- FastAPI
- SQLAlchemy (ORM)
- MySQL
- JWT Authentication
- bcrypt (Password hashing)

### Frontend
- React.js
- React Router
- Tailwind CSS
- React Hot Toast
- Axios (via fetch API)

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 14+
- MySQL Server

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (if not already created):
```bash
python -m venv venv
```

3. Activate the virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install fastapi uvicorn sqlalchemy pymysql python-jose[cryptography] passlib[bcrypt] python-multipart
```

5. Create a MySQL database named `taskflow_db`:
```sql
CREATE DATABASE taskflow_db;
```

6. Update the database connection in `backend/app/config.py`:
```python
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/taskflow_db"
```

7. Run the FastAPI server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (optional, defaults to localhost:8000):
```
REACT_APP_API_URL=http://localhost:8000
```

4. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:3000`

## Project Structure

```
task-flow/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py          # Database configuration
│   │   ├── models.py          # SQLAlchemy models
│   │   ├── schemas.py         # Pydantic schemas
│   │   ├── utils.py           # Authentication utilities
│   │   └── routes/
│   │       ├── auth.py        # Authentication routes
│   │       ├── projects.py    # Project routes
│   │       └── tasks.py       # Task routes
│   └── main.py                # FastAPI application
│
└── frontend/
    ├── src/
    │   ├── components/        # React components
    │   ├── pages/             # Page components
    │   ├── context/           # React context (Auth)
    │   ├── services/          # API services
    │   └── App.js             # Main app component
    └── public/
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get JWT token
- `GET /auth/me` - Get current user info

### Projects
- `GET /projects/` - Get all projects for current user
- `POST /projects/` - Create a new project
- `GET /projects/{id}` - Get project by ID
- `PUT /projects/{id}` - Update project
- `DELETE /projects/{id}` - Delete project

### Tasks
- `GET /tasks/project/{project_id}` - Get all tasks for a project
- `POST /tasks/project/{project_id}` - Create a new task
- `PUT /tasks/{id}` - Update task
- `DELETE /tasks/{id}` - Delete task

## Usage

1. Register a new account or login
2. Create projects from the dashboard
3. Click on a project to view and manage tasks
4. Create tasks and update their status as you progress
5. View your profile information

## Notes

- All routes (except auth) require JWT authentication
- Users can only access their own projects and tasks
- Task status can be: `pending`, `in_progress`, or `completed`
- The database tables are automatically created on first run

