"""
Student endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel, EmailStr
from app.core.database import get_db
from app.models.student import Student
from app.api.v1.auth import get_current_user

router = APIRouter()


class StudentProfile(BaseModel):
    """Student profile model."""
    full_name: str
    bio: str | None = None
    avatar_url: str | None = None


class StudentResponse(BaseModel):
    """Student response model."""
    id: int
    email: str
    full_name: str
    role: str
    bio: str | None
    avatar_url: str | None
    is_active: bool
    is_verified: bool
    created_at: str | None = None
    
    class Config:
        from_attributes = True


@router.get("/me", response_model=StudentResponse)
async def get_current_student_profile(
    current_user: Student = Depends(get_current_user)
):
    """Get current student profile."""
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "bio": current_user.bio,
        "avatar_url": current_user.avatar_url,
        "is_active": current_user.is_active,
        "is_verified": current_user.is_verified,
        "created_at": current_user.created_at.isoformat() if current_user.created_at else None
    }


@router.put("/me", response_model=StudentResponse)
async def update_current_student_profile(
    profile: StudentProfile,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update current student profile."""
    try:
        current_user.full_name = profile.full_name
        current_user.bio = profile.bio
        current_user.avatar_url = profile.avatar_url
        
        db.commit()
        db.refresh(current_user)
    except Exception as e:
        db.rollback()
        import logging
        logging.error(f"Error al actualizar perfil: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error al actualizar perfil: {str(e)}")
    
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "bio": current_user.bio,
        "avatar_url": current_user.avatar_url,
        "is_active": current_user.is_active,
        "is_verified": current_user.is_verified,
        "created_at": current_user.created_at.isoformat() if current_user.created_at else None
    }


@router.get("/{student_id}", response_model=StudentResponse)
async def get_student(
    student_id: int,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get student by ID (for teachers/admins)."""
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Estudiante no encontrado")
    
    return student

