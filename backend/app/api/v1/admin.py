"""
Admin endpoints for teachers to view student results.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel
from sqlalchemy import func
from app.core.database import get_db
from app.models.student import Student
from app.models.test import Test, TestResult
from app.models.learning_style import LearningStyle
from app.api.v1.auth import get_current_user

router = APIRouter()


class StudentResultResponse(BaseModel):
    """Student result response model."""
    student_id: int
    student_name: str
    student_email: str
    test_id: int
    test_title: str
    score: float
    completed_at: datetime | None
    learning_style: dict | None
    
    class Config:
        from_attributes = True


class LearningStyleSummaryResponse(BaseModel):
    """Learning style summary response."""
    student_id: int
    student_name: str
    student_email: str
    style_type: str
    style_name: str
    visual_score: float
    auditory_score: float
    kinesthetic_score: float
    reading_score: float
    confidence: float
    created_at: datetime
    
    class Config:
        from_attributes = True


@router.get("/students", response_model=List[dict])
async def get_all_students(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100)
):
    """Get all students (for teachers/admins)."""
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    students = db.query(Student).filter(
        Student.is_active == True
    ).offset(skip).limit(limit).all()
    
    return [
        {
            "id": s.id,
            "full_name": s.full_name,
            "email": s.email,
            "role": s.role,
            "created_at": s.created_at.isoformat() if s.created_at else None
        }
        for s in students
    ]


@router.get("/test-results", response_model=List[StudentResultResponse])
async def get_all_test_results(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db),
    test_id: Optional[int] = None,
    student_id: Optional[int] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100)
):
    """Get all test results (for teachers/admins)."""
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    query = db.query(TestResult).join(Student).join(Test)
    
    if test_id:
        query = query.filter(TestResult.test_id == test_id)
    if student_id:
        query = query.filter(TestResult.student_id == student_id)
    
    results = query.order_by(TestResult.created_at.desc()).offset(skip).limit(limit).all()
    
    response = []
    for result in results:
        # Get learning style if exists
        learning_style = db.query(LearningStyle).filter(
            LearningStyle.test_result_id == result.id
        ).first()
        
        learning_style_data = None
        if learning_style:
            learning_style_data = {
                "style_type": learning_style.style_type,
                "visual_score": learning_style.visual_score,
                "auditory_score": learning_style.auditory_score,
                "kinesthetic_score": learning_style.kinesthetic_score,
                "reading_score": learning_style.reading_score,
                "confidence": learning_style.confidence
            }
        
        response.append({
            "student_id": result.student.id,
            "student_name": result.student.full_name,
            "student_email": result.student.email,
            "test_id": result.test.id,
            "test_title": result.test.title,
            "score": result.score,
            "completed_at": result.completed_at,
            "learning_style": learning_style_data
        })
    
    return response


@router.get("/learning-styles", response_model=List[LearningStyleSummaryResponse])
async def get_all_learning_styles(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100)
):
    """Get all learning styles (for teachers/admins)."""
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    learning_styles = db.query(LearningStyle).join(Student).order_by(
        LearningStyle.created_at.desc()
    ).offset(skip).limit(limit).all()
    
    style_names = {
        "visual": "Visual",
        "auditory": "Auditivo",
        "kinesthetic": "Kinestésico",
        "reading": "Lectura/Escritura"
    }
    
    return [
        {
            "student_id": ls.student.id,
            "student_name": ls.student.full_name,
            "student_email": ls.student.email,
            "style_type": ls.style_type,
            "style_name": style_names.get(ls.style_type, ls.style_type),
            "visual_score": ls.visual_score,
            "auditory_score": ls.auditory_score,
            "kinesthetic_score": ls.kinesthetic_score,
            "reading_score": ls.reading_score,
            "confidence": ls.confidence,
            "created_at": ls.created_at
        }
        for ls in learning_styles
    ]


@router.get("/statistics")
async def get_statistics(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get statistics overview (for teachers/admins)."""
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    total_students = db.query(Student).filter(Student.is_active == True).count()
    total_tests = db.query(TestResult).count()
    total_learning_styles = db.query(LearningStyle).count()
    
    # Learning style distribution
    style_distribution = {}
    learning_styles = db.query(LearningStyle).all()
    for ls in learning_styles:
        style = ls.style_type
        style_distribution[style] = style_distribution.get(style, 0) + 1
    
    # Average scores
    avg_score = db.query(func.avg(TestResult.score)).scalar() or 0
    
    return {
        "total_students": total_students,
        "total_tests_completed": total_tests,
        "total_learning_styles_identified": total_learning_styles,
        "average_test_score": round(avg_score, 2),
        "learning_style_distribution": style_distribution
    }
