"""
Recommendations endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from app.core.database import get_db
from app.models.student import Student
from app.models.recommendation import Recommendation
from app.api.v1.auth import get_current_user

router = APIRouter()


class RecommendationResponse(BaseModel):
    """Recommendation response model."""
    id: int
    title: str
    description: str
    category: str
    priority: int
    estimated_impact: float
    resources: dict | None
    is_applied: bool
    effectiveness_score: float | None
    created_at: str
    
    class Config:
        from_attributes = True


class ApplyRecommendationRequest(BaseModel):
    """Apply recommendation request."""
    effectiveness_score: float | None = None


@router.get("/me", response_model=List[RecommendationResponse])
async def get_my_recommendations(
    category: str | None = None,
    is_applied: bool | None = None,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's recommendations."""
    query = db.query(Recommendation).filter(
        Recommendation.student_id == current_user.id
    )
    
    if category:
        query = query.filter(Recommendation.category == category)
    if is_applied is not None:
        query = query.filter(Recommendation.is_applied == is_applied)
    
    recommendations = query.order_by(
        Recommendation.priority.desc(),
        Recommendation.created_at.desc()
    ).all()
    
    return recommendations


@router.put("/{recommendation_id}/apply", response_model=RecommendationResponse)
async def apply_recommendation(
    recommendation_id: int,
    request: ApplyRecommendationRequest,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a recommendation as applied."""
    recommendation = db.query(Recommendation).filter(
        Recommendation.id == recommendation_id,
        Recommendation.student_id == current_user.id
    ).first()
    
    if not recommendation:
        raise HTTPException(status_code=404, detail="Recomendación no encontrada")
    
    try:
        recommendation.is_applied = True
        recommendation.effectiveness_score = request.effectiveness_score
        
        from datetime import datetime
        recommendation.applied_at = datetime.utcnow()
        
        db.commit()
        db.refresh(recommendation)
    except Exception as e:
        db.rollback()
        import logging
        logging.error(f"Error al aplicar recomendación: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error al aplicar recomendación: {str(e)}")
    
    return recommendation

