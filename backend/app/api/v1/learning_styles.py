"""
Learning styles endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from app.core.database import get_db
from app.models.student import Student
from app.models.learning_style import LearningStyle
from app.api.v1.auth import get_current_user

router = APIRouter()


class LearningStyleResponse(BaseModel):
    """Learning style response model."""
    id: int
    style_type: str
    style_category: str | None
    visual_score: float
    auditory_score: float
    kinesthetic_score: float
    reading_score: float
    confidence: float
    description: str | None
    created_at: str
    
    class Config:
        from_attributes = True


@router.get("/me", response_model=LearningStyleResponse)
async def get_my_learning_style(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's learning style."""
    learning_style = db.query(LearningStyle).filter(
        LearningStyle.student_id == current_user.id
    ).order_by(LearningStyle.created_at.desc()).first()
    
    if not learning_style:
        raise HTTPException(
            status_code=404,
            detail="No se ha identificado un estilo de aprendizaje. Por favor, completa un test primero."
        )
    
    return learning_style


@router.get("/student/{student_id}", response_model=LearningStyleResponse)
async def get_student_learning_style(
    student_id: int,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get learning style for a specific student (for teachers/admins)."""
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    learning_style = db.query(LearningStyle).filter(
        LearningStyle.student_id == student_id
    ).order_by(LearningStyle.created_at.desc()).first()
    
    if not learning_style:
        raise HTTPException(status_code=404, detail="Estilo de aprendizaje no encontrado")
    
    return learning_style

