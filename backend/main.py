# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import Base, engine
from app.routes import auth, projects, tasks
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(
    title="Task Flow API",
    description="Task Management System API",
    version="1.0.0"
)

# CORS middleware - MUST be before routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Create database tables
try:
    # Test database connection
    with engine.connect() as connection:
        logger.info("Database connection successful")
    # Create tables
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created/verified successfully")
except Exception as e:
    logger.error(f"Error connecting to database: {e}")
    logger.error("Please make sure MySQL is running and the database 'taskflow_db' exists")
    logger.error("You can create it with: CREATE DATABASE taskflow_db;")

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(projects.router, prefix="/projects", tags=["projects"])
app.include_router(tasks.router, prefix="/tasks", tags=["tasks"])

@app.get("/")
def root():
    return {"status": "API is running"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "message": "Backend is running"}
