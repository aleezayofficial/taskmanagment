# backend/app/routes/tasks.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import models, schemas, config, utils

router = APIRouter()

# Get all tasks for a project
@router.get("/project/{project_id}", response_model=list[schemas.TaskOut])
def get_tasks(
    project_id: int,
    db: Session = Depends(config.get_db),
    current_user: models.User = Depends(utils.get_current_user)
):
    # Verify project belongs to user
    project = db.query(models.Project).filter(
        models.Project.id == project_id,
        models.Project.owner_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    tasks = db.query(models.Task).filter(models.Task.project_id == project_id).all()
    return tasks

# Create task
@router.post("/project/{project_id}", response_model=schemas.TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(
    project_id: int,
    task: schemas.TaskCreate,
    db: Session = Depends(config.get_db),
    current_user: models.User = Depends(utils.get_current_user)
):
    # Verify project belongs to user
    project = db.query(models.Project).filter(
        models.Project.id == project_id,
        models.Project.owner_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Validate status
    if task.status not in ["pending", "completed", "in_progress"]:
        task.status = "pending"
    
    db_task = models.Task(
        title=task.title,
        description=task.description,
        status=task.status,
        project_id=project_id
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

# Update task
@router.put("/{task_id}", response_model=schemas.TaskOut)
def update_task(
    task_id: int,
    task_update: schemas.TaskUpdate,
    db: Session = Depends(config.get_db),
    current_user: models.User = Depends(utils.get_current_user)
):
    db_task = db.query(models.Task).join(models.Project).filter(
        models.Task.id == task_id,
        models.Project.owner_id == current_user.id
    ).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    if task_update.title is not None:
        db_task.title = task_update.title
    if task_update.description is not None:
        db_task.description = task_update.description
    if task_update.status is not None:
        if task_update.status in ["pending", "completed", "in_progress"]:
            db_task.status = task_update.status
    
    db.commit()
    db.refresh(db_task)
    return db_task

# Delete task
@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    db: Session = Depends(config.get_db),
    current_user: models.User = Depends(utils.get_current_user)
):
    db_task = db.query(models.Task).join(models.Project).filter(
        models.Task.id == task_id,
        models.Project.owner_id == current_user.id
    ).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(db_task)
    db.commit()
    return None
