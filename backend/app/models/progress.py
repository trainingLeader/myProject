"""
Progress tracking model.
"""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, JSON, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Progress(Base):
    """Progress tracking model."""
    
    __tablename__ = "progress"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    
    # Progress metrics
    overall_score = Column(Float, default=0.0)
    improvement_rate = Column(Float, default=0.0)
    
    # Category-specific progress
    programming_concepts_score = Column(Float, default=0.0)
    problem_solving_score = Column(Float, default=0.0)
    code_quality_score = Column(Float, default=0.0)
    
    # Activity metrics
    tests_completed = Column(Integer, default=0)
    study_hours = Column(Float, default=0.0)
    recommendations_applied = Column(Integer, default=0)
    
    # Additional data
    metrics = Column(JSON, nullable=True)  # Additional custom metrics
    notes = Column(Text, nullable=True)
    
    # Period
    period_start = Column(DateTime(timezone=True), nullable=False)
    period_end = Column(DateTime(timezone=True), nullable=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    student = relationship("Student", back_populates="progress_records")

