"""
Reports endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List
from pydantic import BaseModel
from datetime import datetime, timedelta
from app.core.database import get_db
from app.models.student import Student
from app.models.test import TestResult
from app.models.learning_style import LearningStyle
from app.models.recommendation import Recommendation
from app.models.cognitive_difficulty import CognitiveDifficulty
from app.models.progress import Progress
from app.api.v1.auth import get_current_user

router = APIRouter()


class StudentReportResponse(BaseModel):
    """Student report response model."""
    student_id: int
    student_name: str
    learning_style: Dict[str, Any] | None
    overall_progress: Dict[str, Any]
    test_summary: Dict[str, Any]
    cognitive_difficulties: List[Dict[str, Any]]
    recommendations_summary: Dict[str, Any]
    generated_at: str


@router.get("/student/me", response_model=StudentReportResponse)
async def get_my_report(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get comprehensive report for current user."""
    # Get learning style
    learning_style = db.query(LearningStyle).filter(
        LearningStyle.student_id == current_user.id
    ).order_by(LearningStyle.created_at.desc()).first()
    
    # Get test results
    test_results = db.query(TestResult).filter(
        TestResult.student_id == current_user.id
    ).all()
    
    # Calculate test summary
    total_tests = len(test_results)
    avg_score = sum(r.score for r in test_results) / total_tests if total_tests > 0 else 0
    completed_tests = len([r for r in test_results if r.status == "completed"])
    
    # Get cognitive difficulties
    difficulties = db.query(CognitiveDifficulty).filter(
        CognitiveDifficulty.student_id == current_user.id,
        CognitiveDifficulty.is_resolved == False
    ).all()
    
    # Get recommendations
    recommendations = db.query(Recommendation).filter(
        Recommendation.student_id == current_user.id
    ).all()
    
    applied_recommendations = len([r for r in recommendations if r.is_applied])
    total_recommendations = len(recommendations)
    
    # Get progress
    progress = db.query(Progress).filter(
        Progress.student_id == current_user.id
    ).order_by(Progress.created_at.desc()).first()
    
    return {
        "student_id": current_user.id,
        "student_name": current_user.full_name,
        "learning_style": {
            "style_type": learning_style.style_type if learning_style else None,
            "style_category": learning_style.style_category if learning_style else None,
            "visual_score": learning_style.visual_score if learning_style else 0.0,
            "auditory_score": learning_style.auditory_score if learning_style else 0.0,
            "kinesthetic_score": learning_style.kinesthetic_score if learning_style else 0.0,
            "reading_score": learning_style.reading_score if learning_style else 0.0,
            "confidence": learning_style.confidence if learning_style else 0.0
        } if learning_style else None,
        "overall_progress": {
            "overall_score": progress.overall_score if progress else 0.0,
            "improvement_rate": progress.improvement_rate if progress else 0.0,
            "tests_completed": completed_tests,
            "study_hours": progress.study_hours if progress else 0.0
        },
        "test_summary": {
            "total_tests": total_tests,
            "completed_tests": completed_tests,
            "average_score": avg_score,
            "best_score": max([r.score for r in test_results]) if test_results else 0
        },
        "cognitive_difficulties": [
            {
                "difficulty_type": d.difficulty_type,
                "severity": d.severity,
                "severity_score": d.severity_score,
                "description": d.description
            }
            for d in difficulties
        ],
        "recommendations_summary": {
            "total": total_recommendations,
            "applied": applied_recommendations,
            "pending": total_recommendations - applied_recommendations
        },
        "generated_at": datetime.utcnow().isoformat()
    }


@router.get("/student/{student_id}")
async def get_student_report(
    student_id: int,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get report for a specific student (for teachers/admins)."""
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Estudiante no encontrado")
    
    # Similar logic to get_my_report but for specific student
    # Implementation similar to above...

